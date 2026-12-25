#!/usr/bin/env python3
"""Shared local HTTP server + headless Chrome runner for ?wtcheck= modes.

Requires only Python 3 standard library + Google Chrome on macOS/Linux.
"""
import glob
import http.server
import json
import os
import re
import signal
import socketserver
import subprocess
import sys
import tempfile
import threading

CHROME_CANDIDATES = [
    os.environ.get("WT_CHROME", ""),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "google-chrome",
    "chromium",
    "chromium-browser",
]


def find_chrome() -> str:
    pw_candidates = sorted(
        glob.glob(os.path.expanduser("~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome"))
        + glob.glob(
            os.path.expanduser(
                "~/Library/Caches/ms-playwright/chromium-*/chrome-mac*/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
            )
        ),
        reverse=True,
    )
    for c in CHROME_CANDIDATES + pw_candidates:
        if c and (os.path.isfile(c) or (os.sep not in c and subprocess.run(["which", c], capture_output=True).returncode == 0)):
            return c
    raise RuntimeError("Google Chrome not found. Set WT_CHROME=/path/to/chrome.")


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def _find_local_katex(repo_root: str) -> str:
    candidates = [
        os.environ.get("WT_KATEX_DIR", ""),
        os.path.join(repo_root, "vendor", "katex"),
        os.path.expanduser("~/.cache/wt-katex"),
    ]
    for c in candidates:
        if c and os.path.isfile(os.path.join(c, "katex.min.js")):
            return os.path.abspath(c)
    return ""


def _make_handler(directory: str):
    katex_dir = _find_local_katex(directory)

    class Handler(_QuietHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=directory, **kwargs)

        def do_GET(self):
            req_path = self.path.split("?", 1)[0].split("#", 1)[0].lstrip("/")
            if katex_dir and req_path.startswith("_wt_katex/"):
                rel = req_path[len("_wt_katex/"):]
                fp = os.path.abspath(os.path.join(katex_dir, rel))
                if fp.startswith(katex_dir) and os.path.isfile(fp):
                    ctype = "application/javascript; charset=utf-8" if fp.endswith(".js") else (
                        "text/css; charset=utf-8" if fp.endswith(".css") else (
                            "font/woff2" if fp.endswith(".woff2") else "application/octet-stream"
                        )
                    )
                    with open(fp, "rb") as f:
                        body = f.read()
                    self.send_response(200)
                    self.send_header("Content-Type", ctype)
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
            if katex_dir and req_path == "site-math.js":
                fp = os.path.join(directory, "site-math.js")
                if os.path.isfile(fp):
                    with open(fp, "rb") as f:
                        body = b"window.__WT_KATEX_BASE='/_wt_katex/';\n" + f.read()
                    self.send_response(200)
                    self.send_header("Content-Type", "application/javascript; charset=utf-8")
                    self.send_header("Content-Length", str(len(body)))
                    self.end_headers()
                    self.wfile.write(body)
                    return
            if req_path.endswith(".html") and "/" not in req_path:
                disk_path = os.path.join(directory, req_path)
                if not os.path.isfile(disk_path):
                    slug = req_path[:-5]
                    try:
                        from build_page import load_page_html
                        body = load_page_html(directory, slug).encode("utf-8")
                        self.send_response(200)
                        self.send_header("Content-Type", "text/html; charset=utf-8")
                        self.send_header("Content-Length", str(len(body)))
                        self.end_headers()
                        self.wfile.write(body)
                        return
                    except Exception:
                        pass
            super().do_GET()
    return Handler


def run_wtcheck(repo_root: str, html_file: str, query: str, budget_ms: int = 8000, timeout_s: int = 45, window_size: str = "1280,900") -> dict:
    """Serve repo_root on an ephemeral localhost port (assembling modular tutorials in-memory when root HTML is absent), run Chrome --dump-dom with ?query, and parse #wt-check-output."""
    chrome = find_chrome()
    handler = _make_handler(repo_root)
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    try:
        url = f"http://127.0.0.1:{port}/{html_file.lstrip('/')}?{query}"
        with tempfile.TemporaryDirectory(prefix="wtc-", dir="/tmp") as ud:
            cmd = [
                chrome,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                f"--user-data-dir={ud}",
                f"--virtual-time-budget={budget_ms}",
                f"--window-size={window_size}",
                "--dump-dom",
                url,
            ]
            proc = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True,
                start_new_session=True,
            )
            try:
                stdout, stderr = proc.communicate(timeout=timeout_s)
            except subprocess.TimeoutExpired:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except OSError:
                    proc.kill()
                proc.communicate()
                raise
            finally:
                try:
                    os.killpg(proc.pid, signal.SIGKILL)
                except OSError:
                    pass
            res_rc = proc.returncode
        m = re.search(r'<script[^>]*id=["\']wt-check-output["\'][^>]*>(.*?)</script>', stdout, re.S)
        if not m:
            raise RuntimeError(
                f"No #wt-check-output found for {url} (rc={res_rc}, dom_len={len(stdout)}). "
                f"stderr={stderr[:400]}"
            )
        data = json.loads(m.group(1))
        if isinstance(data, dict) and isinstance(data.get("error"), str) and "katex" in data["error"].lower():
            data["untested"] = True
        return data
    finally:
        httpd.shutdown()
        httpd.server_close()


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: serve_and_check.py <slug.html> <query> [repo_root]", file=sys.stderr)
        sys.exit(2)
    html = sys.argv[1]
    q = sys.argv[2]
    root = sys.argv[3] if len(sys.argv) > 3 else os.getcwd()
    data = run_wtcheck(root, html, q)
    print(json.dumps(data, indent=2))
