"""
Cyber Law Watch Agent - Legal RAG Copilot Router
Uses structure-aware chunked hybrid retrieval (SQLite FTS5 BM25 + Gemini dense embeddings via RRF)
and strict citation-grounded synthesis with explicit abstention.
"""
from __future__ import annotations

import logging
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas import (
    CitationSource,
    CopilotQuery,
    CopilotResponse,
    RetrievedChunkEvidence,
)
from app.services.gemini_client import generate_gemini_text
from app.services.rag_engine import RankedChunk, retrieve_relevant_chunks

router = APIRouter()
logger = logging.getLogger(__name__)

# Empirically validated out-of-corpus guard floor (gemini-embedding-001 normalized cosine)
MIN_SEMANTIC_FLOOR = 0.56


async def _call_gemini_grounded(system_prompt: str, user_prompt: str) -> Optional[str]:
    """Calls Gemini Flash models with clean timeout & fallback across live model aliases."""
    return await generate_gemini_text(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        temperature=0.15,
        max_output_tokens=4096,
        min_chars_on_max_tokens=200,
        min_chars=1,
        timeout=30.0,
        log_prefix="Copilot",
    )


@router.post("/ask", response_model=CopilotResponse)
async def ask_copilot(query: CopilotQuery, db: AsyncSession = Depends(get_db)):
    """
    Hybrid Legal RAG Copilot endpoint:
    1. Retrieves top-k structure-aware document chunks via SQLite FTS5 BM25 + Gemini dense RRF.
    2. Checks explicit citation & corpus-coverage guards before LLM synthesis.
    3. Generates an advocate-grade response strictly grounded in retrieved chunk excerpts.
    """
    logger.info(
        f"[Copilot] Query received (mode={query.retrieval_mode}, k={query.limit}, "
        f"focus={query.focus_document_id}): {query.question}"
    )

    ranked_chunks, diagnostics = await retrieve_relevant_chunks(
        db=db,
        question=query.question,
        limit=query.limit,
        mode=query.retrieval_mode,
        focus_document_id=query.focus_document_id,
    )

    if not ranked_chunks:
        return CopilotResponse(
            answer=(
                "I could not find any matching judicial precedents, regulatory circulars, or "
                "advisories in the local knowledge base for that query. Please verify the spelling "
                "or sync additional sources."
            ),
            citations=[],
            retrieved_chunks=[],
            retrieval_mode=query.retrieval_mode,
            abstained=True,
            confidence=0.0,
        )

    # Convert ranked chunks into transparent telemetry objects
    retrieved_evidence: List[RetrievedChunkEvidence] = []
    doc_best_chunk: Dict[str, RankedChunk] = {}

    for rc in ranked_chunks:
        d_id = str(rc.document.id)
        doc_type_val = (
            rc.document.document_type.value
            if hasattr(rc.document.document_type, "value")
            else str(rc.document.document_type or "")
        )
        pdf_url = f"/api/v1/documents/{d_id}/pdf"
        retrieved_evidence.append(
            RetrievedChunkEvidence(
                chunk_id=rc.chunk_id,
                document_id=d_id,
                title=rc.document.title,
                authority=rc.document.authority,
                document_type=doc_type_val,
                section_title=rc.section_title,
                chunk_index=rc.chunk_index,
                char_start=rc.char_start,
                char_end=rc.char_end,
                excerpt=rc.content[:900],
                bm25_rank=rc.bm25_rank,
                bm25_score=rc.bm25_score,
                dense_rank=rc.dense_rank,
                dense_score=rc.dense_score,
                rrf_score=rc.rrf_score,
                pdf_url=pdf_url,
            )
        )
        if d_id not in doc_best_chunk:
            doc_best_chunk[d_id] = rc

    # Hard Abstention Gate 1: Explicit named case/circular citation missing across entire corpus
    missing_cits = diagnostics.get("missing_explicit_citations") or []
    if missing_cits:
        missing_str = ", ".join(missing_cits)
        closest_titles = ", ".join(
            f"*{c.document.title}*" for c in list(doc_best_chunk.values())[:3]
        )
        return CopilotResponse(
            answer=(
                f"### Insufficient Corpus Evidence (Abstained)\n\n"
                f"**The requested legal instrument (`{missing_str}`) does not exist in the indexed LexSentry database "
                f"({diagnostics.get('total_docs', 0)} documents / {diagnostics.get('total_chunks', 0)} chunks searched).**\n\n"
                f"To prevent hallucinating statutory penalties or judicial directives, the Copilot will not extrapolate rules "
                f"for an unindexed circular or judgment.\n\n"
                f"*Closest documents checked during retrieval:* {closest_titles or 'None above similarity threshold'}."
            ),
            citations=[],
            retrieved_chunks=retrieved_evidence,
            retrieval_mode=query.retrieval_mode,
            abstained=True,
            confidence=0.12,
        )

    # Hard Abstention Gate 2: Extremely weak dense + lexical signal when dense embeddings are active
    # (Skip when user explicitly dragged/pinned a specific case for inspection)
    top_dense = diagnostics.get("top_dense_score", 0.0)
    bm25_hits = diagnostics.get("bm25_hits", 0)
    if (
        not diagnostics.get("focus_document_found")
        and query.retrieval_mode in ("hybrid", "dense")
        and diagnostics.get("dense_hits", 0) > 0
    ):
        if top_dense < MIN_SEMANTIC_FLOOR and bm25_hits == 0:
            return CopilotResponse(
                answer=(
                    f"### Insufficient Corpus Evidence (Abstained)\n\n"
                    f"No documents in the indexed Indian cyber law corpus met the minimum relevance threshold "
                    f"(peak semantic cosine similarity: `{top_dense:.3f}`, lexical BM25 hits: `{bm25_hits}`).\n\n"
                    f"Please rephrase with relevant Indian cyber law terms (e.g., CrPC Sec 102, BNSS Sec 106, NCRP 1930, "
                    f"CERT-In Sec 70B, RBI circulars, or High Court/Supreme Court cyber precedents)."
                ),
                citations=[],
                retrieved_chunks=retrieved_evidence,
                retrieval_mode=query.retrieval_mode,
                abstained=True,
                confidence=round(top_dense, 2),
            )

    # Build grounded prompt context strictly from retrieved chunks (NO hardcoded case cheat-sheet!)
    context_blocks: List[str] = []
    citations: List[CitationSource] = []

    for idx, rc in enumerate(ranked_chunks, start=1):
        doc = rc.document
        d_id = str(doc.id)
        doc_type_val = (
            doc.document_type.value
            if hasattr(doc.document_type, "value")
            else str(doc.document_type or "DOCUMENT")
        )
        pdf_url = f"/api/v1/documents/{d_id}/pdf"
        source_url = doc.original_url or pdf_url
        context_blocks.append(
            f"[Chunk E{idx}] Document ID: {d_id}\n"
            f"Title: {doc.title}\n"
            f"Authority: {doc.authority} | Type: {doc_type_val} | Section: {rc.section_title}\n"
            f"Certified App PDF Endpoint: {pdf_url}\n"
            f"Source URL: {source_url}\n"
            f"Retrieval Scores: rrf={rc.rrf_score}, dense_cos={rc.dense_score}, bm25={rc.bm25_score}\n"
            f"Excerpt (chars {rc.char_start}-{rc.char_end}):\n{rc.content}\n"
        )

    for rc in list(doc_best_chunk.values())[:5]:
        doc = rc.document
        d_id = str(doc.id)
        pdf_url = f"/api/v1/documents/{d_id}/pdf"
        if rc.dense_score is not None:
            rel_score = round(max(0.0, min(0.99, rc.dense_score)), 4)
        else:
            rel_score = round(max(0.0, min(0.99, rc.rrf_score * 30.0)), 4)

        citations.append(
            CitationSource(
                document_id=d_id,
                title=doc.title,
                authority=doc.authority,
                original_url=pdf_url if (doc.original_url or "").startswith("/docs/") else (doc.original_url or pdf_url),
                pdf_url=pdf_url,
                publication_date=doc.retrieval_date.strftime("%Y-%m-%d") if doc.retrieval_date else None,
                relevance_score=rel_score,
                matched_section=rc.section_title,
                matched_excerpt=rc.content[:320],
            )
        )

    focus_doc = ranked_chunks[0].document if diagnostics.get("focus_document_found") and ranked_chunks else None
    focus_context_header = ""
    if focus_doc is not None:
        f_tags = ", ".join((focus_doc.classification.tags_json or [])) if focus_doc.classification else ""
        f_prio = focus_doc.classification.relevance_score.value if focus_doc.classification else "UNSCORED"
        f_happened = focus_doc.impact_note.what_happened if focus_doc.impact_note else ""
        f_changed = focus_doc.impact_note.what_changed if focus_doc.impact_note else ""
        focus_context_header = (
            f"=== PINNED CASE INSTRUMENT (ATTACHED BY USER) ===\n"
            f"Title: {focus_doc.title}\n"
            f"Authority: {focus_doc.authority} | Type: {focus_doc.document_type.value if hasattr(focus_doc.document_type, 'value') else focus_doc.document_type} | Priority: {f_prio}\n"
            f"Tags: {f_tags or 'N/A'}\n"
            f"AI Summary: {f_happened}\n"
            f"Key Legal Shift: {f_changed}\n\n"
        )

    focus_instruction = (
        "\n7. FOCUSED CASE MODE: The user attached/pinned a specific document (`PINNED CASE`) plus related cross-corpus precedents. "
        "First dissect what the attached document specifically establishes (and flag clearly if it is a secondary news/opinion article rather than a binding court order). "
        "Second, synthesize how the retrieved High Court, Supreme Court, or regulatory precedents in `[E...]` strengthen, govern, or contrast with it, and conclude with concrete legal/litigation next steps."
        if focus_doc is not None
        else ""
    )

    system_prompt = (
        "You are Cyber Law Watch Agent Copilot, an Indian Cyber Law litigation and regulatory compliance counsel.\n"
        "STRICT GROUNDING RULES (ZERO HALLUCINATION POLICY):\n"
        "1. Answer ONLY using facts, holdings, section numbers, monetary amounts, timelines, and case names explicitly "
        "present in the Retrieved Evidence Chunks [E1..Ek] provided below.\n"
        "2. Do NOT rely on outside memory to invent facts, case numbers, percentages, or PDF paths.\n"
        "3. Cite supporting chunk tags inline like [E1] or [E1, E2] in normal prose (do NOT wrap citation brackets in backticks) and refer to exact Document Titles.\n"
        "4. Distinguish primary authoritative documents (JUDGMENT, CIRCULAR, ADVISORY, GUIDELINE) from "
        "secondary news reports (LEGAL_NEWS / news.google.com) if both appear.\n"
        "5. ABSTENTION RULE: If the retrieved chunks do NOT contain enough evidence to answer the specific question "
        "(or ask about a document/rule not supported by [E1..Ek]), begin your response with `ABSTAIN:` on the first line "
        "and clearly explain what evidence is missing.\n"
        "6. Format answers clearly in GitHub Markdown with:\n"
        "   - ### 1. Executive Ratio & Direct Conclusion\n"
        "   - ### 2. Retrieved Statutory & Judicial Analysis\n"
        "   - ### 3. Actionable Legal / Procedural Next Steps (only if supported by retrieved docs; or draft pleadings if asked)"
        + focus_instruction
    )

    history_str = ""
    if query.history:
        history_str = "\n\nRecent Session Turns:\n"
        for h in query.history[-6:]:
            history_str += f"{h.role.upper()}: {h.content[:600]}\n"

    retrieval_label = "focused-hybrid" if focus_doc is not None else query.retrieval_mode
    user_prompt = (
        f"User Question: {query.question}{history_str}\n\n"
        f"{focus_context_header}"
        f"=== RETRIEVED EVIDENCE CHUNKS ({len(context_blocks)} chunks, mode={retrieval_label}) ===\n\n"
        + "\n---\n".join(context_blocks)
    )

    raw_answer = await _call_gemini_grounded(system_prompt, user_prompt)
    abstained = False

    if raw_answer:
        if raw_answer.lstrip().upper().startswith("ABSTAIN:"):
            abstained = True
            answer = (
                "### Insufficient Corpus Evidence (Abstained)\n\n"
                + raw_answer.lstrip()[len("ABSTAIN:"):].strip()
            )
            citations = []
        else:
            answer = raw_answer
        best_sim = citations[0].relevance_score if citations else top_dense
        confidence = round(max(0.15, min(0.98, best_sim if not abstained else 0.2)), 2)
    else:
        evidence_bullets = []
        for idx, rc in enumerate(ranked_chunks[:4], start=1):
            snippet = rc.content.replace("\n", " ")[:420]
            evidence_bullets.append(
                f"- **[E{idx}] {rc.document.title}** (*{rc.document.authority}* • `{rc.section_title}`): {snippet}..."
            )
        answer = (
            "### Retrieval-Only Mode (LLM Synthesis Offline)\n\n"
            "The live Gemini synthesis endpoint is currently unavailable, so no generative summary was produced. "
            "Below are the top retrieved excerpts matching your query from the local index:\n\n"
            + "\n".join(evidence_bullets)
        )
        confidence = round(max(0.1, min(0.85, citations[0].relevance_score if citations else 0.4)), 2)

    return CopilotResponse(
        answer=answer,
        citations=citations,
        retrieved_chunks=retrieved_evidence,
        retrieval_mode="focused-hybrid" if focus_doc is not None else query.retrieval_mode,
        abstained=abstained,
        confidence=confidence,
        requires_lawyer_verification=True,
    )
