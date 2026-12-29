"""Run against local site bytes only, without a live analytics connection."""
import base64
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import threading

root = Path(__file__).resolve().parents[1]
chrome = shutil.which("google-chrome") or shutil.which("chromium")
if not chrome:
    raise RuntimeError("Chrome is required for the browser regression test")
digest = base64.b64encode(hashlib.sha384((root/"tests/smoke.js").read_bytes()).digest()).decode()
hook = f'<script src="./tests/smoke.js" integrity="sha384-{digest}"></script>'
test_page = (root/"index.html").read_text().replace('<title>', hook + '<title>', 1).encode()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)
    def log_message(self, *args):
        pass
    def do_GET(self):
        if self.path == "/":
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(test_page)
        else:
            super().do_GET()

with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as httpd:
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    try:
        for width in (390, 1440):
            with tempfile.TemporaryDirectory() as profile:
                proc = subprocess.run([
                    chrome, "--headless", "--disable-background-networking", "--no-first-run",
                    "--disable-extensions", "--disable-sync", "--disable-default-apps",
                    f"--user-data-dir={profile}", f"--window-size={width},900",
                    "--virtual-time-budget=45000", "--dump-dom",
                    f"http://127.0.0.1:{httpd.server_port}/",
                ], capture_output=True, text=True, timeout=70)
                result = re.search(r'<output id="portfolio-test-result">([^<]*)</output>', proc.stdout)
                if proc.returncode or not result:
                    print('Browser diagnostics:', proc.stderr[-700:])
                    raise RuntimeError(f"Browser test failed to finish at {width}px")
                if result[1] != "PASS":
                    raise RuntimeError(f"{width}px: {result[1][:500]}")
                print(f"PASS {width}px: CSP, styles, artwork previews, gallery, contact and consent default")
    finally:
        httpd.shutdown()
