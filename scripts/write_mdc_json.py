from pathlib import Path
import json
import os

root = Path(__file__).resolve().parents[1]
key = os.environ.get("MDC_API_KEY", "")
env = root / ".env"
if env.exists():
    for line in env.read_text(encoding="utf-8").splitlines():
        if line.startswith("MDC_API_KEY="):
            key = line.split("=", 1)[1].strip().strip('"').strip("'")
out = root / "public" / "mdc.json"
if key:
    out.write_text(json.dumps({"key": key}) + "\n", encoding="utf-8")
    print("wrote", out)
else:
    if out.exists():
        out.unlink()
    print("no MDC_API_KEY; skipped mdc.json")
