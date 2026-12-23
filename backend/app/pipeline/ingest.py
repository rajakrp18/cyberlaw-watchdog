import asyncio
import logging
import uuid
from datetime import datetime

from sqlalchemy.future import select

from app.database import AsyncSessionLocal
from app.models import (
    Document, Source, SourceType, DocumentStatus, DocumentType,
    Classification, ImpactNote, RelevanceScore
)
from app.scrapers.rbi import RBIScraper
from app.scrapers.supreme_court import SupremeCourtScraper
from app.scrapers.indian_kanoon import IndianKanoonScraper
from app.scrapers.legal_news_rss import LegalNewsRSSScraper
from app.pipeline.workflow import agent_pipeline
from app.pipeline.state import PipelineState
from app.services.rag_engine import index_documents

logger = logging.getLogger(__name__)


def build_fallback_analysis(title: str, authority: str, raw_text: str):
    """Deterministic cyber-law classification and impact note when LLM output is unavailable."""
    hay = f"{title} {authority} {raw_text[:2500]}".lower()
    tags = []
    if any(k in hay for k in ["freeze", "debit block", "unfreeze", "lien", "102 crpc", "106 bnss"]):
        tags.append("BANK_ACCOUNT_FREEZE")
    if "lien" in hay or "disputed amount" in hay:
        tags.append("LIEN")
    if "digital arrest" in hay or "skype" in hay or "video call" in hay:
        tags.append("DIGITAL_ARREST")
    if "mule" in hay or "layer" in hay:
        tags.append("MULE_ACCOUNT")
    if "ncrp" in hay or "1930" in hay:
        tags.append("NCRP")
    if any(k in hay for k in ["restitution", "refund", "compensation", "457 crpc", "503 bnss"]):
        tags.append("VICTIM_RESTITUTION")
    if any(k in hay for k in ["bank", "upi", "rbi", "payment", "paynearby", "aggrega"]):
        tags.append("BANK_LIABILITY")
    if any(k in hay for k in ["cert-in", "ransomware", "breach", "70b", "cyber security", "cybersecurity"]):
        tags.append("CYBER_SECURITY")
    if "it act" in hay or "section 43" in hay or "section 66" in hay or "70b" in hay:
        tags.append("IT_ACT")
    if any(k in hay for k in ["police", "ed ", "enforcement directorate", "arrest", "fir", "cbi"]):
        tags.append("POLICE_POWERS")
    if not tags or any(k in hay for k in ["fraud", "scam", "cyber"]):
        if "DIGITAL_FRAUD" not in tags:
            tags.append("DIGITAL_FRAUD")

    is_court_or_reg = any(k in authority.lower() for k in ["supreme court", "high court", "reserve bank", "cert-in", "home affairs"])
    if any(k in hay for k in ["supreme court", "high court", "rbi", "cert-in", "freeze", "digital arrest"]):
        relevance = RelevanceScore.P0 if is_court_or_reg else RelevanceScore.P1
    else:
        relevance = RelevanceScore.P2

    cls_data = {
        "tags": tags[:5],
        "relevance": relevance,
        "confidence": 0.88 if is_court_or_reg else 0.84,
        "reasoning": f"Classified from statutory/enforcement keywords across {authority} source feed.",
    }
    imp_data = {
        "what_happened": title,
        "authority_detail": authority or "High Court / Cyber Enforcement Feed",
        "legal_status": "Judicial Precedent / Court Proceeding" if "court" in authority.lower() else "Regulatory / Enforcement Report",
        "what_changed": f"Highlights active enforcement or legal developments under Indian cyber-fraud and bank-lien frameworks: {title}",
        "practical_relevance": "Useful reference for tracking police freeze patterns, Digital Arrest restitution trends, and intermediary/bank compliance posture.",
        "caution": "Verify certified court order or gazette copy on official registry before formal reliance in court pleadings.",
    }
    return cls_data, imp_data

async def get_or_create_source(session, name: str, source_type: str) -> str:
    """Gets existing source or creates a new one for our scraper."""
    result = await session.execute(select(Source).where(Source.name == name))
    source = result.scalars().first()
    if not source:
        source = Source(
            id=uuid.uuid4(),
            name=name,
            url="https://example.com",
            authority_level=1,
            source_type=source_type,
            check_frequency_minutes=60,
            is_active=True
        )
        session.add(source)
        await session.commit()
    return source.id

async def run_ingestion_cycle():
    """
    The orchestrator for Phase 4 Automation Engine.
    1. Runs the web scrapers.
    2. Filters out documents we already have.
    3. Pushes new documents through the AI pipeline (LangGraph) with deterministic fallback.
    4. Atomically commits Document + Classification + ImpactNote and indexes chunks/embeddings.
    """
    logger.info("[AUTOMATION ENGINE] Starting ingestion cycle...")

    # Initialize all scrapers — ordered from most to least reliable
    scrapers = [
        LegalNewsRSSScraper(),    # RSS feeds — most reliable, no bot blocking
        IndianKanoonScraper(),    # Public legal DB — good accessibility
        RBIScraper(),             # RBI RSS — may fail due to SSL issues
        SupremeCourtScraper(),    # SCI website — may fail due to bot blocking
    ]

    scraped_docs = []
    for scraper in scrapers:
        try:
            logger.info(f"[AUTOMATION ENGINE] Running: {scraper.source_name}")
            docs = await scraper.run()
            logger.info(f"[AUTOMATION ENGINE] {scraper.source_name}: found {len(docs)} relevant docs")
            scraped_docs.extend(docs)
        except Exception as e:
            logger.error(f"[AUTOMATION ENGINE] Scraper '{scraper.source_name}' crashed: {e}", exc_info=True)

    logger.info(f"[AUTOMATION ENGINE] Total scraped across all sources: {len(scraped_docs)} docs")
    
    # Process and save new documents
    async with AsyncSessionLocal() as session:
        for doc_data in scraped_docs:
            # Deduplication Check
            existing = await session.execute(select(Document).where(Document.content_hash == doc_data.content_hash))
            if existing.scalars().first():
                logger.info(f"Skipping duplicate: {doc_data.title}")
                continue
                
            logger.info(f"✨ New Document Found: {doc_data.title}")
            
            src_type = SourceType.COURT if "court" in (doc_data.authority or "").lower() else SourceType.REGULATOR
            source_id = await get_or_create_source(session, doc_data.authority, src_type.value)
            
            doc_id = uuid.uuid4()
            doc_type = DocumentType.JUDGMENT if "court" in (doc_data.authority or "").lower() else DocumentType.CIRCULAR

            # Step 1: Run AI Pipeline before committing Document so the UI never sees empty tags/notes
            logger.info(f"🧠 Pushing {doc_data.title} to AI Pipeline...")
            initial_state = PipelineState(
                document_id=str(doc_id),
                title=doc_data.title,
                authority=doc_data.authority,
                document_type=doc_type.value,
                raw_text=doc_data.raw_text,
            )

            classification_output = None
            impact_output = None
            pipeline_err = None
            try:
                final_state = await agent_pipeline.ainvoke(initial_state)
                classification_output = final_state.get("classification")
                impact_output = final_state.get("impact_note")
                pipeline_err = final_state.get("error")
            except Exception as e:
                pipeline_err = str(e)
                logger.warning(f"AI Pipeline invoke failed for {doc_data.title}, applying deterministic fallback: {e}")

            fallback_cls, fallback_imp = build_fallback_analysis(doc_data.title, doc_data.authority, doc_data.raw_text)

            if classification_output and not pipeline_err:
                tags_list = [t.value if hasattr(t, "value") else str(t) for t in (classification_output.tags or [])] or fallback_cls["tags"]
                rel_score = classification_output.relevance_score
                conf_val = classification_output.confidence
                reasoning_txt = classification_output.reasoning
                req_review = classification_output.requires_lawyer_review
            else:
                tags_list = fallback_cls["tags"]
                rel_score = fallback_cls["relevance"]
                conf_val = fallback_cls["confidence"]
                reasoning_txt = fallback_cls["reasoning"]
                req_review = True

            if impact_output and getattr(impact_output, "what_happened", None):
                what_happened = impact_output.what_happened
                authority_detail = impact_output.authority_detail or fallback_imp["authority_detail"]
                legal_status = impact_output.legal_status or fallback_imp["legal_status"]
                what_changed = impact_output.what_changed or fallback_imp["what_changed"]
                practical_relevance = impact_output.practical_relevance or fallback_imp["practical_relevance"]
                caution = impact_output.caution or fallback_imp["caution"]
                flagged = bool(impact_output.flagged_for_review)
                flag_reason = impact_output.flag_reason
            else:
                what_happened = fallback_imp["what_happened"]
                authority_detail = fallback_imp["authority_detail"]
                legal_status = fallback_imp["legal_status"]
                what_changed = fallback_imp["what_changed"]
                practical_relevance = fallback_imp["practical_relevance"]
                caution = fallback_imp["caution"]
                flagged = False
                flag_reason = None

            pub_dt = getattr(doc_data, "publication_date", None)
            ingested_now = datetime.utcnow()
            new_doc = Document(
                id=doc_id,
                source_id=source_id,
                title=doc_data.title,
                original_url=doc_data.original_url,
                authority=doc_data.authority,
                document_type=doc_type,
                raw_text=doc_data.raw_text,
                summary=what_happened,
                content_hash=doc_data.content_hash,
                publication_date=pub_dt,
                retrieval_date=ingested_now,
                created_at=ingested_now,
                status=DocumentStatus.PENDING_REVIEW,
            )
            session.add(new_doc)
            await session.flush()

            cls_obj = Classification(
                id=uuid.uuid4(),
                document_id=new_doc.id,
                tags_json=tags_list,
                relevance_score=rel_score,
                confidence=conf_val,
                reasoning=reasoning_txt,
                requires_lawyer_review=req_review,
            )
            imp_obj = ImpactNote(
                id=uuid.uuid4(),
                document_id=new_doc.id,
                what_happened=what_happened,
                authority_detail=authority_detail,
                legal_status=legal_status,
                what_changed=what_changed,
                practical_relevance=practical_relevance,
                caution=caution,
                flagged_for_review=flagged,
                flag_reason=flag_reason,
            )
            session.add(cls_obj)
            session.add(imp_obj)
            await session.commit()

            try:
                await index_documents(session, [new_doc])
                logger.info(f"✅ Successfully processed, persisted & indexed {doc_data.title}")
            except Exception as idx_err:
                logger.warning(f"Document saved but vector indexing deferred for {doc_data.title}: {idx_err}")
                
    logger.info("🏁 [AUTOMATION ENGINE] Ingestion cycle complete.")
