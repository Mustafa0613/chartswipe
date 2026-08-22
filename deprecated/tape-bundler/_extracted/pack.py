from pathlib import Path
import json

root = Path(r"M:\Documents\chart_attack")
template = (root / "www" / "_extracted" / "template.html").read_text(encoding="utf-8")
index_path = root / "www" / "index.html"
html = index_path.read_text(encoding="utf-8")
marker = '<script type="__bundler/template">'
idx = html.find(marker)
if idx < 0:
    raise SystemExit("template marker missing")
prefix = html[: idx + len(marker)]
dumped = json.dumps(template, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
new = prefix + dumped + "</script>\n</body>\n</html>"
index_path.write_text(new, encoding="utf-8")
print("packed", index_path.stat().st_size)
print("has PULL TO SIZE", "PULL TO SIZE" in new)
print("has AUTO-ASSIGNED", "AUTO-ASSIGNED" in new)
print("has NEXT MOVE", "NEXT MOVE" in new)
print("has STAND ASIDE", "STAND ASIDE" in new)
print("has Drag up for LONG", "Drag up for LONG" in new)
