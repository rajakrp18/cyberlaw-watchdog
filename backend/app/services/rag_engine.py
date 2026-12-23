"""
Legal RAG Engine for Cyber Law Watch Agent (LexSentry)
- Structure-aware legal document chunking (headings, numbered clauses, operative orders + impact card)
- Legal citation token normalization (preserves W.P.(Crl.) 123/2024, SLP(Crl) 4419/2026, RBI/2026-27/92, CIAD-2026-0047)
- Hybrid retrieval via SQLite FTS5 (BM25) + Gemini dense embeddings (gemini-embedding-001) fused with RRF
- Abstention telemetry & retrieval diagnostics
"""
from __future__ import annotations

import array
import asyncio
import logging
import math
import operator
import re
import uuid
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple

import httpx
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload

from app.config import settings
from app.models import Document, DocumentChunk
from app.services.gemini_client import get_effective_gemini_key

logger = logging.getLogger(__name__)

EMBEDDING_MODEL = "gemini-embedding-001"
MAX_CHUNK_CHARS = 950
CHUNK_OVERLAP_CHARS = 150
RRF_K = 60

STOPWORDS = {
    "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
    "in", "on", "at", "to", "for", "of", "with", "by", "from", "as", "and",
    "or", "but", "if", "then", "than", "that", "this", "these", "those",
    "what", "which", "who", "whom", "whose", "where", "when", "why", "how",
    "can", "could", "should", "would", "may", "might", "must", "shall",
    "do", "does", "did", "have", "has", "had", "under", "about", "into",
    "regarding", "between", "against", "within", "during", "did", "rule",
    "ordered", "order", "prescribe", "many", "exact", "tell", "me", "please",
    "explain", "give", "show", "law", "legal", "court", "act",
}

LEGAL_HEADING_RE = re.compile(
    r"^(?:"
    r"(?:FINAL\s+ORDER|OPERATIVE\s+(?:ORDER|DIRECTIONS)|JUDGMENT\s*(?:&|AND)?\s*.*|"
    r"MANDATORY\s+DIRECTIVES?|KEY\s+FEATURES|FINDINGS|RATIO\s+DECIDENDI|"
    r"ATTACK\s+VECTOR|INCIDENT\s+REPORTING|BANK\s+OBLIGATIONS|PENALTIES|"
    r"DIRECTIONS|ORDER\s+UNDER\s+ARTICLE\s+\d+|PETITIONER|RESPONDENTS?|APPEARANCES)\s*:?"
    r"|(?:\d{1,2}\.\s+[A-Z][A-Z0-9\s,&/\-\(\)\.]{3,})"
    r")$",
    re.MULTILINE,
)

# Extracts Indian case numbers, circular IDs, advisories, and section references
LEGAL_ID_PATTERNS = [
    re.compile(r"\b(?:W\.?P\.?\s*\((?:Crl\.?|C|Civil|Criminal)\)|W\.?P\.?|SLP\s*\(Crl\.?\)|Crl\.?\s*M\.?C\.?|Crl\.?\s*P\.?|C\.?A\.?)\s*(?:No\.?\s*)?\d+\s*(?:/|of)\s*\d{2,4}\b", re.IGNORECASE),
    re.compile(r"\bRBI/\d{4}-\d{2}/\d+(?:/[A-Z0-9\.]+)?\b", re.IGNORECASE),
    re.compile(r"\b(?:CIAD|CI)-\d{4}-\d+\b", re.IGNORECASE),
    re.compile(r"\bMHA/I4C(?:/[A-Z0-9]+)*/\d{4}/\d+\b", re.IGNORECASE),
    re.compile(r"\b(?:Sec(?:tion)?\.?\s*)\d+[A-Z]?(?:\(\d+\))?\b", re.IGNORECASE),
]


def extract_legal_id_tokens(text_val: str) -> List[str]:
    """Extracts normalized canonical identifiers for exact legal matching in FTS5."""
    if not text_val:
        return []
    tokens: List[str] = []
    seen = set()
    for pat in LEGAL_ID_PATTERNS:
        for m in pat.finditer(text_val):
            raw = m.group(0)
            norm = re.sub(r"[^a-z0-9]+", "_", raw.lower()).strip("_")
            # Collapse "section_102" -> also emit "sec_102"
            variants = [norm]
            if norm.startswith("section_"):
                variants.append("sec_" + norm[len("section_"):])
            elif norm.startswith("sec_"):
                variants.append("section_" + norm[len("sec_"):])
            # Collapse "wp_crl_123_2024" and also year/number pair
            nums = re.findall(r"\d+", raw)
            if len(nums) >= 2:
                variants.append("_".join(nums[:2]))
            for v in variants:
                if v and v not in seen:
                    seen.add(v)
                    tokens.append(v)
    return tokens


def normalize_for_fts(text_val: str) -> str:
    """Produces original text plus appended canonical legal ID tokens for FTS5 indexing."""
    id_tokens = extract_legal_id_tokens(text_val)
    if not id_tokens:
        return text_val
    return f"{text_val}\n[LEGAL_IDS: {' '.join(id_tokens)}]"


def _split_long_text_with_overlap(text_val: str, max_chars: int = MAX_CHUNK_CHARS, overlap: int = CHUNK_OVERLAP_CHARS) -> List[Tuple[int, int, str]]:
    """Splits an oversized section cleanly at sentence/word boundaries with overlap."""
    results: List[Tuple[int, int, str]] = []
    n = len(text_val)
    start = 0
    while start < n:
        end = min(start + max_chars, n)
        if end < n:
            # Prefer breaking on newline or sentence end
            break_nl = text_val.rfind("\n", start + max_chars // 2, end)
            break_dot = text_val.rfind(". ", start + max_chars // 2, end)
            if break_nl != -1:
                end = break_nl + 1
            elif break_dot != -1:
                end = break_dot + 2
        piece = text_val[start:end].strip()
        if piece:
            results.append((start, end, piece))
        if end >= n:
            break
        next_start = max(end - overlap, start + 1)
        start = next_start
    return results


def chunk_legal_document(doc: Document) -> List[Dict[str, Any]]:
    """
    Structure-aware legal document chunking.
    Preserves document header/title context on every chunk so downstream clauses
    (e.g., FINAL ORDER, Section 457 deadlines) retain court/case attribution.
    """
    title = (doc.title or "").strip()
    authority = (doc.authority or "Unknown Authority").strip()
    doc_type = doc.document_type.value if hasattr(doc.document_type, "value") else str(doc.document_type or "DOCUMENT")
    raw = (doc.raw_text or "").strip()

    chunks: List[Dict[str, Any]] = []
    chunk_idx = 0

    def _add_chunk(section_title: str, body: str, c_start: int, c_end: int) -> None:
        nonlocal chunk_idx
        header_anchor = f"[Document: {title} | Authority: {authority} | Type: {doc_type} | Section: {section_title}]"
        full_content = f"{header_anchor}\n{body}".strip()
        chunks.append({
            "chunk_index": chunk_idx,
            "section_title": section_title[:250],
            "content": full_content,
            "char_start": c_start,
            "char_end": c_end,
            "token_estimate": max(1, len(full_content) // 4),
        })
        chunk_idx += 1

    if raw:
        # Locate structural headings in raw_text
        headings = [(m.start(), m.group(0).strip().rstrip(":")) for m in LEGAL_HEADING_RE.finditer(raw)]

        sections: List[Tuple[str, int, int, str]] = []
        if not headings:
            # Group by paragraph breaks into cohesive blocks
            sections.append(("BODY & PROCEEDINGS", 0, len(raw), raw))
        else:
            if headings[0][0] > 40:
                preamble = raw[:headings[0][0]].strip()
                if preamble:
                    sections.append(("CASE HEADER & CAUSE TITLE", 0, headings[0][0], preamble))
            for i, (h_start, h_label) in enumerate(headings):
                sec_end = headings[i + 1][0] if i + 1 < len(headings) else len(raw)
                sec_body = raw[h_start:sec_end].strip()
                if sec_body:
                    sections.append((h_label[:120], h_start, sec_end, sec_body))

        # Merge tiny consecutive sections when safe, or split oversized ones
        buf_label = ""
        buf_start = 0
        buf_end = 0
        buf_text = ""

        def _flush_buf() -> None:
            nonlocal buf_label, buf_start, buf_end, buf_text
            if not buf_text:
                return
            if len(buf_text) <= MAX_CHUNK_CHARS:
                _add_chunk(buf_label, buf_text, buf_start, buf_end)
            else:
                for rel_s, rel_e, sub in _split_long_text_with_overlap(buf_text):
                    _add_chunk(buf_label, sub, buf_start + rel_s, buf_start + rel_e)
            buf_label = ""
            buf_text = ""

        for sec_label, s_start, s_end, sec_text in sections:
            if not buf_text:
                buf_label, buf_start, buf_end, buf_text = sec_label, s_start, s_end, sec_text
            elif len(buf_text) + 2 + len(sec_text) <= MAX_CHUNK_CHARS and "ORDER" not in sec_label.upper():
                # Merge short adjacent paragraphs while keeping ORDER / FINAL ORDER separated cleanly
                buf_text = f"{buf_text}\n\n{sec_text}"
                buf_end = s_end
                if sec_label not in buf_label and len(buf_label) < 90:
                    buf_label = f"{buf_label} + {sec_label}"
            else:
                _flush_buf()
                buf_label, buf_start, buf_end, buf_text = sec_label, s_start, s_end, sec_text
        _flush_buf()

    # Always add structured Impact Note & Classification Tag chunk if available
    imp = doc.impact_note
    cls = doc.classification
    tags_list = (cls.tags_json or []) if cls else []
    if imp or tags_list:
        parts = []
        if tags_list:
            parts.append(f"Legal Topic Tags: {', '.join(tags_list)}")
        if cls and cls.relevance_score:
            score_val = cls.relevance_score.value if hasattr(cls.relevance_score, "value") else str(cls.relevance_score)
            parts.append(f"Priority: {score_val}")
        if imp:
            if imp.legal_status:
                parts.append(f"Legal Status: {imp.legal_status}")
            if imp.what_happened:
                parts.append(f"Summary / Holding: {imp.what_happened}")
            if imp.what_changed:
                parts.append(f"Legal Rule / Change: {imp.what_changed}")
            if imp.practical_relevance:
                parts.append(f"Litigation Relevance: {imp.practical_relevance}")
            if imp.caution:
                parts.append(f"Limitations / Caution: {imp.caution}")
        impact_body = "\n".join(parts).strip()
        if impact_body:
            _add_chunk("STRUCTURED LEGAL RATIO & IMPACT SUMMARY", impact_body, 0, len(impact_body))

    if not chunks:
        _add_chunk("TITLE RECORD", title or "Empty Document", 0, len(title))

    return chunks


def _pack_normalized_vector(values: List[float]) -> bytes:
    norm = math.sqrt(sum(v * v for v in values)) or 1.0
    arr = array.array("f", (v / norm for v in values))
    return arr.tobytes()


def _unpack_vector(blob: bytes) -> array.array:
    arr = array.array("f")
    arr.frombytes(blob)
    return arr


async def embed_texts(texts: List[str], task_type: str = "RETRIEVAL_DOCUMENT", batch_size: int = 10) -> Optional[List[bytes]]:
    """Computes normalized float32 embedding blobs via Google gemini-embedding-001 with rate-limit backoff."""
    api_key = get_effective_gemini_key()
    if not api_key or len(api_key) <= 5 or not texts:
        return None

    all_blobs: List[bytes] = []
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{EMBEDDING_MODEL}:batchEmbedContents?key={api_key}"

    try:
        async with httpx.AsyncClient(timeout=25.0) as client:
            for i in range(0, len(texts), batch_size):
                batch = texts[i:i + batch_size]
                payload = {
                    "requests": [
                        {
                            "model": f"models/{EMBEDDING_MODEL}",
                            "content": {"parts": [{"text": t[:6000]}]},
                            "taskType": task_type,
                        }
                        for t in batch
                    ]
                }
                resp = None
                for attempt in range(3):
                    resp = await client.post(url, json=payload)
                    if resp.status_code == 200:
                        break
                    if resp.status_code == 429 and attempt < 2:
                        await asyncio.sleep(2.5 * (attempt + 1))
                        continue
                    break

                if resp is None or resp.status_code != 200:
                    code = resp.status_code if resp else "ERR"
                    txt = resp.text[:200] if resp else ""
                    logger.warning(f"[RAG] Embedding batch failed HTTP {code}: {txt}")
                    return None

                data = resp.json()
                embs = data.get("embeddings", [])
                if len(embs) != len(batch):
                    return None
                for e in embs:
                    all_blobs.append(_pack_normalized_vector(e["values"]))

                if i + batch_size < len(texts):
                    await asyncio.sleep(0.4)
        return all_blobs
    except Exception as ex:
        logger.warning(f"[RAG] Embedding computation unavailable ({type(ex).__name__}): {ex}")
        return None


async def _ensure_fts_table(db: AsyncSession) -> None:
    """Ensures document_chunks and FTS5 virtual index exist in SQLite."""
    await db.execute(text("""
        CREATE TABLE IF NOT EXISTS document_chunks (
            id CHAR(32) PRIMARY KEY,
            document_id CHAR(32) NOT NULL,
            chunk_index INTEGER NOT NULL,
            section_title VARCHAR(255),
            content TEXT NOT NULL,
            char_start INTEGER NOT NULL DEFAULT 0,
            char_end INTEGER NOT NULL DEFAULT 0,
            token_estimate INTEGER NOT NULL DEFAULT 0,
            embedding_blob BLOB,
            embedding_model VARCHAR(100),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """))
    await db.execute(text("CREATE INDEX IF NOT EXISTS ix_document_chunks_doc_id ON document_chunks (document_id)"))
    await db.execute(text("""
        CREATE VIRTUAL TABLE IF NOT EXISTS document_chunks_fts USING fts5(
            chunk_id UNINDEXED,
            document_id UNINDEXED,
            title,
            authority,
            section_title,
            normalized_text,
            tokenize='unicode61'
        )
    """))
    await db.commit()


async def index_documents(db: AsyncSession, docs: Optional[List[Document]] = None, force_reindex: bool = False) -> int:
    """
    Chunks unindexed documents, populates document_chunks + document_chunks_fts,
    and computes dense embeddings for any chunks missing vectors.
    """
    await _ensure_fts_table(db)

    if force_reindex:
        await db.execute(text("DELETE FROM document_chunks_fts"))
        await db.execute(text("DELETE FROM document_chunks"))
        await db.commit()

    if docs is None:
        res = await db.execute(
            select(Document).options(selectinload(Document.classification), selectinload(Document.impact_note))
        )
        docs = res.scalars().all()
    elif docs:
        doc_ids = [d.id for d in docs]
        res = await db.execute(
            select(Document)
            .options(selectinload(Document.classification), selectinload(Document.impact_note))
            .where(Document.id.in_(doc_ids))
        )
        docs = res.scalars().all()

    # Determine which docs already have chunks
    existing_doc_ids_res = await db.execute(text("SELECT DISTINCT document_id FROM document_chunks"))
    indexed_doc_ids = {str(row[0]).replace("-", "") for row in existing_doc_ids_res.fetchall()}

    new_chunks: List[Tuple[DocumentChunk, Document]] = []
    for doc in docs:
        doc_hex = uuid.UUID(str(doc.id)).hex
        if doc_hex in indexed_doc_ids and not force_reindex:
            continue
        chunk_dicts = chunk_legal_document(doc)
        for cd in chunk_dicts:
            chunk_obj = DocumentChunk(
                id=uuid.uuid4(),
                document_id=doc.id,
                chunk_index=cd["chunk_index"],
                section_title=cd["section_title"],
                content=cd["content"],
                char_start=cd["char_start"],
                char_end=cd["char_end"],
                token_estimate=cd["token_estimate"],
            )
            db.add(chunk_obj)
            new_chunks.append((chunk_obj, doc))

    if new_chunks:
        await db.flush()
        for chunk_obj, doc in new_chunks:
            c_hex = uuid.UUID(str(chunk_obj.id)).hex
            d_hex = uuid.UUID(str(doc.id)).hex
            norm_text = normalize_for_fts(chunk_obj.content)
            norm_title = normalize_for_fts(doc.title or "")
            await db.execute(
                text("""
                    INSERT INTO document_chunks_fts (chunk_id, document_id, title, authority, section_title, normalized_text)
                    VALUES (:cid, :did, :title, :auth, :sec, :ntext)
                """),
                {
                    "cid": c_hex,
                    "did": d_hex,
                    "title": norm_title,
                    "auth": doc.authority or "",
                    "sec": chunk_obj.section_title or "",
                    "ntext": norm_text,
                },
            )
        await db.commit()

    # Ensure FTS5 stays populated even if DB already had document_chunks without FTS entries
    fts_cnt = (await db.execute(text("SELECT count(*) FROM document_chunks_fts"))).scalar() or 0
    chunk_cnt = (await db.execute(text("SELECT count(*) FROM document_chunks"))).scalar() or 0
    if chunk_cnt > 0 and fts_cnt != chunk_cnt:
        await db.execute(text("DELETE FROM document_chunks_fts"))
        rows_res = await db.execute(text("""
            SELECT dc.id, dc.document_id, d.title, d.authority, dc.section_title, dc.content
            FROM document_chunks dc
            JOIN documents d ON dc.document_id = d.id
        """))
        for cid, did, title, auth, sec, content in rows_res.fetchall():
            await db.execute(
                text("""
                    INSERT INTO document_chunks_fts (chunk_id, document_id, title, authority, section_title, normalized_text)
                    VALUES (:cid, :did, :title, :auth, :sec, :ntext)
                """),
                {
                    "cid": str(cid).replace("-", ""),
                    "did": str(did).replace("-", ""),
                    "title": normalize_for_fts(title or ""),
                    "auth": auth or "",
                    "sec": sec or "",
                    "ntext": normalize_for_fts(content or ""),
                },
            )
        await db.commit()

    # Backfill missing embeddings incrementally in small persistent batches
    missing_res = await db.execute(
        select(DocumentChunk).where(DocumentChunk.embedding_blob.is_(None))
    )
    missing_chunks = missing_res.scalars().all()
    if missing_chunks:
        saved_count = 0
        for start in range(0, len(missing_chunks), 10):
            sub_chunks = missing_chunks[start:start + 10]
            blobs = await embed_texts([c.content for c in sub_chunks], task_type="RETRIEVAL_DOCUMENT", batch_size=10)
            if not blobs:
                break
            for c_obj, blob in zip(sub_chunks, blobs):
                c_obj.embedding_blob = blob
                c_obj.embedding_model = EMBEDDING_MODEL
            await db.commit()
            saved_count += len(sub_chunks)
            if start + 10 < len(missing_chunks):
                await asyncio.sleep(0.5)
        if saved_count:
            logger.info(f"[RAG] Indexed dense embeddings for {saved_count}/{len(missing_chunks)} chunks ({EMBEDDING_MODEL}).")

    return len(new_chunks)


def _build_fts_match_expression(query: str) -> Tuple[str, List[str]]:
    """
    Constructs a safe FTS5 MATCH expression combining exact legal ID tokens
    and meaningful lexical terms using OR so valid partial hits still score cleanly via BM25.
    """
    id_tokens = extract_legal_id_tokens(query)
    raw_words = re.findall(r"[A-Za-z0-9]{2,}", query.lower())
    filtered_words = [w for w in raw_words if w not in STOPWORDS]

    terms: List[str] = []
    seen = set()
    for t in id_tokens + filtered_words:
        clean = re.sub(r"[^a-z0-9_]", "", t.lower())
        if clean and len(clean) >= 2 and clean not in seen:
            seen.add(clean)
            terms.append(f'"{clean}"')

    if not terms:
        fallback_words = [f'"{re.sub(r"[^a-z0-9]", "", w)}"' for w in raw_words if w]
        terms = fallback_words[:8]

    return (" OR ".join(terms[:24]), id_tokens)


@dataclass
class RankedChunk:
    chunk_id: str
    document: Document
    section_title: str
    content: str
    char_start: int
    char_end: int
    chunk_index: int
    bm25_rank: Optional[int] = None
    bm25_score: Optional[float] = None
    dense_rank: Optional[int] = None
    dense_score: Optional[float] = None
    rrf_score: float = 0.0
    exact_id_hits: int = 0


async def retrieve_relevant_chunks(
    db: AsyncSession,
    question: str,
    limit: int = 6,
    mode: str = "hybrid",
    max_chunks_per_doc: int = 2,
    focus_document_id: Optional[str] = None,
) -> Tuple[List[RankedChunk], Dict[str, Any]]:
    """
    Retrieves the top-k relevant document chunks using:
    - 'hybrid': SQLite FTS5 BM25 + Gemini dense cosine similarity fused via RRF
    - 'dense': Dense vector cosine similarity only (useful for ablation/debugging)
    - 'bm25': Lexical SQLite FTS5 BM25 only (useful for offline or exact-match evaluation)
    When focus_document_id is provided, pins chunks from that case first and retrieves
    supporting/related cross-corpus precedents alongside it.
    """
    await index_documents(db)

    # Load all chunks & parent docs once (compact corpus; avoids N+1 queries)
    docs_res = await db.execute(
        select(Document).options(selectinload(Document.classification), selectinload(Document.impact_note))
    )
    doc_map: Dict[str, Document] = {uuid.UUID(str(d.id)).hex: d for d in docs_res.scalars().all()}

    chunks_res = await db.execute(select(DocumentChunk))
    all_chunks = chunks_res.scalars().all()
    if not all_chunks:
        return [], {"total_chunks": 0, "bm25_hits": 0, "dense_hits": 0, "query_id_tokens": []}

    chunk_by_id: Dict[str, DocumentChunk] = {uuid.UUID(str(c.id)).hex: c for c in all_chunks}

    focus_hex: Optional[str] = None
    focus_doc: Optional[Document] = None
    if focus_document_id:
        try:
            candidate_hex = uuid.UUID(str(focus_document_id)).hex
            if candidate_hex in doc_map:
                focus_hex = candidate_hex
                focus_doc = doc_map[candidate_hex]
        except ValueError:
            logger.warning(f"[RAG] Ignoring invalid focus_document_id={focus_document_id}")

    retrieval_query = question
    if focus_doc is not None:
        focus_tags: List[str] = []
        if focus_doc.classification and focus_doc.classification.tags_json:
            focus_tags = [str(t).replace("_", " ") for t in focus_doc.classification.tags_json]
        what_changed = (
            focus_doc.impact_note.what_changed
            if focus_doc.impact_note and focus_doc.impact_note.what_changed
            else ""
        )
        enrichment = " ".join(filter(None, [focus_doc.title, " ".join(focus_tags), what_changed]))
        retrieval_query = f"{question} {enrichment}"[:750].strip()

    # 1. BM25 Lexical Search via SQLite FTS5
    fts_expr, query_id_tokens = _build_fts_match_expression(retrieval_query)
    bm25_ranking: List[Tuple[str, float]] = []
    if mode in ("hybrid", "bm25") and fts_expr:
        try:
            fts_rows = await db.execute(
                text("""
                    SELECT chunk_id, bm25(document_chunks_fts, 2.5, 1.5, 1.2, 1.0) AS raw_bm25
                    FROM document_chunks_fts
                    WHERE document_chunks_fts MATCH :expr
                    ORDER BY raw_bm25 ASC
                    LIMIT 40
                """),
                {"expr": fts_expr},
            )
            for cid, raw_bm25 in fts_rows.fetchall():
                cid_hex = str(cid).replace("-", "")
                if cid_hex in chunk_by_id:
                    # SQLite FTS5 bm25() returns negative scores (lower = better match)
                    bm25_ranking.append((cid_hex, round(-float(raw_bm25), 4)))
        except Exception as ex:
            logger.warning(f"[RAG] FTS5 query error for expr={fts_expr}: {ex}")

    # 2. Dense Vector Cosine Search via gemini-embedding-001
    dense_ranking: List[Tuple[str, float]] = []
    all_dense_scores: Dict[str, float] = {}
    if mode in ("hybrid", "dense"):
        q_blobs = await embed_texts([retrieval_query], task_type="RETRIEVAL_QUERY")
        if q_blobs:
            q_vec = _unpack_vector(q_blobs[0])
            scored_dense: List[Tuple[str, float]] = []
            for cid_hex, c_obj in chunk_by_id.items():
                if c_obj.embedding_blob and len(c_obj.embedding_blob) == len(q_blobs[0]):
                    c_vec = _unpack_vector(c_obj.embedding_blob)
                    sim = float(sum(map(operator.mul, q_vec, c_vec)))
                    sim_rounded = round(sim, 4)
                    all_dense_scores[cid_hex] = sim_rounded
                    scored_dense.append((cid_hex, sim_rounded))
            scored_dense.sort(key=lambda x: x[1], reverse=True)
            dense_ranking = scored_dense[:40]

    # 3. Reciprocal Rank Fusion + Exact Citation Verification
    bm25_rank_map = {cid: (idx + 1, score) for idx, (cid, score) in enumerate(bm25_ranking)}
    dense_rank_map = {cid: (idx + 1, score) for idx, (cid, score) in enumerate(dense_ranking)}

    candidate_ids = set(bm25_rank_map.keys()) | set(dense_rank_map.keys())
    ranked_candidates: List[RankedChunk] = []

    for cid in candidate_ids:
        c_obj = chunk_by_id[cid]
        d_hex = uuid.UUID(str(c_obj.document_id)).hex
        doc = doc_map.get(d_hex)
        if not doc:
            continue

        b_rank, b_score = bm25_rank_map.get(cid, (None, None))
        d_rank, d_score = dense_rank_map.get(cid, (None, None))
        if d_score is None and cid in all_dense_scores:
            d_score = all_dense_scores[cid]

        rrf = 0.0
        if mode == "bm25":
            rrf = (1.0 / (RRF_K + b_rank)) if b_rank else 0.0
        elif mode == "dense":
            rrf = (1.0 / (RRF_K + d_rank)) if d_rank else 0.0
        else:
            if b_rank is not None:
                rrf += 1.0 / (RRF_K + b_rank)
            if d_rank is not None:
                rrf += 1.0 / (RRF_K + d_rank)

        # Count exact legal identifier matches present in the chunk or document title
        chunk_norm_ids = set(extract_legal_id_tokens(c_obj.content))
        exact_hits = sum(1 for qt in query_id_tokens if qt in chunk_norm_ids) if mode != "dense" else 0
        if mode == "hybrid" and exact_hits > 0:
            rrf += 0.008 * exact_hits

        ranked_candidates.append(
            RankedChunk(
                chunk_id=cid,
                document=doc,
                section_title=c_obj.section_title or "SECTION",
                content=c_obj.content,
                char_start=c_obj.char_start,
                char_end=c_obj.char_end,
                chunk_index=c_obj.chunk_index,
                bm25_rank=b_rank,
                bm25_score=b_score,
                dense_rank=d_rank,
                dense_score=d_score,
                rrf_score=round(rrf, 6),
                exact_id_hits=exact_hits,
            )
        )

    ranked_candidates.sort(key=lambda r: r.rrf_score, reverse=True)

    # 4. If a document is pinned/focused (e.g. dragged into Copilot), include its chunks first
    #    followed by cross-referenced precedents from other documents.
    selected: List[RankedChunk] = []
    pinned_chunk_count = 0
    if focus_hex and focus_doc is not None:
        focus_chunks = sorted(
            [c_obj for c_obj in all_chunks if uuid.UUID(str(c_obj.document_id)).hex == focus_hex],
            key=lambda c: c.chunk_index,
        )[:4]
        for c_obj in focus_chunks:
            cid_hex = uuid.UUID(str(c_obj.id)).hex
            b_rank, b_score = bm25_rank_map.get(cid_hex, (None, None))
            d_rank, d_score = dense_rank_map.get(cid_hex, (None, None))
            if d_score is None and cid_hex in all_dense_scores:
                d_score = all_dense_scores[cid_hex]
            selected.append(
                RankedChunk(
                    chunk_id=cid_hex,
                    document=focus_doc,
                    section_title=f"PINNED CASE • {c_obj.section_title or 'SECTION'}",
                    content=c_obj.content,
                    char_start=c_obj.char_start,
                    char_end=c_obj.char_end,
                    chunk_index=c_obj.chunk_index,
                    bm25_rank=b_rank,
                    bm25_score=b_score,
                    dense_rank=d_rank,
                    dense_score=d_score if d_score is not None else 0.99,
                    rrf_score=round(0.05 + (0.01 / (c_obj.chunk_index + 1)), 6),
                    exact_id_hits=1,
                )
            )
        pinned_chunk_count = len(selected)

        cross_target = max(4, limit)
        per_doc_count: Dict[str, int] = {}
        for cand in ranked_candidates:
            d_hex = uuid.UUID(str(cand.document.id)).hex
            if d_hex == focus_hex:
                continue
            if per_doc_count.get(d_hex, 0) >= max_chunks_per_doc:
                continue
            selected.append(cand)
            per_doc_count[d_hex] = per_doc_count.get(d_hex, 0) + 1
            if len(selected) >= pinned_chunk_count + cross_target:
                break
    else:
        # Enforce per-document chunk cap to prevent a single long ruling from crowding out other authorities
        per_doc_count = {}
        cap = max_chunks_per_doc if limit >= 4 else limit
        for cand in ranked_candidates:
            d_hex = uuid.UUID(str(cand.document.id)).hex
            if per_doc_count.get(d_hex, 0) >= cap:
                continue
            selected.append(cand)
            per_doc_count[d_hex] = per_doc_count.get(d_hex, 0) + 1
            if len(selected) >= limit:
                break

        # Backfill if cap was overly restrictive
        if len(selected) < limit:
            selected_cids = {s.chunk_id for s in selected}
            for cand in ranked_candidates:
                if cand.chunk_id not in selected_cids:
                    selected.append(cand)
                    if len(selected) >= limit:
                        break

    # Check if specific case/circular citations in the user's question actually exist in corpus
    # (Distinguishes Section references from named Circular/Case numbers like RBI/2027/999)
    specific_citation_pats = [
        re.compile(r"\b(?:W\.?P\.?\s*\((?:Crl\.?|C|Civil|Criminal)\)|W\.?P\.?|SLP\s*\(Crl\.?\)|Crl\.?\s*M\.?C\.?|Crl\.?\s*P\.?)\s*(?:No\.?\s*)?\d+\s*(?:/|of)\s*\d{2,4}\b", re.IGNORECASE),
        re.compile(r"\b(?:RBI(?:\s+Master\s+Circular)?|Circular|CIAD|CI)[/\s-]+\d{4}(?:-\d{2})?[/\s-]+\d+\b", re.IGNORECASE),
    ]
    explicit_named_citations: List[str] = []
    for p in specific_citation_pats:
        for m in p.finditer(question):
            explicit_named_citations.append(m.group(0))

    missing_explicit_citations: List[str] = []
    if explicit_named_citations:
        all_corpus_text = " ".join((d.title or "") + " " + (d.raw_text or "") for d in doc_map.values())
        corpus_id_set = set(extract_legal_id_tokens(all_corpus_text))
        for raw_cit in explicit_named_citations:
            # Extract trailing numeric pairs (e.g. 2027, 999 or 4419, 2026)
            nums = re.findall(r"\d+", raw_cit)
            cit_norm_set = set(extract_legal_id_tokens(raw_cit))
            num_pair = "_".join(nums[-2:]) if len(nums) >= 2 else (nums[0] if nums else "")
            matched = bool(cit_norm_set & corpus_id_set) or (num_pair and num_pair in all_corpus_text.replace("-", "_").replace("/", "_"))
            if not matched:
                missing_explicit_citations.append(raw_cit)

    top_dense = max((c.dense_score or 0.0 for c in selected), default=0.0)
    top_bm25 = max((c.bm25_score or 0.0 for c in selected), default=0.0)

    diagnostics = {
        "total_chunks": len(all_chunks),
        "total_docs": len(doc_map),
        "bm25_hits": len(bm25_ranking),
        "dense_hits": len(dense_ranking),
        "fts_expression": fts_expr,
        "query_id_tokens": query_id_tokens,
        "explicit_named_citations": explicit_named_citations,
        "missing_explicit_citations": missing_explicit_citations,
        "top_dense_score": top_dense,
        "top_bm25_score": top_bm25,
        "focus_document_found": focus_doc is not None,
        "focus_document_title": focus_doc.title if focus_doc else None,
        "pinned_chunk_count": pinned_chunk_count,
    }
    return selected, diagnostics
