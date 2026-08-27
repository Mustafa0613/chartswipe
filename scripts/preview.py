"""Serve Vite-built www/ on :8080, proxy /v1/, tape Redis lots, and email 2FA codes."""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import random
import smtplib
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from email.message import EmailMessage
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WWW = ROOT / "www"
UPSTREAM = "https://market-data-api-6e3hfjmgpq-uc.a.run.app"
PORT = 8080
sys.path.insert(0, str(Path(__file__).resolve().parent))
from tape_redis import connect  # noqa: E402

TTL = 48 * 3600


def load_env() -> dict[str, str]:
    out: dict[str, str] = {}
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            out[k.strip()] = v.strip().strip('"').strip("'")
    return out


ENV = load_env()
KEY = ENV.get("MDC_API_KEY") or os.environ.get("MDC_API_KEY", "")
OTP_SECRET = (ENV.get("OTP_SECRET") or os.environ.get("OTP_SECRET") or "tape-local-otp").encode()
REDIS_URL = ENV.get("REDIS_URL") or os.environ.get("REDIS_URL", "redis://127.0.0.1:6379/0")
OTP: dict[str, tuple[str, float]] = {}
OTP_LOCK = threading.Lock()
REDIS = None
REDIS_LOCK = threading.Lock()


def redis():
    global REDIS
    with REDIS_LOCK:
        if REDIS is not None:
            return REDIS
        try:
            REDIS = connect(REDIS_URL)
            return REDIS
        except Exception:
            REDIS = None
            return None


def reset_redis() -> None:
    global REDIS
    with REDIS_LOCK:
        REDIS = None


def cors(handler: SimpleHTTPRequestHandler) -> None:
    handler.send_header("Access-Control-Allow-Origin", "*")
    handler.send_header("Access-Control-Allow-Headers", "Authorization, Accept, Content-Type, X-API-Key, X-Tape-Player")
    handler.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")


def json_body(handler: SimpleHTTPRequestHandler) -> dict:
    n = int(handler.headers.get("Content-Length") or 0)
    raw = handler.rfile.read(n) if n else b"{}"
    try:
        data = json.loads(raw.decode() or "{}")
    except json.JSONDecodeError:
        data = {}
    return data if isinstance(data, dict) else {}


def write_json(handler: SimpleHTTPRequestHandler, code: int, payload: dict) -> None:
    body = json.dumps(payload).encode()
    handler.send_response(code)
    handler.send_header("Content-Type", "application/json")
    handler.send_header("Cache-Control", "no-store")
    cors(handler)
    handler.end_headers()
    handler.wfile.write(body)


def valid_email(email: str) -> bool:
    return "@" in email and "." in email.split("@")[-1] and " " not in email


def code_hash(email: str, code: str) -> str:
    return hmac.new(OTP_SECRET, f"{email}:{code}".encode(), hashlib.sha256).hexdigest()


def send_code_mail(to: str, code: str) -> None:
    host = ENV.get("SMTP_HOST") or os.environ.get("SMTP_HOST") or "smtp.gmail.com"
    port = int(ENV.get("SMTP_PORT") or os.environ.get("SMTP_PORT") or "587")
    user = ENV.get("SMTP_USER") or os.environ.get("SMTP_USER") or ""
    password = ENV.get("SMTP_PASS") or os.environ.get("SMTP_PASS") or ""
    from_addr = ENV.get("SMTP_FROM") or os.environ.get("SMTP_FROM") or user
    if not user or not password:
        raise RuntimeError("SMTP_USER and SMTP_PASS are not set in .env")
    msg = EmailMessage()
    msg["Subject"] = "Your TAPE verification code"
    msg["From"] = from_addr
    msg["To"] = to
    msg.set_content(
        "Your TAPE verification code is %s.\n\nIt expires in 10 minutes.\nIf you did not request this, ignore this email.\n"
        % code
    )
    with smtplib.SMTP(host, port, timeout=25) as smtp:
        smtp.starttls()
        smtp.login(user, password)
        smtp.send_message(msg)


def player_id(handler: SimpleHTTPRequestHandler) -> str:
    raw = (handler.headers.get("X-Tape-Player") or "").strip()
    if raw.startswith("acct:") or raw.startswith("guest:"):
        return raw[:120]
    return "guest:anon"


def qs(handler: SimpleHTTPRequestHandler) -> dict[str, list[str]]:
    q = urllib.parse.urlparse(handler.path).query
    return urllib.parse.parse_qs(q)


def skip_ids(handler: SimpleHTTPRequestHandler) -> set[str]:
    raw = (qs(handler).get("skip") or [""])[0]
    return {x.strip() for x in raw.split(",") if x.strip()}


def current_date(r) -> str | None:
    raw = r.get("tape:current")
    if not raw:
        return None
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None
    date = str(data.get("date") or "")
    return date or None


def lot_list(r, date: str) -> list[str]:
    return list(r.lrange(f"tape:day:{date}:lots", 0, -1) or [])


def played_set(r, date: str, pid: str) -> set[str]:
    return set(r.smembers(f"tape:day:{date}:played:{pid}") or [])


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WWW), **kwargs)

    def do_OPTIONS(self):
        self.send_response(204)
        cors(self)
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path == "/tape/day":
            self.tape_day()
            return
        if path == "/tape/next":
            self.tape_next()
            return
        if self.path.startswith("/v1/"):
            self.proxy()
            return
        super().do_GET()

    def do_POST(self):
        path = self.path.split("?", 1)[0]
        if path == "/auth/send-code":
            self.send_code()
            return
        if path == "/auth/verify-code":
            self.verify_code()
            return
        if path == "/tape/played":
            self.tape_played()
            return
        self.send_error(404)

    def tape_day(self):
        r = redis()
        if r is None:
            write_json(self, 200, {"ok": False, "reason": "no_book", "date": "", "lotsTotal": 0, "lotsPlayed": 0, "lotsLeft": 0})
            return
        try:
            date = current_date(r)
            if not date:
                write_json(self, 200, {"ok": False, "reason": "no_book", "date": "", "lotsTotal": 0, "lotsPlayed": 0, "lotsLeft": 0})
                return
            lots = lot_list(r, date)
            played = played_set(r, date, player_id(self)) | skip_ids(self)
            n = len(lots)
            done = len([x for x in lots if x in played])
            write_json(
                self,
                200,
                {
                    "ok": True,
                    "reason": "ready",
                    "date": date,
                    "lotsTotal": n,
                    "lotsPlayed": done,
                    "lotsLeft": max(0, n - done),
                },
            )
        except Exception:
            reset_redis()
            write_json(self, 200, {"ok": False, "reason": "no_book", "date": "", "lotsTotal": 0, "lotsPlayed": 0, "lotsLeft": 0})

    def tape_next(self):
        r = redis()
        if r is None:
            write_json(self, 200, {"ok": False, "reason": "no_book"})
            return
        try:
            date = current_date(r)
            if not date:
                write_json(self, 200, {"ok": False, "reason": "no_book"})
                return
            lots = lot_list(r, date)
            if not lots:
                write_json(self, 200, {"ok": False, "reason": "no_book"})
                return
            played = played_set(r, date, player_id(self)) | skip_ids(self)
            nxt = next((lid for lid in lots if lid not in played), None)
            if nxt is None:
                write_json(self, 200, {"ok": False, "reason": "done", "date": date, "lotId": None, "charts": []})
                return
            raw_lot = r.get(f"tape:day:{date}:lot:{nxt}")
            lot = json.loads(raw_lot) if raw_lot else {"id": nxt, "date": date, "chartIds": []}
            charts = []
            for cid in lot.get("chartIds") or []:
                raw = r.get(f"tape:day:{date}:chart:{cid}")
                if raw:
                    charts.append(json.loads(raw))
            if len(charts) < 10:
                write_json(self, 200, {"ok": False, "reason": "no_book"})
                return
            write_json(self, 200, {"ok": True, "reason": "ready", "date": date, "lot": lot, "charts": charts})
        except Exception:
            reset_redis()
            write_json(self, 200, {"ok": False, "reason": "no_book"})

    def tape_played(self):
        data = json_body(self)
        lot_id = str(data.get("lotId") or "").strip()
        if not lot_id or len(lot_id) > 8:
            write_json(self, 400, {"ok": False, "errmsg": "lotId required"})
            return
        r = redis()
        if r is None:
            write_json(self, 200, {"ok": False, "reason": "no_book"})
            return
        try:
            date = current_date(r)
            if not date:
                write_json(self, 200, {"ok": False, "reason": "no_book"})
                return
            key = f"tape:day:{date}:played:{player_id(self)}"
            r.sadd(key, lot_id)
            r.expire(key, TTL)
            write_json(self, 200, {"ok": True, "lotId": lot_id, "date": date})
        except Exception:
            reset_redis()
            write_json(self, 200, {"ok": False, "reason": "no_book"})

    def send_code(self):
        data = json_body(self)
        email = str(data.get("email") or "").strip().lower()
        if not valid_email(email):
            write_json(self, 400, {"ok": False, "errmsg": "Enter a valid email."})
            return
        user = ENV.get("SMTP_USER") or os.environ.get("SMTP_USER") or ""
        password = ENV.get("SMTP_PASS") or os.environ.get("SMTP_PASS") or ""
        if not user or not password:
            write_json(self, 200, {"ok": True, "emailed": False})
            return
        code = f"{random.SystemRandom().randrange(10**6):06d}"
        with OTP_LOCK:
            OTP[email] = (code_hash(email, code), time.time() + 10 * 60)
        try:
            send_code_mail(email, code)
        except Exception:
            write_json(self, 502, {"ok": False, "errmsg": "Could not send a verification email. Try again."})
            return
        print("[%s] sent verification email to %s" % (self.log_date_time_string(), email))
        write_json(self, 200, {"ok": True, "emailed": True})

    def verify_code(self):
        data = json_body(self)
        email = str(data.get("email") or "").strip().lower()
        code = str(data.get("code") or "").strip()
        with OTP_LOCK:
            rec = OTP.get(email)
        if not rec or rec[1] < time.time() or rec[0] != code_hash(email, code):
            write_json(self, 400, {"ok": False, "errmsg": "Code is wrong or expired."})
            return
        with OTP_LOCK:
            OTP.pop(email, None)
        write_json(self, 200, {"ok": True})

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
                cors(self)
                self.end_headers()
                self.wfile.write(body)
        except urllib.error.HTTPError as e:
            payload = e.read()
            self.send_response(e.code)
            self.send_header("Content-Type", "application/json")
            cors(self)
            self.end_headers()
            self.wfile.write(payload or json.dumps({"s": "error", "errmsg": str(e)}).encode())
        except Exception as e:
            msg = json.dumps({"s": "error", "errmsg": str(e)}).encode()
            self.send_response(502)
            self.send_header("Content-Type", "application/json")
            cors(self)
            self.end_headers()
            self.wfile.write(msg)

    def log_message(self, fmt, *args):
        print("[%s] %s" % (self.log_date_time_string(), fmt % args))


if __name__ == "__main__":
    if not WWW.exists():
        raise SystemExit("www/ missing — run npm run build first")
    if not KEY:
        print("warning: MDC_API_KEY not set (.env or env)")
    user = ENV.get("SMTP_USER") or os.environ.get("SMTP_USER") or ""
    if not user:
        print("warning: SMTP_USER / SMTP_PASS not set — verification emails will fail")
    if redis() is None:
        print("warning: Redis not reachable — /tape/* will fall back in the app")
    httpd = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    print("TAPE preview http://127.0.0.1:%s  (warehouse /v1/, tape /tape/, auth /auth/)" % PORT)
    httpd.serve_forever()
