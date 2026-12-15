#!/usr/bin/env python3
"""Shared local HTTP server + headless Chrome runner for ?wtcheck= modes.

Requires only Python 3 standard library + Google Chrome on macOS/Linux.
"""
import http.server
import json
import os
import re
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
]


def find_chrome() -> str:
    for c in CHROME_CANDIDATES:
        if c and (os.path.isfile(c) or (os.sep not in c and subprocess.run(["which", c], capture_output=True).returncode == 0)):
            return c
    raise RuntimeError("Google Chrome not found. Set WT_CHROME=/path/to/chrome.")


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def _make_handler(directory: str):
    class Handler(_QuietHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=directory, **kwargs)

        def do_GET(self):
            req_path = self.path.split("?", 1)[0].split("#", 1)[0].lstrip("/")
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


def run_wtcheck(repo_root: str, html_file: str, query: str, budget_ms: int = 8000, timeout_s: int = 45) -> dict:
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
        with tempfile.TemporaryDirectory(prefix="wt-chrome-") as ud:
            cmd = [
                chrome,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                f"--user-data-dir={ud}",
                f"--virtual-time-budget={budget_ms}",
                "--window-size=1280,900",
                "--dump-dom",
                url,
            ]
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout_s)
        m = re.search(r'<script[^>]*id=["\']wt-check-output["\'][^>]*>(.*?)</script>', res.stdout, re.S)
        if not m:
            raise RuntimeError(
                f"No #wt-check-output found for {url} (rc={res.returncode}, dom_len={len(res.stdout)}). "
                f"stderr={res.stderr[:400]}"
            )
        return json.loads(m.group(1))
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
