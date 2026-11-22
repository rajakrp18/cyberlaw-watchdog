#!/usr/bin/env python3
"""
=============================================================================
  Cyber Law Watch Agent - Standalone Native Desktop App Launcher
=============================================================================
This launcher runs in two modes:

  1. STANDALONE APP MODE: CyberLawWatchAgent.exe
     - 100% GUI windowed mode (NO terminal / cmd window).
     - Launches directly into a dedicated, standalone desktop application window
       (no URL/localhost address bar, no tabs, no bookmark bar).
     - Uses isolated browser application runtime (Edge/Chromium --app mode).
     - Auto-seeds database and bundles all legal intelligence & ReportLab engine.
     - When the window is closed, cleanly shuts down and terminates.

  2. DEV MODE: python run.py
     - Runs uvicorn with live reload directly from the source tree.
=============================================================================
"""

import sys
import os
import time
import shutil
import threading
import subprocess
import webbrowser
import multiprocessing
from pathlib import Path

# Required for PyInstaller Windows multiprocessing
multiprocessing.freeze_support()

# ─────────────────────────────────────────────────────────────────────────────
# 1. SAFE STREAMS FOR WINDOWED / NO-CONSOLE MODE
# ─────────────────────────────────────────────────────────────────────────────
class SafeStream:
    """Safe file-backed stream to prevent crashes when sys.stdout is None in windowed mode."""
    def __init__(self, log_path=None):
        self._file = None
        if log_path:
            try:
                os.makedirs(os.path.dirname(log_path), exist_ok=True)
                self._file = open(log_path, "a", encoding="utf-8", buffering=1)
            except Exception:
                self._file = None

    def write(self, text):
        if self._file:
            try:
                self._file.write(text)
                self._file.flush()
            except Exception:
                pass

    def flush(self):
        if self._file:
            try:
                self._file.flush()
            except Exception:
                pass

    def isatty(self):
        return False


APP_DATA_DIR = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "CyberLawWatchAgent"
APP_DATA_DIR.mkdir(parents=True, exist_ok=True)
LOG_FILE = APP_DATA_DIR / "launcher.log"

# Always ensure sys.stdout and sys.stderr are valid stream objects (never None)
if sys.stdout is None or sys.stderr is None:
    safe = SafeStream(str(LOG_FILE))
    if sys.stdout is None:
        sys.stdout = safe
    if sys.stderr is None:
        sys.stderr = safe

# ─────────────────────────────────────────────────────────────────────────────
# 2. PATH RESOLUTION
# ─────────────────────────────────────────────────────────────────────────────
if getattr(sys, 'frozen', False):
    IS_FROZEN = True
    APP_DIR = Path(sys.executable).resolve().parent
    BUNDLE_DIR = Path(sys._MEIPASS)
else:
    IS_FROZEN = False
    APP_DIR = Path(__file__).resolve().parent
    BUNDLE_DIR = APP_DIR

BACKEND_DIR = APP_DIR / "backend"
FRONTEND_OUT = (BUNDLE_DIR / "frontend" / "out") if IS_FROZEN else (APP_DIR / "frontend" / "out")

if not IS_FROZEN and str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

HOST = "127.0.0.1"


def get_free_port(preferred=8080):
    """Find a free port, preferring 8080 if available."""
    import socket
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        try:
            s.bind((HOST, preferred))
            return preferred
        except OSError:
            pass
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind((HOST, 0))
        return s.getsockname()[1]


PORT = get_free_port(8080)
URL = f"http://{HOST}:{PORT}"


# ─────────────────────────────────────────────────────────────────────────────
# 3. DATABASE SEEDING
# ─────────────────────────────────────────────────────────────────────────────
def ensure_seed_database():
    """Ensure lexsentry.db exists and is seeded with legal precedents."""
    target_db = APP_DIR / "lexsentry.db"

    # Test if target directory is writable; if not (e.g. Program Files), use localappdata
    try:
        test_file = APP_DIR / ".write_test"
        test_file.write_text("ok")
        test_file.unlink(missing_ok=True)
    except Exception:
        target_db = APP_DATA_DIR / "lexsentry.db"

    if not target_db.exists() or target_db.stat().st_size == 0:
        # Check bundled DB in sys._MEIPASS
        bundled_db = BUNDLE_DIR / "lexsentry.db"
        if bundled_db.exists():
            try:
                shutil.copy2(bundled_db, target_db)
                print(f"[LAUNCHER] Seeded database from bundle to: {target_db}")
            except Exception as e:
                print(f"[LAUNCHER] Note: Could not copy seed DB: {e}")
        elif (BACKEND_DIR / "lexsentry.db").exists():
            try:
                shutil.copy2(BACKEND_DIR / "lexsentry.db", target_db)
                print(f"[LAUNCHER] Seeded database from backend to: {target_db}")
            except Exception:
                pass
        elif (APP_DIR / "lexsentry.db").exists() and target_db != (APP_DIR / "lexsentry.db"):
            try:
                shutil.copy2(APP_DIR / "lexsentry.db", target_db)
            except Exception:
                pass

    os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{target_db.as_posix()}"
    return target_db


# ─────────────────────────────────────────────────────────────────────────────
# 4. APP-MODE BROWSER DETECTION
# ─────────────────────────────────────────────────────────────────────────────
def find_app_browser():
    """Locate Microsoft Edge, Google Chrome, or Brave executable on Windows."""
    candidates = [
        os.path.expandvars(r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"),
        os.path.expandvars(r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"),
        os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe"),
        os.path.expandvars(r"%ProgramFiles%\Google\Chrome\Application\chrome.exe"),
        os.path.expandvars(r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"),
        os.path.expandvars(r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"),
    ]
    for c in candidates:
        if os.path.isfile(c):
            return c

    # Registry lookup for Windows
    try:
        import winreg
        for exe_name in ["msedge.exe", "chrome.exe", "brave.exe"]:
            for root in [winreg.HKEY_LOCAL_MACHINE, winreg.HKEY_CURRENT_USER]:
                try:
                    with winreg.OpenKey(root, rf"Software\Microsoft\Windows\CurrentVersion\App Paths\{exe_name}") as key:
                        path, _ = winreg.QueryValueEx(key, "")
                        if os.path.isfile(path):
                            return path
                except Exception:
                    pass
    except Exception:
        pass

    return None


def launch_desktop_app(target_url):
    """
    Launches the application as a standalone desktop window:
    - Dedicated window with NO URL address bar
    - NO browser tabs
    - Clean desktop experience with own window identity
    """
    browser_exe = find_app_browser()
    profile_dir = APP_DATA_DIR / "AppProfile"
    profile_dir.mkdir(parents=True, exist_ok=True)

    # Purge stale Favicons cache so Chromium window icon reloads with new emblem
    for fav_name in ["Favicons", "Favicons-journal"]:
        try:
            fav_path = profile_dir / "Default" / fav_name
            if fav_path.exists():
                fav_path.unlink(missing_ok=True)
        except Exception:
            pass

    if browser_exe:
        cmd = [
            browser_exe,
            f"--app={target_url}",
            f"--user-data-dir={profile_dir}",
            "--start-maximized",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-extensions",
            "--disable-features=TranslateUI",
        ]
        try:
            creationflags = 0
            if sys.platform == "win32":
                creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)

            proc = subprocess.Popen(cmd, creationflags=creationflags)
            return proc
        except Exception as e:
            print(f"[LAUNCHER] Error launching app window: {e}")

    # Fallback if no chromium browser is found
    webbrowser.open(target_url)
    return None


# ─────────────────────────────────────────────────────────────────────────────
# 5. SERVER RUNNER & MONITOR
# ─────────────────────────────────────────────────────────────────────────────
_server = None


def wait_and_open_app(max_wait=30):
    """Wait for server to become responsive, then launch the standalone desktop app window."""
    import urllib.request
    start = time.time()
    time.sleep(0.5)
    while time.time() - start < max_wait:
        try:
            req = urllib.request.Request(
                f"{URL}/health",
                headers={"User-Agent": "CyberWatchLauncher"}
            )
            with urllib.request.urlopen(req, timeout=1.5) as resp:
                if resp.status == 200:
                    launch_desktop_app(URL)
                    return
        except Exception:
            pass
        time.sleep(0.5)

    # Fallback if server took longer to initialize
    launch_desktop_app(URL)


def server_watchdog(initial_grace=120, inactivity_timeout=35):
    """
    Background watchdog:
    If the frontend window is closed and no heartbeats are received for 35s,
    cleanly terminates the background process so no orphan tasks stay running.
    """
    # Wait for initial startup and user loading
    time.sleep(initial_grace)
    import urllib.request
    import json
    while True:
        time.sleep(6)
        try:
            req = urllib.request.Request(
                f"{URL}/api/v1/heartbeat",
                headers={"User-Agent": "Watchdog"}
            )
            with urllib.request.urlopen(req, timeout=2.0) as resp:
                if resp.status == 200:
                    data = json.loads(resp.read().decode())
                    last_time = data.get("timestamp", time.time())
                    if time.time() - last_time > inactivity_timeout:
                        # Frontend window was closed!
                        global _server
                        if _server:
                            _server.should_exit = True
                        time.sleep(0.5)
                        os._exit(0)
        except Exception:
            pass


def main():
    ensure_seed_database()

    # Launch app-opener in background thread
    opener_thread = threading.Thread(target=wait_and_open_app, daemon=True)
    opener_thread.start()

    # Launch watchdog in background thread
    watchdog_thread = threading.Thread(target=server_watchdog, daemon=True)
    watchdog_thread.start()

    import uvicorn

    global _server
    if IS_FROZEN:
        from app.main import app
        config = uvicorn.Config(
            app,
            host=HOST,
            port=PORT,
            access_log=False,
            log_level="error",
        )
        _server = uvicorn.Server(config)
        _server.run()
    else:
        # Dev mode with reload
        uvicorn.run(
            "app.main:app",
            host=HOST,
            port=PORT,
            reload=True,
            app_dir=str(BACKEND_DIR),
            log_level="info",
        )


if __name__ == "__main__":
    main()
