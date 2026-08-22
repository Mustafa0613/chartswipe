"""Serve Vite-built www/ on :8080 and proxy /v1/ to the AlgoBrute warehouse."""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WWW = ROOT / "www"
UPSTREAM = "https://market-data-api-6e3hfjmgpq-uc.a.run.app"
PORT = 8080


def load_key() -> str:
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("MDC_API_KEY="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    return os.environ.get("MDC_API_KEY", "")


KEY = load_key()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WWW), **kwargs)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Authorization, Accept, Content-Type, X-API-Key")
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.end_headers()

    def do_GET(self):
        if self.path.startswith("/v1/"):
            self.proxy()
            return
        super().do_GET()

    def proxy(self):
        url = UPSTREAM + self.path
        headers = {"Accept": "application/json"}
        if KEY:
            headers["X-API-Key"] = KEY
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=45) as res:
                body = res.read()
                self.send_response(res.status)
                self.send_header("Content-Type", res.headers.get("Content-Type", "application/json"))
                self.send_header("Cache-Control", "no-store")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(body)
        except urllib.error.HTTPError as e:
            payload = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(payload or json.dumps({"s": "error", "errmsg": str(e)}).encode())
        except Exception as e:
            msg = json.dumps({"s": "error", "errmsg": str(e)}).encode()
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(msg)

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))


if __name__ == "__main__":
    if not WWW.exists():
        raise SystemExit("www/ missing — run npm run build first")
    if not KEY:
        print("warning: MDC_API_KEY not set (.env or env)")
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print("TAPE preview http://127.0.0.1:%s  (warehouse proxy /v1/)" % PORT)
    httpd.serve_forever()
