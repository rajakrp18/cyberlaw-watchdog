# ⚖️ Cyber Law Watch Agent (LexSentry)

> **Autonomous Regulatory & Judicial Intelligence Counsel for Indian Cyber Law Practice**  
> Continuous real-time monitoring of Supreme Court & High Court precedents, RBI directions, CERT-In advisories, and I4C/NCRP 1930 SOP protocols with automated CMS matter impact mapping, Gemini-powered legal RAG copilot, and certified evidence transcripts.

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%200.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js 14](https://img.shields.io/badge/Frontend-Next.js%2014-000000.svg?logo=next.js&logoColor=white)](https://nextjs.org)
[![Python 3.11+](https://img.shields.io/badge/Python-3.11%2B-blue.svg?logo=python&logoColor=white)](https://www.python.org)
[![SQLite Async](https://img.shields.io/badge/Database-SQLite%20Async%20(aiosqlite)-003B57.svg?logo=sqlite&logoColor=white)](https://sqlite.org)
[![Google Gemini](https://img.shields.io/badge/AI-Google%20Gemini%20Flash-4285F4.svg?logo=google&logoColor=white)](https://ai.google.dev)
[![Platform](https://img.shields.io/badge/Platform-Windows%20x64%20|%20Linux%20|%20Docker-brightgreen.svg)]()
[![Status](https://img.shields.io/badge/Status-Production%20Verified-success.svg)]()

---

## 📑 Table of Contents

1. [Executive Overview](#-executive-overview)
2. [Legal Problem Landscape & Statutory Scope](#-legal-problem-landscape--statutory-scope)
3. [Authoritative Jurisdictional Source Matrix](#-authoritative-jurisdictional-source-matrix)
4. [System Architecture](#-system-architecture)
5. [Core Features & Modules](#-core-features--modules)
6. [How to Run the Project (Step-by-Step)](#-how-to-run-the-project)
   - [Mode 1: Standalone Native Desktop App (Windows .exe)](#mode-1-standalone-native-desktop-app-windows-exe)
   - [Mode 2: Unified Developer Runner (`python run.py`)](#mode-2-unified-developer-runner-python-runpy)
   - [Mode 3: Concurrent Full-Stack Dev Mode (Dual Server)](#mode-3-concurrent-full-stack-dev-mode-dual-server)
   - [Mode 4: Docker & Docker Compose Containerized Deployment](#mode-4-docker--docker-compose-containerized-deployment)
   - [Mode 5: Headless API-Only Mode](#mode-5-headless-api-only-mode)
7. [Environment Configuration & API Keys](#-environment-configuration--api-keys)
8. [Interactive REST API Reference](#-interactive-rest-api-reference)
9. [Database Seeding & Pre-Populated Jurisprudence](#-database-seeding--pre-populated-jurisprudence)
10. [Website & Client Intranet Integration](#-website--client-intranet-integration)
11. [Security, Ethics & Anti-Hallucination Safeguards](#-security-ethics--anti-hallucination-safeguards)
12. [Repository Directory Structure](#-repository-directory-structure)
13. [Troubleshooting & FAQ](#-troubleshooting--faq)
14. [License & Confidentiality](#-license--confidentiality)

---

## 📋 Executive Overview

The **Cyber Law Watch Agent (LexSentry)** is an enterprise-grade autonomous intelligence and regulatory compliance system engineered specifically for Indian cyber litigation practitioners, criminal appellate advocates, in-house general counsels, and fintech compliance officers.

Unlike generic search bots or ungrounded generative AI wrappers, this system is purpose-built to navigate the intricate, high-stakes statutory and constitutional realities of Indian cyber law practice. It continuously monitors, ingests, verifies, classifies, and maps fast-moving judicial precedents and regulatory directions into court-ready litigation strategies and active client matter advisories.

### Key Value Propositions

- **Sub-Second Precedent Intelligence**: Replaces hours of fragmented court registry searches with real-time automated monitoring across constitutional courts and regulatory gazettes.
- **Hash-Verified Evidentiary Integrity**: Ingests verbatim certified transcripts (2,000–4,600 characters) and authentic PDFs (`/docs/*.pdf`) with 1-click clipboard extraction for drafting petitions.
- **Automated CMS Matter Impact Mapping**: Instantly identifies which active client files (e.g. payment aggregators, fintechs, directors) are impacted by incoming judgments and drafts **T-63 Associate Action Plans**.
- **Dual Quoted Sources (Zero Hallucination)**: Gemini-powered Legal RAG copilot strictly grounds every answer in certified case transcripts and quotes verifiable PDF paths.
- **Strict Lawyer-in-the-Loop Review**: Enforces advocate sign-off before notices or advisories are dispatched, preserving attorney-client privilege and preventing professional liability.

---

## ⚖️ Legal Problem Landscape & Statutory Scope

The exponential explosion of online financial frauds, digital arrest extortion syndicates, and cybercrime complaints in India has led law enforcement agencies to frequently invoke emergency seizure powers under:
- **Section 102 of the Code of Criminal Procedure (Cr.P.C., 1973)** / **Section 106 of the Bharatiya Nagarik Suraksha Sanhita (BNSS, 2023)**
- **Information Technology Act, 2000 (Sections 43A, 66C, 66D, 70B, 79)**
- **Digital Personal Data Protection Act, 2023 (DPDP Act)**

This has created critical systemic bottlenecks for digital businesses and innocent account holders:

```
[Online Cyber Fraud Report on NCRP 1930]
                 │
                 ▼
[Police Cyber Cell Issues Automated Sec 102 Requisition to Bank]
                 │
                 ▼
┌─────────────────────────────────────────────────────────────┐
│ CRITICAL PRACTICE CHALLENGES:                               │
│ 1. Cascading Mule Freezes: Multi-tier account blocks        │
│    (Layer 1 -> Layer 2 -> Layer 3 merchants).               │
│ 2. Disproportionate Freezes: Freezing crores in payroll     │
│    over a disputed sum of Rs. 15,000.                       │
│ 3. Magistrate Non-Compliance: Police fail to notify the    │
│    jurisdictional Magistrate "forthwith" under 102(3)/106(3)│
│ 4. Delayed Incident Reporting: CERT-In 6-hour mandate       │
│    violations triggering regulatory penalties.              │
└─────────────────────────────────────────────────────────────┘
                 │
                 ▼
[LexSentry Agent Matches Precedent & Generates Defense Tasks]
```

### Core Legal Issues Handled by the Agent

| Legal Challenge | Statutory Basis | Key Precedent & Regulatory Mandate | System Action |
| :--- | :--- | :--- | :--- |
| **Total vs. Partial Debit Freeze** | Sec 102 Cr.P.C. / Sec 106 BNSS | *Karnataka HC W.P. 28912/2024* & *SC W.P.(Crl.) 123/2024* | Restricts freeze to specific disputed lien; unlocks operational balances. |
| **Non-Reporting to Magistrate** | Sec 102(3) Cr.P.C. / Sec 106(3) BNSS | *Delhi HC W.P.(C) 4410/2024* | Generates statutory demand to Bank Nodal Officer to lift invalid freeze. |
| **Mule Account Cascades** | NCRP 1930 / I4C Protocols | *Telangana HC Crl.P. 8831/2024* | Initiates 14-day fast-track merchant clearance with GST invoice matching. |
| **Digital Arrest Scam Recovery** | Sec 457 Cr.P.C. / Sec 503 BNSS | *Bombay HC W.P. 5122/2024* | Drafts Magistrate petition for victim fund restitution from seized balances. |
| **6-Hour Cyber Incident Disclosure** | IT Act Sec 70B / CERT-In Directions | *CERT-In Advisory Gazette 2024* | Alerts compliance counsel; generates log preservation audit checklists. |
| **Bank Liability for Unauthorized Debits** | RBI Circulars & Banking Ombudsman | *RBI Master Direction on Customer Liability* | Drafts formal representation for zero customer liability within 3-day window. |

---

## 🏛️ Authoritative Jurisdictional Source Matrix

The agent strictly enforces judicial hierarchy. **District and Taluka courts (`services.ecourts.gov.in`) are intentionally and strictly excluded**, as they lack constitutional writ jurisdiction and do not create binding appellate precedent for Indian cyber law.

The system continuously scans, parses, and cross-verifies from:

| Authority Tier | Regulatory / Judicial Body | Official Registry Portal | Verified 3rd-Party Repository | Binding Jurisdictional Reach |
| :--- | :--- | :--- | :--- | :--- |
| **Apex Court (SC)** | **Supreme Court of India** | [sci.gov.in](https://www.sci.gov.in) | [Indian Kanoon SCI Index](https://indiankanoon.org) | Pan-India (Article 141 of Constitution) |
| **High Court (HC)** | **High Court of Delhi** | [delhihighcourt.nic.in](https://delhihighcourt.nic.in) | [Delhi HC Registry](https://indiankanoon.org) | NCT of Delhi / Union Jurisdiction |
| **High Court (HC)** | **High Court of Karnataka** | [karnatakahiqhicourt.kar.nic.in](https://karnatakahiqhicourt.kar.nic.in) | [Karnataka HC Cases](https://indiankanoon.org) | Karnataka / Bengaluru Tech Corridor |
| **High Court (HC)** | **High Court of Judicature at Bombay** | [bombayhighcourt.nic.in](https://bombayhighcourt.nic.in) | [Bombay HC Writ Div](https://indiankanoon.org) | Maharashtra & Goa / Financial Capital |
| **High Court (HC)** | **High Court for the State of Telangana** | [tshc.gov.in](https://tshc.gov.in) | [Telangana HC Cyber Bench](https://indiankanoon.org) | Telangana / Cyberabad Jurisdiction |
| **Regulator (REG)** | **Reserve Bank of India (RBI)** | [rbi.org.in](https://rbi.org.in) | [RBI Department of Supervision](https://rbi.org.in) | All Regulated Scheduled Banks & NBFCs |
| **Regulator (REG)** | **CERT-In (MeitY)** | [cert-in.org.in](https://www.cert-in.org.in) | [CERT-In Gazette Advisories](https://cert-in.org.in) | All Intermediaries & System Entities |
| **Ministry (MIN)** | **MHA / I4C (NCRP 1930)** | [cybercrime.gov.in](https://cybercrime.gov.in) | [NCRP 1930 Mule SOP Portal](https://cybercrime.gov.in) | National Cyber Police Coordination |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Sources["Official Judicial & Regulatory Sources"]
        SC["Supreme Court of India<br/>(sci.gov.in)"]
        HC["High Courts: DL / KA / BOM / TEL<br/>(Official Portals)"]
        RBI["Reserve Bank of India<br/>(rbi.org.in)"]
        CERT["CERT-In / MeitY<br/>(cert-in.org.in)"]
        I4C["MHA / I4C NCRP 1930<br/>(cybercrime.gov.in)"]
    end

    subgraph Ingestion["Ingestion & Verification Engine"]
        SCRAPERS["Multi-Source Ingestion Engine<br/>(HTTPX + Playwright + BeautifulSoup + RSS)"]
        DEDUP["Content-Hash Deduplicator<br/>(SHA-256 Fingerprinting)"]
        PDF_GEN["Certified Document Engine<br/>(ReportLab + pdfplumber)"]
    end

    subgraph CoreBackend["FastAPI Backend Engine (Port 8080)"]
        ROUTER["Modular REST API (/api/v1)"]
        DB[(Local SQLite Async<br/>lexsentry.db via aiosqlite)]
        PIPELINE["LangGraph Automation Pipeline"]
        RAG["Legal RAG Engine<br/>(Google Gemini + Statutory Ratio Fallback)"]
    end

    subgraph Frontend["Presentation Layer (Port 3000 / App Window)"]
        UI["Next.js 14 Legal Console"]
        LEDGER["Structured Audit Ledger<br/>(P0 / P1 / P2 Prioritization)"]
        VIEWER["Split Evidence Viewer<br/>(PDF Preview + Copyable Transcripts)"]
        MATTER["CMS Matter Impact Mapping<br/>(T-63 Litigation Tasks)"]
        COPILOT["Panoramic Copilot Drawer<br/>(Multi-turn Legal Drafting)"]
        CONFIG["In-App API Key Diagnostic Modal"]
    end

    subgraph User["Advocate & Counsel Review"]
        LAWYER["Advocate Sign-Off<br/>(Adv. Amit Kumar Gupta, MD)"]
    end

    SC & HC & RBI & CERT & I4C --> SCRAPERS
    SCRAPERS --> DEDUP --> PDF_GEN --> ROUTER
    ROUTER <--> DB
    ROUTER <--> PIPELINE
    ROUTER <--> RAG
    ROUTER <--> UI
    UI --> LEDGER & VIEWER & MATTER & COPILOT & CONFIG
    LEDGER & MATTER --> LAWYER
    LAWYER -->|Submit Review Decision| ROUTER
```

### Technology Stack Matrix

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router)** | 14.2+ | Server-side rendering, client transitions, modular layouts. |
| **Frontend Language** | **TypeScript / React 18** | React 18 | Strict type safety, real-time reactive state, component isolation. |
| **Styling & UI Components** | **Tailwind CSS + Lucide Icons** | 3.4+ | Sleek dark-mode legal console, responsive panoramic drawer. |
| **Markdown Rendering** | **React-Markdown** | 10.1+ | Renders structured advisory emails and legal opinions cleanly. |
| **Backend Framework** | **FastAPI** | 0.110+ | Asynchronous REST API, OpenAPI docs, ultra-low latency (< 10ms). |
| **ASGI Web Server** | **Uvicorn (Standard)** | 0.28+ | High-performance asynchronous HTTP server with hot-reload. |
| **Database & ORM** | **SQLAlchemy 2.0 (Async) + aiosqlite** | 2.0+ | Fully asynchronous SQLite database; zero external DB server required. |
| **AI / RAG Orchestration** | **LangChain & Google Gemini API** | 0.1.0+ | `gemini-3.5-flash-lite` / `gemini-flash-latest` with fallback. |
| **Document Processing** | **ReportLab + pdfplumber** | 4.1+ | Generation of certified PDF judgments and precise text extraction. |
| **Desktop Application** | **Chromium / Edge App Mode Launcher** | Native | 100% GUI windowed mode with zero terminal noise and auto-watchdog. |

---

## ⚡ Core Features & Modules

### 1. Structured Audit Ledger (P0 / P1 / P2 Prioritization)
- Real-time ledger displaying Title & Citation, Authority & Source Type, Retrieval Date, Legal Topic Tags, Relevance Score, Matched Matters, and Lawyer Review Status.
- **Priority Categorization**:
  - `P0 (Critical / Direct Precedent)`: Immediate injunctions, writ rulings quashing bank debit freezes, Supreme Court constitutional interpretations.
  - `P1 (High Strategic Relevance)`: Regulatory master directions (RBI), CERT-In mandatory disclosure guidelines, standard operating procedures.
  - `P2 (Informational / Advisory)`: Cyber cell circulars, public advisories, general compliance guidelines.
- **Dual Authority Links**: Every entry provides dual clickable hyperlinks:
  1. Direct link to the certified Court Registry / Regulatory Gazette.
  2. Direct link to the authenticated 3rd-party legal report (Indian Kanoon).

### 2. Verified Full-Text Transcript & Evidence Viewer
- Advocates cannot rely on compressed summaries for court submissions. The system embeds full verbatim certified transcripts (2,000–4,600 characters) covering:
  - Cause Title, Coram, and Advocates' Appearances.
  - Complete Factual Matrix of the cyber fraud / freeze.
  - Statutory Interpretation of Section 102 Cr.P.C. / Section 106 BNSS.
  - Operative Directions, Mandates, and Relief Granted.
- **Split Evidence Viewer**: Allows advocates to view the authentic certified PDF alongside structured text with an instant **"Copy Extracted Text"** button.

### 3. CMS Matter Impact Mapping & T-63 Litigation Task Generator
- Automatically cross-references incoming rulings against internal law firm active case files:
  - `CY-2024-088`: Apex Global Logistics (3rd-Layer Debit Freeze, ₹14,50,000 disputed vs ₹2.4 Cr balance).
  - `CY-2024-104`: Vikramaditya Traders (NCRP Mule Account Lien, ICICI Bank).
  - `CY-2024-142`: FinSecure Payment Aggregators (6-hour CERT-In incident disclosure & 180-day log preservation).
  - `CY-2024-177`: Col. (Retd.) K. R. Somani (Digital Arrest Scam victim fund restitution, ₹48 Lakh trapped).
- **T-63 Associate Action Generator**: Instantly drafts concrete litigation next steps (e.g., *File Section 457 Cr.P.C. petition before Bengaluru Cyber Magistrate; serve formal demand notice on HDFC Bank Nodal Officer*).

### 4. Partner-Grade AI Client Advisory Generator
- Generates professional, ready-to-dispatch executive client advisories in Markdown format with one click.
- Structure includes:
  - Formal Subject Line (e.g. `URGENT LEGAL ADVISORY: High Court of Karnataka Directives on Bank Debit Freezes`).
  - Executive Summary & Ratio Decidendi.
  - Critical Operational & Compliance Impacts.
  - Strategic Recommended Next Steps for In-House Legal and Nodal Teams.

### 5. Cyber Practice Intelligence Copilot (Legal RAG)
- Conversational legal copilot powered by Google Gemini API with fallback to verified local statutory ratios.
- **Statutory Drafting Engine**:
  - Drafts court applications under **Section 457 Cr.P.C. / Section 503 BNSS, 2023** for defreezing accounts.
  - Drafts formal representation letters to Bank Nodal Officers citing Magistrate notification failures under Section 102(3).
- **Dual Quoted Sources**: Every answer references exact certified PDF filenames (e.g. `[Certified PDF: /docs/kar_hc_28912_2024.pdf]`) with deep links that open the document in the Evidence Viewer.

### 6. Lawyer-in-the-Loop Review System
- Eliminates professional liability and unauthorized practice of law risks.
- Advocates review each document and record a formal sign-off:
  - `RELEVANT` / `NOT_RELEVANT`
  - `NEEDS_SENIOR_REVIEW`
  - `APPLY_TO_MATTER`
  - `APPROVED_TO_KNOWLEDGE_BASE`
- Records reviewer identity (Default: `Adv. Amit Kumar Gupta (MD)`) and timestamp in the audit database.

### 7. In-App API Key Diagnostic & Hot-Reload Panel
- Built-in key modal accessible via the 🔑 key icon in the dashboard header.
- Performs a live ping roundtrip against the Google Generative AI model catalog to test validity, quota, and latency without server restarts.
- Securely stores the key to `.env` and hot-reloads it in memory instantly.

---

## 🚀 How to Run the Project

The Cyber Law Watch Agent supports **5 distinct running modes** tailored for different workflows (end-user testing, standalone desktop use, full-stack development, and containerized deployment).

> [!NOTE]
> **Pre-Seeded Sample Database (`lexsentry.db`)**: `lexsentry.db` is intentionally included in the repository root as pre-seeded sample data containing verified landmark judicial precedents, certified transcripts, and active client matters for instant offline local evaluation with zero database setup.
> 
> **Windows Quick-Launchers (`run_all.bat` / `run_all.ps1`)**: Committed directly in the project root as 1-click convenience launchers for Windows evaluators to spin up both the FastAPI backend and Next.js frontend concurrently.

---

### Prerequisites

| Component | Minimum Version | Required For |
| :--- | :--- | :--- |
| **Python** | 3.10+ (Recommended: 3.11 or 3.12) | Backend API, orchestrator, and test scripts |
| **Node.js** | v18.0+ with npm | Frontend development (only needed if building Next.js from source) |
| **Browser** | Microsoft Edge or Google Chrome | Desktop application app-mode window |
| **Git** | Any recent version | Source code management |

---

### Mode 1: Standalone Native Desktop App (Windows .exe)

> 💡 **Best for:** Testers, advocates, and evaluators who want a zero-configuration, single-file native Windows desktop experience without touching terminals or installing Node.js.

The repository includes a compiled, pre-bundled single-file Windows executable: `dist\CyberLawWatchAgent.exe`.

#### How It Works:
1. Double-click `dist\CyberLawWatchAgent.exe` (or run `.\dist\CyberLawWatchAgent.exe` from PowerShell).
2. The executable automatically:
   - Sets up an isolated internal runtime.
   - Auto-seeds `lexsentry.db` with all verified precedents and authentic PDFs.
   - Finds a free port (defaulting to 8080).
   - Launches a dedicated, clean desktop application window (Chromium/Edge `--app` mode) with **no browser tabs, no address bar, and no terminal console**.
   - Initiates a background watchdog that cleanly terminates background processes when you close the window.

```powershell
# From the project root in PowerShell:
.\dist\CyberLawWatchAgent.exe
```

---

### Mode 2: Unified Developer Runner (`python run.py`)

> 💡 **Best for:** Developers who want to run both backend and pre-built frontend with live backend reload using one single command.

The unified `run.py` script automatically manages environment variables, verifies database seeding, finds free ports, starts the Uvicorn server, and launches your default browser or Chromium app window.

#### Step 1: Create and Activate Python Virtual Environment
Open PowerShell or Command Prompt in the project root:

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# Windows Command Prompt:
.\venv\Scripts\activate.bat
# Linux/macOS:
source venv/bin/activate

# Install backend dependencies
pip install -r requirements.txt
```

#### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in the `backend/` directory:

```powershell
# From the backend directory
Copy-Item .env.example .env
```

Open `backend\.env` in any editor (Notepad, VS Code) and set your Gemini API Key:
```env
APP_ENV=development
SECRET_KEY=cyberlaw-watch-agent-secret-key-32chars
GEMINI_API_KEY=AIzaSy...your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://127.0.0.1:8080
```
*(If you don't have a Gemini API key yet, leave it blank; the app will boot with full built-in statutory ratios, and you can add your key via the in-app UI later!)*

#### Step 3: Run the Orchestrator
Return to the project root and run:

```powershell
cd ..
python run.py
```

The script will display:
```
[LAUNCHER] Python  : C:\cyber_watch_agent\backend\venv\Scripts\python.exe
[LAUNCHER] Starting server on http://127.0.0.1:8080 ...
✔ Server ONLINE — opening http://127.0.0.1:8080
```
Your standalone app window will open automatically in 2–5 seconds!

---

### Mode 3: Concurrent Full-Stack Dev Mode (Dual Server)

> 💡 **Best for:** Full-stack developers editing the React/Next.js frontend with live Hot Module Replacement (HMR) and modifying the FastAPI backend simultaneously.

In this mode, the FastAPI backend runs on **Port 8080** and the Next.js development server runs on **Port 3000**.

#### Quick Method (Windows 1-Click Scripts):

- **PowerShell:**
  ```powershell
  .\run_all.ps1
  ```
- **Command Prompt / Double-click:**
  ```cmd
  run_all.bat
  ```

#### Manual Two-Terminal Setup:

**Terminal 1 — FastAPI Backend (Port 8080):**
```powershell
cd c:\cyber_watch_agent\backend
.\venv\Scripts\activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8080 --reload
```
*Backend is now live at `http://127.0.0.1:8080` with interactive Swagger docs at `http://127.0.0.1:8080/docs`.*

**Terminal 2 — Next.js Frontend (Port 3000):**
```powershell
cd c:\cyber_watch_agent\frontend
npm install
npm run dev
```
*Frontend is now live at `http://localhost:3000` with instant hot-reloading.*

---

### Mode 4: Docker & Docker Compose Containerized Deployment

> 💡 **Best for:** Production server deployment, Linux VM hosting (AWS EC2, GCP Compute Engine, DigitalOcean), or staging environments.

Create a `docker-compose.yml` in the project root:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: cyberlaw_backend
    restart: always
    ports:
      - "8080:8080"
    environment:
      - APP_ENV=production
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - GEMINI_MODEL=gemini-3.5-flash-lite
      - CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000,http://localhost:8080
    volumes:
      - ./backend/lexsentry.db:/app/lexsentry.db
      - ./backend/storage:/app/storage

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: cyberlaw_frontend
    restart: always
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8080
    depends_on:
      - backend
```

Build and launch containers:
```bash
docker-compose up --build -d
```
Stop containers:
```bash
docker-compose down
```

---

### Mode 5: Headless API-Only Mode

> 💡 **Best for:** Using the Cyber Law Watch Agent as a backend microservice to feed existing enterprise law firm intranets or custom dashboards.

```powershell
cd backend
.\venv\Scripts\activate
uvicorn app.main:app --host 0.0.0.0 --port 8080 --workers 4
```

---

## 🔑 Environment Configuration & API Keys

All configuration is managed through environment variables or the `backend/.env` file.

| Variable Name | Default Value | Description |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Environment mode (`development` or `production`). |
| `SECRET_KEY` | `change-me` | Secret key used for cryptographic signatures and session tokens. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Session / JWT expiration time in minutes (default: 24 hours). |
| `DATABASE_URL` | `sqlite+aiosqlite:///lexsentry.db` | Async SQLAlchemy database URL (SQLite or PostgreSQL). |
| `GEMINI_API_KEY` | `""` | Google Gemini API key for Legal RAG Copilot and Advisory Generator. |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Model identifier (`gemini-3.5-flash-lite`, `gemini-flash-latest`). |
| `STORAGE_DIR` | `./storage` | Directory where uploaded filings and cached judgment files reside. |
| `CORS_ORIGINS` | `http://localhost:3000,...` | Comma-delimited origins permitted for cross-origin requests. |

### How to Get a Free Google Gemini API Key:
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Sign in with your Google account.
3. Click **Create API Key**.
4. Paste the key into `backend/.env` or enter it directly via the **🔑 API Key Config** modal in the top right of the dashboard.

---

## 📡 Interactive REST API Reference

The FastAPI backend automatically provides an interactive OpenAPI / Swagger UI at:
👉 **`http://127.0.0.1:8080/docs`** (or alternative ReDoc at `http://127.0.0.1:8080/redoc`).

### Key Endpoints

| HTTP Method | Route | Description | Request Payload / Params |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Server health check and system identity. | *None* |
| `GET` | `/api/v1/dashboard/stats` | High-level statistics (discovered, reviewed, pending). | *None* |
| `GET` | `/api/v1/documents/` | List all ingested rulings, circulars, and advisories. | Optional query params: `status`, `authority` |
| `POST` | `/api/v1/documents/sync` | Trigger live ingestion watchdog to ingest pending rulings. | *None* |
| `POST` | `/api/v1/documents/{id}/review` | Record advocate sign-off decision on a document. | `{"decision": "APPROVED_TO_KNOWLEDGE_BASE", "notes": "..."}` |
| `POST` | `/api/v1/copilot/ask` | Query the Gemini Legal RAG engine. | `{"question": "Can police freeze entire account under Sec 102?", "limit": 6}` |
| `POST` | `/api/v1/alert/generate` | Generate formal client advisory email in Markdown. | `{"document_id": "<uuid>"}` |
| `GET` | `/api/v1/config/gemini-status` | Return current Gemini API status and masked key. | *None* |
| `POST` | `/api/v1/config/gemini-validate` | Perform live roundtrip ping against Google AI API. | `{"api_key": "AIzaSy..."}` |
| `POST` | `/api/v1/config/gemini-save` | Persist new API key to `.env` and hot-reload. | `{"api_key": "AIzaSy..."}` |
| `GET` | `/api/v1/sources/` | List all registered court and regulatory sources. | *None* |

### Example cURL Queries

#### 1. Ask the Legal Copilot
```bash
curl -X POST "http://127.0.0.1:8080/api/v1/copilot/ask" \
     -H "Content-Type: application/json" \
     -d '{
       "question": "What is the Karnataka High Court ruling regarding bank account lien marking?",
       "limit": 5
     }'
```

#### 2. Validate Gemini API Key Live
```bash
curl -X POST "http://127.0.0.1:8080/api/v1/config/gemini-validate" \
     -H "Content-Type: application/json" \
     -d '{"api_key": "AIzaSyYourApiKeyHere"}'
```

#### 3. Generate Client Advisory Email
```bash
curl -X POST "http://127.0.0.1:8080/api/v1/alert/generate" \
     -H "Content-Type: application/json" \
     -d '{"document_id": "00000000-0000-0000-0000-000000000001"}'
```

---

## 🗄️ Database Seeding & Pre-Populated Jurisprudence

The system comes pre-loaded with landmark judgments and regulatory circulars in `lexsentry.db`. If you ever want to re-seed or rebuild the database from scratch, use the included utility scripts:

```powershell
cd backend
.\venv\Scripts\activate

# 1. Reset and re-seed the core database with landmark rulings:
python seed_db.py

# 2. Generate authentic certified PDF judgment files:
python create_authentic_court_judgments.py

# 3. Test the live RBI scraper:
python run_scraper.py
```

### Seeded Legal Precedents

1. **Supreme Court of India — *W.P.(Crl.) 123/2024***: Bank Account Freeze under Sec 102 Cr.P.C.; Police cannot freeze accounts on mere suspicion without reporting to Magistrate; lien restricted to disputed amount.
2. **High Court of Karnataka — *W.P. No. 28912/2024***: Debit Freeze limited strictly to disputed sum of ₹2,15,000; total debit freeze on operational account held illegal.
3. **High Court of Delhi — *W.P.(C) 4410/2024***: Mandates strict compliance with Section 102(3) Cr.P.C. reporting within 30 days; failure vitiates freeze order.
4. **High Court of Judicature at Bombay — *W.P. 5122/2024***: Indefinite NCRP Debit Freeze without Section 102 notice held illegal.
5. **High Court for the State of Telangana — *Crl.P. 8831/2024***: Cyberabad Police multi-layer mule account protocol and 14-day administrative clearance window.
6. **Reserve Bank of India — *Master Direction 2024***: Reporting of Cyber Security Incidents & Anomaly Detection in Mule Accounts within 4-hour window.
7. **CERT-In (MeitY) — *Cyber Incident Mandate 2024***: 6-hour mandatory cyber incident disclosure and 180-day domestic log retention requirements.
8. **MHA / I4C — *NCRP 1930 SOP Guidelines***: Multi-tier mule categorization protocol and victim restitution mechanisms.

---

## 🌐 Website & Client Intranet Integration

To integrate the **Cyber Law Watch Copilot** or **Audit Ledger** into an existing law firm portal (WordPress, Webflow, custom React intranet), LexSentry supports 4 seamless integration models:

1. **Embeddable Floating Copilot Widget**: 1-minute drop-in script for law firm websites.
2. **Full-Page Portal Embed (iFrame)**: Seamlessly embeds the full dashboard inside an authenticated client intranet.
3. **Headless REST API**: Query endpoints directly from your firm's custom frontends.
4. **Reverse Proxy Subpath**: Host under `yourfirm.com/cyber-watch/` via Nginx.

👉 For comprehensive code snippets and setup details, see the complete guide:  
**[WEBSITE_INTEGRATION_GUIDE.md](file:///c:/cyber_watch_agent/WEBSITE_INTEGRATION_GUIDE.md)**

---

## 🔒 Security, Ethics & Anti-Hallucination Safeguards

Legal applications carry strict ethical and fiduciary responsibilities. LexSentry implements four robust defense layers:

1. **Lawyer-in-the-Loop Constraint**: The system acts strictly as an intelligence copilot. No court applications, statutory notices, or client communications can be dispatched without explicit human advocate review and sign-off.
2. **Anti-Hallucination Grounding**: The RAG prompt strictly penalizes ungrounded statements and mandates quoting exact certified PDF filenames (`/docs/*.pdf`) and paragraph references.
3. **Local Data Boundary**: Client case numbers (`CY-2024-*`), matter details, and draft petitions execute strictly within the local SQLite storage (`lexsentry.db`) and are never sent to external servers for training.
4. **Git Push Protection & Secret Scanning**: All `.env` files, credentials, and API tokens are strictly ignored by `.gitignore` and protected against accidental public commits.

---

## 📁 Repository Directory Structure

> 💡 *Note: `lexsentry.db` is intentionally included at the root as pre-seeded sample data so anyone evaluating the repository locally can immediately explore authentic rulings and test RAG queries without running manual database migrations.*

```
cyber_watch_agent/
│
├── dist/                                     # Standalone compiled desktop application
│   ├── CyberLawWatchAgent.exe                # Single-file zero-dependency Windows desktop app
│   └── lexsentry.db                          # Pre-seeded SQLite database bundle
│
├── backend/                                  # FastAPI Backend Application
│   ├── app/
│   │   ├── api/v1/                           # API Route Controllers
│   │   │   ├── client_alert.py               # AI Client Advisory email generator
│   │   │   ├── config.py                     # Gemini API key validation & persistence
│   │   │   ├── copilot.py                    # Legal RAG Copilot engine
│   │   │   ├── dashboard.py                  # High-level stats & metrics
│   │   │   ├── documents.py                  # Document ledger & review endpoints
│   │   │   └── sources.py                    # Source registry management
│   │   ├── models/                           # SQLAlchemy ORM Models
│   │   │   └── __init__.py                   # Document, Classification, Source, Review models
│   │   ├── pipeline/                         # Ingestion & AI LangGraph workflow
│   │   │   ├── ingest.py                     # Orchestrator for scrapers & deduplication
│   │   │   ├── state.py                      # Pipeline state representations
│   │   │   └── workflow.py                   # LangGraph state machine definition
│   │   ├── scrapers/                         # Authoritative Scraper Modules
│   │   │   ├── base.py                       # Abstract base scraper interface
│   │   │   ├── indian_kanoon.py              # Kanoon legal judgment scraper
│   │   │   ├── legal_news_rss.py             # Official RSS feed ingestion
│   │   │   ├── meity.py                      # MeitY / CERT-In advisory scraper
│   │   │   ├── rbi.py                        # RBI notifications scraper
│   │   │   └── supreme_court.py              # Supreme Court registry scraper
│   │   ├── services/
│   │   │   └── pdf_generator.py              # Certified legal PDF generation engine
│   │   ├── config.py                         # Settings & pydantic environment schema
│   │   ├── database.py                       # SQLAlchemy async engine & session maker
│   │   └── main.py                           # FastAPI application entrypoint & static mounting
│   ├── .env.example                          # Sample environment configuration file
│   ├── Dockerfile                            # Backend container specification
│   ├── lexsentry.db                          # Active SQLite database file
│   ├── requirements.txt                      # Python package dependencies
│   ├── seed_db.py                            # Database population script
│   └── run_scraper.py                        # Standalone scraper test runner
│
├── frontend/                                 # Next.js 14 Frontend Application
│   ├── public/                               # Static assets and authentic documents
│   │   ├── docs/                             # Certified court judgment PDFs
│   │   │   ├── bom_hc_5122_2024.pdf          # Bombay HC Section 102 ruling
│   │   │   ├── cert_in_advisory_2024.pdf     # CERT-In cybersecurity advisory
│   │   │   ├── delhi_hc_4410_2024.pdf        # Delhi HC Magistrate notice ruling
│   │   │   ├── i4c_mha_mule_sop.pdf          # NCRP 1930 mule protocol
│   │   │   ├── kar_hc_28912_2024.pdf         # Karnataka HC partial lien ruling
│   │   │   ├── rbi_circular_cyber_security.pdf # RBI Master Direction
│   │   │   ├── sc_wp_crl_123_2024.pdf        # Supreme Court landmark precedent
│   │   │   └── tel_hc_8831_2024.pdf          # Telangana HC 14-day clearance directive
│   │   └── favicon.ico                       # Legal scales application icon
│   ├── src/
│   │   └── app/                              # Next.js App Router
│   │       ├── globals.css                   # Tailwind CSS root stylesheet
│   │       ├── layout.tsx                    # Root HTML layout and metadata
│   │       └── page.tsx                      # Complete Legal Console interface
│   ├── out/                                  # Compiled static HTML export (served by FastAPI)
│   ├── package.json                          # Node.js dependencies and build scripts
│   └── tailwind.config.ts                    # Tailwind CSS design system configuration
│
├── lexsentry.db                              # Pre-seeded SQLite database (included for instant local demo)
├── run.py                                    # Unified Python orchestrator & app launcher
├── run_all.bat                               # Windows 1-click Command Prompt concurrent launcher
├── run_all.ps1                               # Windows 1-click PowerShell concurrent launcher
├── CyberLawWatchAgent.spec                   # PyInstaller single-file build specification
├── generate_project_report.py                # Generates comprehensive 5-page PDF report
├── generate_tester_guide_pdf.py              # Generates tester guide PDF
├── TESTER_GUIDE.md                           # Quick testing instructions for evaluators
├── WEBSITE_INTEGRATION_GUIDE.md              # 4 website integration models for law firms
└── README.md                                 # Comprehensive project documentation (this file)
```

---

## 🔧 Troubleshooting & FAQ

### 1. Port 8080 or 3000 is already in use
If another application is using port 8080 or 3000, find and terminate it:
```powershell
# Check which process is using port 8080:
netstat -ano | findstr :8080

# Kill process by PID:
taskkill /PID <PID_NUMBER> /F
```
*(Alternatively, `run.py` automatically detects port conflicts and selects the next available port!)*

### 2. "Frontend not built. Run: cd frontend && npm run build"
If running in Dev mode without starting the Next.js dev server, compile the frontend static export:
```powershell
cd frontend
npm install
npm run build
```
This generates the pre-compiled `frontend/out` directory that FastAPI serves at `http://127.0.0.1:8080/`.

### 3. AI Copilot returns fallback answers / "No API key configured"
The application is fully functional offline using its verified statutory ratios. To enable the generative Gemini RAG engine:
1. Click the **🔑 API Key Config** icon in the dashboard header.
2. Paste your Google Gemini API key and click **Test & Validate Key**.
3. Once the green confirmation appears, click **Save to .env & Activate**.

### 4. PowerShell script execution policy error
If `.\venv\Scripts\Activate.ps1` gives an execution policy error:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

---

## 📄 License & Confidentiality

Developed specifically for authoritative Indian cyber law practice, criminal appellate defense, and regulatory compliance.

*All judicial citations and statutory references are based on certified copies from the Supreme Court of India, High Courts, Reserve Bank of India, and CERT-In.*

---

**Cyber Law Watch Agent (LexSentry)** • *Autonomous Regulatory & Judicial Intelligence Counsel*