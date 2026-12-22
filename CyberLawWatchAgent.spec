# -*- mode: python ; coding: utf-8 -*-
#
# CyberLawWatchAgent.spec
#
# Standalone Single-File Executable Specification
# Bundles:
#   - Python runtime & standard libraries
#   - FastAPI, Uvicorn, SQLAlchemy (asyncio/sqlite), LangChain, Google GenAI
#   - Next.js compiled frontend (frontend/out)
#   - Pre-populated SQLite legal database (lexsentry.db)
#
# Users can run this single .exe on Windows with ZERO external dependencies!

from pathlib import Path

ROOT = Path(SPECPATH)
BACKEND_DIR = ROOT / 'backend'
FRONTEND_OUT = ROOT / 'frontend' / 'out'
DB_FILE = BACKEND_DIR / 'lexsentry.db'
if not DB_FILE.exists() and (ROOT / 'lexsentry.db').exists():
    DB_FILE = ROOT / 'lexsentry.db'

ICON_FILE = ROOT / 'frontend' / 'public' / 'favicon.ico'

datas = [
    (str(FRONTEND_OUT), 'frontend/out'),
]

if DB_FILE.exists():
    datas.append((str(DB_FILE), '.'))

hiddenimports = [
    'uvicorn',
    'uvicorn.logging',
    'uvicorn.loops',
    'uvicorn.loops.auto',
    'uvicorn.protocols',
    'uvicorn.protocols.http',
    'uvicorn.protocols.http.auto',
    'uvicorn.protocols.websockets',
    'uvicorn.protocols.websockets.auto',
    'uvicorn.lifespans',
    'uvicorn.lifespans.on',
    'uvicorn.lifespans.off',
    'aiosqlite',
    'sqlite3',
    'fastapi',
    'fastapi.middleware.cors',
    'fastapi.staticfiles',
    'starlette.middleware',
    'starlette.middleware.cors',
    'starlette.staticfiles',
    'starlette.responses',
    'pydantic',
    'pydantic_settings',
    'sqlalchemy',
    'sqlalchemy.ext.asyncio',
    'sqlalchemy.dialects.sqlite',
    'sqlalchemy.dialects.sqlite.aiosqlite',
    'langchain',
    'langchain_core',
    'langchain_google_genai',
    'google.genai',
    'google.auth',
    'feedparser',
    'feedparser_sgmllib',
    'bs4',
    'httpx',
    'httpcore',
    'certifi',
    'email_validator',
    'reportlab',
    'reportlab.platypus',
    'reportlab.platypus.flowables',
    'reportlab.platypus.paragraph',
    'reportlab.platypus.tables',
    'reportlab.platypus.doctemplate',
    'reportlab.pdfgen',
    'reportlab.pdfgen.canvas',
    'reportlab.lib',
    'reportlab.lib.colors',
    'reportlab.lib.pagesizes',
    'reportlab.lib.styles',
    'reportlab.rl_config',
    'app',
    'app.main',
    'app.config',
    'app.database',
    'app.models',
    'app.schemas',
    'app.services',
    'app.services.pdf_generator',
    'app.services.rag_engine',
    'app.api.v1',
    'app.api.v1.documents',
    'app.api.v1.copilot',
    'app.api.v1.config',
    'app.api.v1.client_alert',
    'app.pipeline',
    'app.pipeline.workflow',
    'app.pipeline.ingest',
    'app.scrapers',
]

a = Analysis(
    [str(ROOT / 'run.py')],
    pathex=[str(ROOT), str(BACKEND_DIR)],
    binaries=[],
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=['playwright', 'tkinter', 'matplotlib', 'PIL.ImageTk'],
    noarchive=False,
    optimize=0,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.zipfiles,
    a.datas,
    [],
    name='CyberLawWatchAgent',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,          # 100% GUI windowed mode: zero terminal / cmd windows pop up
    icon=str(ICON_FILE) if ICON_FILE.exists() else None,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
)
