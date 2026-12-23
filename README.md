# ⚖️ Cyber Law Watch Agent (LexSentry)

> **Autonomous Regulatory & Judicial Intelligence Counsel for Indian Cyber Law Practice**  
> Real-time monitoring of Supreme Court & High Court judgments, RBI directions, CERT-In advisories, MHA/I4C NCRP 1930 protocols, and curated cyber-legal press — paired with structure-aware Hybrid RAG (SQLite FTS5 BM25 + `gemini-embedding-001` RRF), verifiable CMS matter mapping, context-aware PDF briefs, and an Apple Liquid Glass console.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%200.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js 14](https://img.shields.io/badge/Frontend-Next.js%2014%20(Static%20SPA)-000000.svg?logo=next.js&logoColor=white)](https://nextjs.org)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg?logo=python&logoColor=white)](https://www.python.org)
[![SQLite FTS5](https://img.shields.io/badge/Database-SQLite%20Async%20%2B%20FTS5-003B57.svg?logo=sqlite&logoColor=white)](https://sqlite.org)
[![Google Gemini](https://img.shields.io/badge/AI-Gemini%20Flash%20%2B%20gemini--embedding--001-4285F4.svg?logo=google&logoColor=white)](https://ai.google.dev)
[![Docker & Render](https://img.shields.io/badge/Deploy-Multi--Stage%20Docker%20%2F%20Render-46E3B7.svg?logo=docker&logoColor=white)](./Dockerfile)

---

## 📑 Table of Contents

1. [Executive Overview](#-executive-overview)
2. [Legal Problem Landscape & Statutory Scope](#-legal-problem-landscape--statutory-scope)
3. [Authoritative Source & Priority Triage Matrix](#-authoritative-source--priority-triage-matrix)
4. [System & Hybrid RAG Architecture](#-system--hybrid-rag-architecture)
5. [Core Features & Liquid Glass UI](#-core-features--liquid-glass-ui)
6. [Docker & Render Cloud Deployment Architecture (Deep Dive)](#-docker--render-cloud-deployment-architecture-deep-dive)
7. [Security, Per-Browser BYOK & Anti-Hallucination Safeguards](#-security-per-browser-byok--anti-hallucination-safeguards)
8. [How to Run Locally & in Containers (Step-by-Step)](#-how-to-run-locally--in-containers-step-by-step)
9. [Environment Configuration & Model Fallback](#-environment-configuration--model-fallback)
10. [REST API Reference](#-rest-api-reference)
11. [Database Schema, Seeding & Sample Data Note](#-database-schema-seeding--sample-data-note)
12. [Repository Directory Structure](#-repository-directory-structure)
13. [Troubleshooting & FAQ](#-troubleshooting--faq)

---

## 📋 Executive Overview

**Cyber Law Watch Agent (LexSentry)** is an end-to-end Applied AI & Document Intelligence system built for Indian cyber litigation advocates, criminal appellate counsel, and fintech/banking compliance teams.

Instead of functioning as a generic LLM chat wrapper or mixing news articles with binding court orders, LexSentry enforces strict **source provenance**, **verifiable retrieval telemetry**, and **Lawyer-in-the-Loop governance**:

- **Truthful Source & Priority Separation**: Strictly distinguishes primary judicial/regulatory records (`JUDGMENT`, `CIRCULAR`, `ADVISORY`, `GUIDELINE`) from secondary legal journalism (`LEGAL_NEWS`) and general media coverage (`NEWS_ARTICLE`), preventing police blotters or opinion articles from inflating `P0` alerts or masquerading as High Court orders.
- **Structure-Aware Hybrid Legal RAG**: Splits rulings cleanly along structural legal headings (`FINAL ORDER`, `OPERATIVE DIRECTIONS`, numbered clauses), normalizes Indian legal citations (`W.P.(Crl.) 123/2024`, `SLP(Crl) 4419/2026`, `RBI/2026-27/88`, `Sec 102 CrPC`), and fuses **SQLite FTS5 BM25** + **`gemini-embedding-001`** dense vectors via **Reciprocal Rank Fusion (RRF)** with two hard abstention gates.
- **Drag-and-Drop Focused Case RAG**: Drag any record card or table row directly into the Cyber Watch Copilot (or click **Ask AI**) to pin all of its sections (`focus_document_id`) while retrieving supporting primary SC/HC/RBI precedents across the corpus.
- **Single-Container Cloud Deployment & Per-Browser BYOK**: Ships with a production multi-stage `Dockerfile` serving the pre-built Next.js static SPA from FastAPI on a single origin (`~132–136 MB` RAM), plus isolated per-browser Gemini API key injection (`X-Gemini-Api-Key` via `contextvars` + `localStorage`) so public cloud deployments stay safe with zero shared keys.

---

## ⚖️ Legal Problem Landscape & Statutory Scope

Online financial frauds, multi-layered mule chains, and "Digital Arrest" extortion syndicates routinely trigger automated emergency account freezes across India under:

- **Section 102 Cr.P.C., 1973 / Section 106 BNSS, 2023** (Police bank account seizure & mandatory reporting to the jurisdictional Magistrate `"forthwith"` under `102(3)` / `106(3)`)
- **Section 457 Cr.P.C. / Section 503 BNSS, 2023** (Magistrate interim custody & victim fund restitution orders)
- **Information Technology Act, 2000** (`Sections 43A, 66C, 66D, 70B, 79`)
- **CERT-In Directions (2022–2026)** (Mandatory 6-hour cyber incident disclosure & 180-day domestic log retention)
- **MHA / I4C NCRP 1930 SOP & RBI Master Directions** (Layer-1 to Layer-6 lien marking, zero customer liability timelines, and AI mule detection)

```
[Fraud Report on NCRP 1930]
            │
            ▼
[Cyber Cell Sec 102 CrPC / Sec 106 BNSS Notice to Bank]
            │
            ├──► Total account freeze vs. disputed lien amount
            ├──► Delay beyond 30 days without Magistrate reporting (Sec 102(3))
            ├──► Downstream Layer-3/5 innocent merchant freezes
            └──► Victim Sec 457 CrPC / Sec 503 BNSS restitution claims
            │
            ▼
[LexSentry Ingests -> Triages P0–P3 -> Matches CMS Files -> Drafts Memos & RAG Answers]
```

---

## 🏛️ Authoritative Source & Priority Triage Matrix

LexSentry separates **primary enforceable authorities** from **secondary media reporting** across scrapers, AI classification (`workflow.py`), deterministic fallback (`ingest.py`), PDF headers (`pdf_generator.py`), and UI badges:

| Document Type | Source / Feed Origin | Authority & Badge | Priority Bounds | Legal Weight |
| :--- | :--- | :--- | :--- | :--- |
| **`JUDGMENT`** | Supreme Court, High Courts, Indian Kanoon (`/doc/...`), Seeded Certified Bench PDFs | `Supreme Court of India` (`SC`), `High Court of ...` (`HC`) | **`P0` / `P1`** | Primary binding or persuasive judicial precedent |
| **`CIRCULAR` / `ADVISORY` / `GUIDELINE`** | RBI (`rbi.org.in`), CERT-In (`cert-in.org.in`), MHA/I4C (`cybercrime.gov.in`) | `Reserve Bank of India`, `CERT-In (MeitY)`, `Ministry of Home Affairs / I4C` (`REG`) | **`P0` / `P1`** | Statutory & regulatory compliance mandate |
| **`LEGAL_NEWS`** | Bar & Bench, LiveLaw, or press articles explicitly reporting a Court ruling/bail/writ order | Actual publisher name (`Bar and Bench`, `LiveLaw`, `Outlook Money`, etc.) (`NEWS`) | **`P1` max** (never `P0`) | Secondary court coverage — verify primary order before filing |
| **`NEWS_ARTICLE`** | Google News RSS police blotters, FIR/arrest reports, ED raid news, opinion/awareness pieces | Actual publisher extracted from RSS `<source>` / title (`The420.in`, `LiveMint`, `The Times of India`, `NDTV Profit`, etc.) (`NEWS`) | **`P2`** (enforcement news) / **`P3`** (opinions & awareness guides) | Situational intelligence — never stamped as an official court docket |

> [!IMPORTANT]
> **Defense-in-Depth Priority Policy (`enforce_priority_policy`)**: Even if Gemini or a live RSS feed encounters `"Supreme Court"` or `"Digital Arrest"` inside a `The420.in` commentary or `LiveMint` news article, the pipeline deterministically preserves the real media publisher, sets `NEWS_ARTICLE` / `LEGAL_NEWS`, caps priorities below `P0`, and switches the generated ReportLab PDF header to **`MEDIA & ENFORCEMENT INTELLIGENCE BRIEF • NON-BINDING PRESS SUMMARY`**.

---

## 🏗️ System & Hybrid RAG Architecture

```mermaid
flowchart TD
    subgraph Sources["Ingestion Sources"]
        SC["Supreme Court & Indian Kanoon<br/>(Primary Judgments)"]
        REG["RBI / CERT-In / MHA I4C<br/>(Circulars & SOPs)"]
        NEWS["Legal News & Google News RSS<br/>(Publisher-Normalized Media Feeds)"]
    end

    subgraph Ingestion["Triage, Chunking & Indexing Pipeline"]
        DEDUP["SHA-256 Content Deduplicator"]
        TRIAGE["LangGraph Classifier + Deterministic Guardrail<br/>(Enforces P0–P3 & Media Isolation)"]
        PDF["Context-Aware ReportLab PDF Engine<br/>(Bench Docket vs Media Brief)"]
        CHUNK["Structure-Aware Chunker + Citation ID Normalizer<br/>(950 chars / 150 overlap + W.P./RBI/Sec IDs)"]
        INDEX["SQLite FTS5 BM25 + gemini-embedding-001 Vectors"]
    end

    subgraph Backend["FastAPI Single-Origin Server"]
        MW["BYOK Middleware (X-Gemini-Api-Key via contextvars)"]
        API["REST API (/api/v1/*)"]
        RAG["Hybrid RRF Engine (BM25 + Dense Cosine, K=60)"]
        GATES["Abstention Gates (Missing Citation / Cosine < 0.56)"]
        STATIC["Static SPA Mount (/frontend/out)"]
    end

    subgraph Frontend["Next.js 14 Apple Liquid Glass UI"]
        LEDGER["Audit Ledger & Card Grid (P0–P3, SC/HC/REG/NEWS)"]
        CMS["CMS Matter Matching & AI Draft Case Action"]
        COPILOT["Panoramic / Drag-and-Drop Focused Copilot Drawer"]
        KEYUI["In-App BYOK Key Modal (localStorage in prod)"]
    end

    SC & REG & NEWS --> DEDUP --> TRIAGE --> PDF
    TRIAGE --> CHUNK --> INDEX
    INDEX <--> RAG --> GATES --> API
    MW --> API
    API <--> STATIC <--> Frontend
```

### How the Legal RAG Pipeline Works (`backend/app/services/rag_engine.py` & `copilot.py`)

1. **Structure-Aware Legal Chunking**:
   - Detects structural legal headings via regex (`FINAL ORDER`, `OPERATIVE DIRECTIONS`, `RATIO DECIDENDI`, `BANK OBLIGATIONS`, numbered clauses) and keeps `ORDER` blocks separated while merging tiny consecutive headers up to `MAX_CHUNK_CHARS = 950` (`CHUNK_OVERLAP_CHARS = 150`).
   - Prepends `[Document: <Title> | Authority: <Authority> | Type: <DocType> | Section: <Section>]` to every chunk so downstream sections never lose court or docket attribution, and always appends a structured `STRUCTURED LEGAL RATIO & IMPACT SUMMARY` chunk.
2. **Citation Identifier Normalization**:
   - `extract_legal_id_tokens()` extracts canonical tokens such as `W.P.(Crl.) 123/2024`, `SLP(Crl) 4419/2026`, `RBI/2026-27/92`, `CIAD-2026-0047`, and bidirectional statutory aliases (`Section 102` ↔ `sec_102` / `section_102`) directly into `document_chunks_fts.normalized_text`.
3. **Hybrid Retrieval + Reciprocal Rank Fusion (`RRF_K = 60`)**:
   - Supports `"hybrid"` (default), `"dense"`, and `"bm25"` retrieval modes (`CopilotQuery.retrieval_mode`).
   - Queries SQLite FTS5 `bm25(document_chunks_fts, 2.5, 1.5, 1.2, 1.0)` alongside normalized `gemini-embedding-001` (`RETRIEVAL_QUERY`) cosine similarity, fuses ranks with `1 / (60 + rank)`, adds an exact-ID match boost (`+0.008 * exact_hits`), and caps per-document chunks (`max_chunks_per_doc = 2`) unless overridden by Focused Mode.
4. **Focused Case RAG (`focus_document_id`)**:
   - Dragging a row/card or clicking **Ask AI** pins up to 4 sections of the selected document (`PINNED CASE • ...`) first, enriches the cross-corpus retrieval query with its title, tags, and `what_changed`, and fetches supporting binding rulings alongside it.
5. **Hard Abstention & Zero-Hallucination Gates (`copilot.py`)**:
   - **Gate 1 (Missing Explicit Named Citation)**: Extracts explicit writ/circular numbers (e.g., `RBI/2027/999`) from the question and abstains immediately if absent from the entire corpus.
   - **Gate 2 (Out-of-Corpus Semantic Floor)**: When unpinned and `top_dense_score < 0.56` with `bm25_hits == 0`, returns an abstention warning instead of forcing irrelevant citations.
   - **Gate 3 (Prompt Abstention & Retrieval-Only Fallback)**: Instructs Gemini to begin with `ABSTAIN:` if `[E1..Ek]` lacks proof; when offline or unconfigured, returns ranked verbatim retrieved excerpts cleanly.

---

## ⚡ Core Features & Liquid Glass UI

- **Apple iOS Liquid Glass Light & Dark Themes (`globals.css` + `page.tsx`)**: Translucent pearlescent frost panels (`ios-glass`, `ios-glass-card`, `ios-glass-pill`), crisp contrast in both themes, custom Cyber Law Watch Agent shield-and-scales branding (`favicon.ico` + multi-DPI `icon-*.png` / `logo.png`), and responsive Ledger Table + Card Grid views (20 / 50 records per page).
- **Dual IST Timestamp Tracking (`Added` vs. `Pub`) & `NEW` Badges**: Tracks database ingestion timestamp (`retrieval_date`) separately from original court/press date (`publication_date`), renders `NEW` badges for items added in the last 6 hours or during live sync, and supports filtering (`2h`, `6h`, `Today`, `7d`, `30d`) plus sorting by *Newest Added*, *Article / Order Date*, or *Critical First (P0)*.
- **Verifiable CMS Matter Matching & AI Draft Case Action**: Matches incoming documents by shared legal topic tags against 4 sample firm case files (`CY-2024-088`, `CY-2024-104`, `CY-2024-142`, `CY-2024-177`) showing exact match quality (`Strong Match 2/4 tags` vs `Topic Overlap 1/4 tags`) and generates 3-line partner-style associate memos (`POST /api/v1/documents/{id}/generate-task`).
- **Context-Aware PDF Viewer & Dynamic Generation**: Serves verified static bench copies in `frontend/public/docs/*.pdf` or generates clean multi-page ReportLab PDFs on demand via `/api/v1/documents/{id}/pdf` — automatically formatting primary court dockets differently from media intelligence briefs.
- **Advocate Sign-Off & Partner Client Advisories**: Preserves review audit history (`LawyerReview` tracking `previous_decision`), defaults advocate identity cleanly to `Raj Poddar` with an editable **Edit Sign-Off** toggle, and drafts full executive client advisory emails via `/api/v1/alert/generate`.
- **Transparent RAG Chunk Telemetry Drawer**: Every Copilot answer exposes clickable **Citations (`% Match`)** and an expandable **Retrieved Chunks (`BM25 Rank`, `Dense Cosine`, `RRF Score`, Section & Excerpt)** inspector so lawyers can audit exactly why the model answered the way it did.

---

## 🐳 Docker & Render Cloud Deployment Architecture (Deep Dive)

This project uses a **unified, single-container multi-stage Docker architecture** designed specifically to deploy cleanly on **Render Free Tier (512 MB RAM)** or any Docker host without CORS headaches, exposed secrets, or heavy browser binaries.

### How the Multi-Stage [`Dockerfile`](./Dockerfile) Works

| Stage | Base Image | Actions & Build Optimization | Why It Was Designed This Way |
| :--- | :--- | :--- | :--- |
| **Stage 1 (`frontend-builder`)** | `node:20-alpine` | Copies `frontend/package*.json` → runs `npm ci` → sets `ARG NEXT_PUBLIC_API_BASE_URL=""` → runs `npm run build` (`output: 'export'` generates static HTML/JS/CSS in `/frontend/out`). | Eliminates Node.js from the final production container (~150 MB+ saved at runtime) and compiles same-origin relative API paths (`""`) so the UI calls `/api/v1/...` directly without cross-origin CORS issues. |
| **Stage 2 (Runtime)** | `python:3.11-slim` | Installs minimal native libs (`curl`, `libxml2-dev`, `libxslt1-dev` for `lxml`), installs `backend/requirements.txt` (including `pydantic[email]` for `EmailStr` validation in `LoginRequest`), copies `backend/` and `--from=frontend-builder /frontend/out /app/frontend/out`. | Avoids Chromium/Playwright bloat (>1 GB image size that breaks free-tier builds/memory), runs a single `uvicorn` process inside `/app/backend` where FastAPI serves both `/api/v1/*` and the static Next.js SPA (`app.mount("/", StaticFiles(...))`). |
| **Boot Command** | `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}` | Binds dynamically to Render's injected `$PORT` (`10000` on Render, `8000` fallback elsewhere) with `APP_ENV=production` and `PYTHONUNBUFFERED=1`. | Verified production startup memory footprint is **`132.3 MB` RSS** (`135.7 MB` process tree total), giving generous headroom under Render's `512 MB` Free instance ceiling. |

### Companion Deployment Files

- **[`.dockerignore`](./.dockerignore)**: Strictly blocks `.git`, `.env`, `backend/.env`, `frontend/.env`, `backend/venv`, `frontend/node_modules`, `frontend/.next`, `frontend/out`, and `__pycache__` from ever entering the Docker build context. Your local Gemini API key and host `node_modules`/`venv` are never baked into container layers.
- **[`render.yaml`](./render.yaml)**: Render Infrastructure-as-Code Blueprint configuring `runtime: docker`, `dockerfilePath: ./Dockerfile`, `healthCheckPath: /health`, `APP_ENV=production`, `GEMINI_MODEL=gemini-3.5-flash-lite`, and `GEMINI_API_KEY` (`sync: false` so Render keeps secrets out of Git).
- **[`backend/requirements.txt`](./backend/requirements.txt)**: Includes `pydantic[email]` so `email-validator` + `dnspython` are always present inside clean Linux Docker builds (catching the `EmailStr` `ImportError` that only manifests when `venv` extras aren't listed explicitly).

### Deploying on Render (Dashboard Web Service or Blueprint)

1. Connect your GitHub repository (`main` branch) to Render via **New → Web Service** (with **Language: Docker**) or **New → Blueprint** (`render.yaml`).
2. Leave **Docker Command** blank (uses `Dockerfile` `CMD`) and set **Health Check Path** to `/health`.
3. Configure Environment Variables in Render:
   - `APP_ENV` = `production`
   - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
   - `GEMINI_API_KEY` = *(Optional — leave blank if you want each visitor to enter their own key privately in the UI)*
4. Click **Deploy web service**. *(Note: Render Free tier services spin down after inactivity and store SQLite changes on an ephemeral disk unless upgraded to a persistent disk mount.)*

---

## 🔒 Security, Per-Browser BYOK & Anti-Hallucination Safeguards

When deploying an AI app publicly with `GEMINI_API_KEY` left empty on the server, naive apps either break completely or save a visitor's key into the shared backend environment where other visitors could use their quota. LexSentry prevents both:

| Safeguard Layer | Behavior in Development (`APP_ENV=development`) | Behavior in Cloud Production (`APP_ENV=production`) |
| :--- | :--- | :--- |
| **Per-Browser BYOK Key Isolation** | Optional (`X-Gemini-Api-Key` still overrides `.env` per request if passed). | Clicking **🔑 API Key Config → Save** stores the key **strictly in that user's browser `localStorage` (`lexsentry_byok_gemini_key`)**, never on the server. Every API call sends `X-Gemini-Api-Key`, which FastAPI middleware binds exclusively to the current async task via Python `contextvars` (`set_request_gemini_key` / `reset_request_gemini_key`) and clears right after the request completes. |
| **Server Key Write Lock (`POST /api/v1/config/gemini-save`)** | Validates & writes key cleanly to local `backend/.env` and live `settings`. | Returns **HTTP `403 Forbidden`** so no public visitor can overwrite or persist a key onto the shared cloud container. (`/api/v1/config/gemini-status` reports `"key_source": "browser"` vs `"server"` vs `"none"`.) |
| **Host Shutdown / Browser Open Lock** | Active for Windows Desktop `.exe` / local launcher. | `/api/v1/shutdown` returns **HTTP `403`**, and `/api/v1/open-url` is disabled in production. |
| **Git & Docker Secret Protection** | `.gitignore` and `.dockerignore` exclude all `.env` files. | Verified clean builds with zero hardcoded API credentials. |
| **Lawyer-in-the-Loop & Abstention** | AI outputs include disclaimers & require advocate sign-off. | Missing explicit citations and low-similarity queries trigger deterministic abstention instead of hallucinated case numbers. |

---

## 🚀 How to Run Locally & in Containers (Step-by-Step)

> [!NOTE]
> **Pre-Seeded Sample Database (`lexsentry.db`)**: Committed intentionally as pre-seeded sample data (both root `lexsentry.db` and `backend/lexsentry.db` synced to 61 verified & reclassified records) so anyone cloning the repo can immediately evaluate rulings, CMS matching, PDF generation, and Hybrid RAG offline without running database migrations.  
> **Windows Quick-Launchers (`run_all.bat` / `run_all.ps1`)**: Committed at the project root for 1-click dual-server startup during local evaluation.

### Mode 1: Single-Command Local Desktop / Unified Runner (`python run.py`)

```powershell
# 1. Create & activate backend Python virtual environment
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1        # Linux/macOS: source venv/bin/activate
pip install -r requirements.txt

# 2. (Optional) Configure local backend/.env
Copy-Item .env.example .env
# Edit backend\.env with your GEMINI_API_KEY (or leave blank and enter in UI modal)

# 3. Return to root and launch (starts FastAPI + opens Edge/Chrome App window on port 8080)
cd ..
python run.py
```

*(Note: Build `frontend/out` first with `cd frontend && npm install && npm run build` whenever editing frontend TypeScript/CSS before running `python run.py` or Docker.)*

### Mode 2: Concurrent Full-Stack Dev Mode (HMR on Port `3000` + API on Port `8080`)

**1-Click Windows Launchers:**
```powershell
.\run_all.ps1   # PowerShell (starts backend :8080 + Next.js dev :3000 + opens browser)
```
or double-click `run_all.bat`.

**Manual Two Terminals (Windows / Linux / macOS):**
```bash
# Terminal 1 — FastAPI Backend (Port 8080)
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8080 --reload

# Terminal 2 — Next.js Frontend Dev Server (Port 3000)
cd frontend
npm install && npm run dev
```
- UI: `http://localhost:3000`
- Backend API & Swagger Docs: `http://127.0.0.1:8080/docs`

### Mode 3: Single-Container Production Docker Run (Same as Render)

```bash
# Build unified multi-stage image (compiles Next.js SPA + Python backend)
docker build -t cyberlaw-watch-agent .

# Run locally (pass optional GEMINI_API_KEY, or leave blank for browser BYOK)
docker run -d \
  --name cyberlaw-watch \
  -p 8000:8000 \
  -e PORT=8000 \
  -e APP_ENV=production \
  -e GEMINI_API_KEY="" \
  -e GEMINI_MODEL="gemini-3.5-flash-lite" \
  cyberlaw-watch-agent
```
Open `http://localhost:8000` (single origin for both UI and API).

### Mode 4: Standalone Windows Native App (`dist\CyberLawWatchAgent.exe`)

```powershell
.\dist\CyberLawWatchAgent.exe
```
Launches an isolated Chromium/Edge `--app` desktop window backed by auto-seeded `lexsentry.db` and an auto-shutdown watchdog when closed.

---

## 🔑 Environment Configuration & Model Fallback

Configuration is loaded by [`backend/app/config.py`](./backend/app/config.py):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | `development` or `production` (enables BYOK-only UI save & locks `/shutdown` and `/gemini-save`). |
| `SECRET_KEY` | `change-me` | Secret key for token/session helpers. |
| `DATABASE_URL` | `sqlite+aiosqlite:///.../backend/lexsentry.db` | Async SQLAlchemy DB URL (defaults to `backend/lexsentry.db`; overridden by `run.py` to root/AppData when needed). |
| `GEMINI_API_KEY` | `""` | Optional server-side Gemini API key. Can be omitted in cloud production when using per-browser BYOK (`X-Gemini-Api-Key`). |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Primary generation model. Runtime calls automatically cascade across fallback aliases (`gemini-3.5-flash-lite` → `gemini-flash-lite-latest` → `gemini-3.5-flash`) if quota/thinking limits hit. |
| `CORS_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Comma-separated CORS origins (not needed on single-origin Docker/Render deploys). |

---

## 📡 REST API Reference

Interactive Swagger docs are available locally at `/docs` and OpenAPI JSON at `/api/v1/openapi.json`.

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/health` | Container & Render health check (`{"status": "ok", "app": "Cyber Law Watch Agent"}`). |
| `GET` | `/api/v1/documents/` | List documents with classifications, impact notes, reviews (`sort_by=ingested\|published`, `skip`, `limit`). |
| `GET` | `/api/v1/documents/{id}` | Retrieve full document metadata, extracted text, impact note, and review audit trail. |
| `GET` | `/api/v1/documents/{id}/pdf` | Serve static certified PDF from `/docs/*` or dynamically render context-aware ReportLab PDF. |
| `POST` | `/api/v1/documents/sync` | Run live ingestion queue + `LegalNewsRSSScraper` with publisher/type separation, priority bounds, and vector indexing. |
| `POST` | `/api/v1/documents/{id}/review` | Submit/update advocate validation decision (`APPROVED_TO_KNOWLEDGE_BASE`, etc.) with audit trail. |
| `POST` | `/api/v1/documents/{id}/generate-task` | Draft a 3-line comparative CMS Case Action memo (`Relevance`, `Associate Action`, `Caveat`) via Gemini or offline template. |
| `POST` | `/api/v1/copilot/ask` | Hybrid Legal RAG endpoint (`question`, `limit`, `retrieval_mode: hybrid\|dense\|bm25`, `focus_document_id`, `history`). Supports `X-Gemini-Api-Key`. |
| `POST` | `/api/v1/alert/generate` | Generate a partner-grade Markdown Client Advisory Alert email from a document's impact note. |
| `GET` | `/api/v1/config/gemini-status` | Return active status, masked key, `key_source` (`browser\|server\|none`), `model`, and `app_env`. |
| `POST` | `/api/v1/config/gemini-validate` | Live roundtrip key validation against Google `generativelanguage.googleapis.com/v1beta/models`. |
| `POST` | `/api/v1/config/gemini-save` | Persist key to `backend/.env` in `development` (returns `403` in `production`). |
| `GET` | `/api/v1/sources/` | List registered judicial, regulatory, and media sources. |

---

## 🗄️ Database Schema, Seeding & Sample Data Note

LexSentry uses SQLite (`aiosqlite`) with two FTS5 virtual tables created lazily on startup/indexing:

- **Core Relational Tables**: `sources`, `documents` (`publication_date` + `retrieval_date` + `document_type`), `classifications` (`tags_json`, `relevance_score`, `confidence`, `reasoning`), `impact_notes`, `lawyer_reviews`.
- **Hybrid RAG Index Tables**: `document_chunks` (char spans, section titles, normalized `float32` `gemini-embedding-001` blobs) and `document_chunks_fts` (SQLite `FTS5` virtual table with `unicode61` tokenizer indexing `title`, `authority`, `section_title`, and canonical citation-normalized text).

Current pre-seeded ledger summary (`61` records):
- **Primary Court & Regulatory Filings (`P0` = `13`, `P1` = `4`)**: Supreme Court (`SLP(Crl) 4419/2026`, `W.P.(Crl.) 123/2024`), High Courts of Delhi, Karnataka, Bombay, Telangana, Allahabad, RBI Master Directions (`RBI/2026-27/92`, `RBI/2026-27/88`), CERT-In (`CIAD-2026-0047`, `CI-2024-88`), and MHA/I4C NCRP 1930 SOPs.
- **Legal Press & Cyber News Feeds (`P1` = `3` HC/SC coverage, `P2` = `39` enforcement news, `P3` = `2` opinions/tips)**: Properly attributed to original publishers (`Bar and Bench`, `LiveLaw`, `Outlook Money`, `The420.in`, `LiveMint`, `The Times of India`, `India Today`, `Hindustan Times`, etc.) as `LEGAL_NEWS` and `NEWS_ARTICLE`.

---

## 📁 Repository Directory Structure

```text
cyber_watch_agent/
├── Dockerfile                        # Multi-stage Node 20 -> Python 3.11 production container build
├── .dockerignore                     # Excludes .env, venv, node_modules, local build caches
├── render.yaml                       # Render Docker Web Service Blueprint (/health check)
├── backend/
│   ├── app/
│   │   ├── api/v1/
│   │   │   ├── client_alert.py       # Markdown client advisory generator
│   │   │   ├── config.py             # Gemini status, live validation & dev-only .env save
│   │   │   ├── copilot.py            # Hybrid RAG + Abstention Gates + Focused Case mode
│   │   │   ├── dashboard.py          # Dashboard telemetry endpoint
│   │   │   ├── documents.py          # Ledger CRUD, PDF streaming, live RSS sync & Case Action memos
│   │   │   └── sources.py            # Registered sources router
│   │   ├── models/__init__.py        # SQLAlchemy ORM models (SourceType.MEDIA, NEWS_ARTICLE, LEGAL_NEWS)
│   │   ├── pipeline/
│   │   │   ├── ingest.py             # Orchestrator + resolve_doc_and_source_type + enforce_priority_policy
│   │   │   ├── state.py              # Pydantic structured classification/impact schemas
│   │   │   └── workflow.py           # LangGraph classify + impact note pipeline
│   │   ├── scrapers/
│   │   │   ├── base.py               # Async HTTPX base scraper with rate limiter & retries
│   │   │   ├── indian_kanoon.py      # Public SC/HC judgment scraper
│   │   │   ├── legal_news_rss.py     # Bar & Bench + Google News RSS with publisher & doc_type classifier
│   │   │   ├── meity.py              # MeitY / CERT-In advisory scraper
│   │   │   ├── rbi.py                # RBI circulars & press releases scraper
│   │   │   └── supreme_court.py      # Supreme Court registry scraper
│   │   ├── services/
│   │   │   ├── gemini_client.py      # BYOK contextvars + Gemini multi-model fallback REST client
│   │   │   ├── pdf_generator.py      # Context-aware ReportLab PDF builder (Bench Docket vs Media Brief)
│   │   │   └── rag_engine.py         # Structure-aware chunker, ID normalizer, FTS5 + dense RRF engine
│   │   ├── config.py                 # Pydantic settings & defaults
│   │   ├── database.py               # Async SQLAlchemy engine & table bootstrapper
│   │   └── main.py                   # FastAPI entrypoint, BYOK middleware & static SPA mount
│   ├── .env.example                  # Sample environment variables template
│   ├── lexsentry.db                  # Pre-seeded SQLite database + FTS5 RAG index
│   ├── requirements.txt              # Python dependencies (includes pydantic[email])
│   ├── seed_db.py                    # Core jurisprudence database seeder
│   └── run_scraper.py                # Standalone scraper test CLI
├── frontend/
│   ├── public/
│   │   ├── docs/*.pdf                # Pre-generated certified primary court/regulator PDFs
│   │   ├── favicon.ico               # Multi-size legal cyber-scales app icon
│   │   ├── icon-*.png / icon.png / logo.png
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css           # Tailwind CSS + Apple Light/Dark Liquid Glass styles
│   │   │   ├── layout.tsx            # Root layout & icon metadata
│   │   │   └── page.tsx              # Audit ledger, Evidence viewer, Drag-and-Drop Copilot, BYOK modal
│   │   └── components/
│   │       └── PremiumDropdown.tsx   # Glassmorphic filter & action dropdowns
│   ├── out/                          # Static HTML export served by FastAPI / Docker
│   ├── next.config.mjs               # Static export config (output: 'export', images.unoptimized)
│   └── package.json
├── lexsentry.db                      # Pre-seeded sample DB at root (synced for instant demo)
├── run.py                            # Unified Python desktop/dev orchestrator
├── run_all.bat / run_all.ps1         # 1-click Windows dual-server dev launchers
├── CyberLawWatchAgent.spec           # PyInstaller Windows executable spec
├── TESTER_GUIDE.md                   # Evaluator walkthrough
└── WEBSITE_INTEGRATION_GUIDE.md      # Intranet/iframe/widget integration guide
```

---

## 🔧 Troubleshooting & FAQ

### 1. Docker / Render fails at startup with `EmailStr` / `email-validator` `ImportError`
Ensure `backend/requirements.txt` contains `pydantic[email]` (not bare `pydantic`), since `LoginRequest` in `app/schemas/__init__.py` uses `EmailStr`. Fixed in `requirements.txt`.

### 2. Why do Render logs show `Failed to fetch (api.render.com)`?
This is a browser/network issue connecting Render's dashboard UI to `api.render.com` (often caused by strict privacy/ad-blocker extensions or transient log stream drops). Disable extensions for `dashboard.render.com`, open an incognito window, or use the Render CLI.

### 3. Copilot answers use Retrieval-Only fallback in cloud production
In `APP_ENV=production` with no server `GEMINI_API_KEY`, the backend purposefully avoids exposing a shared key. Click **🔑 API Key Config** in the top bar and save your own Google AI Studio key—it stays in your browser's `localStorage` and authenticates only your requests via `X-Gemini-Api-Key`.

### 4. Local port `8080` or `3000` already in use
`run.py` automatically detects port conflicts and selects the next free port; for `run_all.ps1`, free the port via `netstat -ano | findstr :8080` and `taskkill /PID <PID> /F`.

---

**Cyber Law Watch Agent (LexSentry)** • *Autonomous Regulatory & Judicial Intelligence Counsel*
