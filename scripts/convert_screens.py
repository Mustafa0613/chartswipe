"""Convert Claude Design TAPE markup (sc-if / sc-for / {{ }}) into React JSX."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
html = (ROOT / "design" / "tape-template.html").read_text(encoding="utf-8")
start = html.find('<sc-if value="{{ isIntro }}"')
end = html.find("</x-dc>")
body = html[start:end]
# drop trailing chrome note outside the phone
cut = body.rfind("</div>\n  </div>")
# keep through nav sc-if; strip outer page caption after phone
nav_end = body.find("</sc-if>\n\n    </div>\n  </div>")
if nav_end > 0:
    body = body[: nav_end + len("</sc-if>")]

CAMEL_ATTR = {
    "sc-camel-on-click": "onClick",
    "sc-camel-on-change": "onChange",
    "sc-camel-on-pointer-down": "onPointerDown",
    "sc-camel-on-pointer-move": "onPointerMove",
    "sc-camel-on-pointer-up": "onPointerUp",
    "sc-camel-on-pointer-cancel": "onPointerCancel",
    "sc-camel-view-box": "viewBox",
    "sc-camel-preserve-aspect-ratio": "preserveAspectRatio",
    "sc-camel-max-length": "maxLength",
    "sc-camel-spell-check": "spellCheck",
    "sc-camel-clip-path": "clipPath",
    "sc-camel-stroke-linecap": "strokeLinecap",
    "sc-camel-stroke-linejoin": "strokeLinejoin",
    "sc-camel-fill-rule": "fillRule",
    "sc-camel-clip-rule": "clipRule",
    "sc-camel-text-anchor": "textAnchor",
    "sc-camel-dominant-baseline": "dominantBaseline",
}


def expr(token: str) -> str:
    token = token.strip()
    if token.startswith("o.") or token.startswith("c.") or token.startswith("r.") or token.startswith("p.") or token.startswith("m.") or token.startswith("b.") or token.startswith("t."):
        return token
    return "v." + token


def subst_mustache(s: str, in_attr: bool = False) -> str:
    def repl(m: re.Match) -> str:
        inner = m.group(1).strip()
        e = expr(inner)
        if in_attr:
            return "{" + e + "}"
        return "{" + e + "}"

    return re.sub(r"\{\{\s*([^}]+?)\s*\}\}", repl, s)


def css_style(val: str) -> str:
    val = val.replace("\\", "\\\\").replace("`", "\\`")
    if "{{" in val:
        # mix of static CSS and bindings — split by mustache
        parts = re.split(r"(\{\{[^}]+\}\})", val)
        chunks = []
        for p in parts:
            if p.startswith("{{"):
                inner = p[2:-2].strip()
                chunks.append("${" + expr(inner) + "}")
            else:
                chunks.append(p.replace("`", "\\`"))
        return "{st(`" + "".join(chunks) + "`)}"
    return '{st("' + val.replace('"', '\\"') + '")}'


def convert_attrs(tag: str) -> str:
    # image-slot → img
    tag = re.sub(r"^image-slot\b", "img", tag)
    out = []
    # iterate attributes
    rest = tag
    m = re.match(r"^(\S+)\s*", rest)
    if not m:
        return tag
    name = m.group(1)
    rest = rest[m.end() :]
    if name == "class":
        name = "div"  # shouldn't happen
    name = {"class": None}.get(name, name)
    # parse attrs
    attrs = []
    for am in re.finditer(
        r'([@:\w-]+)(?:="([^"]*)")?',
        rest,
    ):
        k, val = am.group(1), am.group(2)
        if val is None:
            attrs.append(k)
            continue
        if k in ("hint-placeholder-val", "hint-placeholder-count", "shape", "fit", "placeholder", "id"):
            if k == "id":
                attrs.append(f'id="{val}"')
            continue
        if k == "src" and name in ("img", "image-slot"):
            attrs.append(f'src={{art("{val}")}}')
            continue
        if k == "class":
            attrs.append(f'className="{val}"')
            continue
        rk = CAMEL_ATTR.get(k, k)
        rk = rk.replace("stroke-width", "strokeWidth").replace("stroke-linecap", "strokeLinecap")
        rk = rk.replace("stroke-linejoin", "strokeLinejoin").replace("clip-path", "clipPath")
        rk = rk.replace("fill-rule", "fillRule").replace("text-anchor", "textAnchor")
        rk = rk.replace("font-size", "fontSize").replace("font-family", "fontFamily")
        rk = rk.replace("font-weight", "fontWeight")
        if k == "style":
            attrs.append("style=" + css_style(val))
            continue
        if val.startswith("{{") and val.endswith("}}"):
            inner = val[2:-2].strip()
            attrs.append(f"{rk}={{{expr(inner)}}}")
            continue
        if "{{" in val:
            parts = re.split(r"(\{\{[^}]+\}\})", val)
            chunks = []
            for p in parts:
                if p.startswith("{{"):
                    chunks.append("${" + expr(p[2:-2].strip()) + "}")
                else:
                    chunks.append(p.replace("`", "\\`"))
            attrs.append(rk + "={`" + "".join(chunks) + "`}")
            continue
        if rk in ("viewBox", "preserveAspectRatio", "clipPath"):
            attrs.append(f'{rk}="{val}"')
            continue
        if rk == "spellCheck":
            attrs.append(f"{rk}={{{val}}}")
            continue
        attrs.append(f'{rk}="{val}"')
    attr_s = (" " + " ".join(attrs)) if attrs else ""
    if name == "img":
        attr_s += ' alt=""'
    return name + attr_s


def transform(src: str) -> str:
    src = src.replace("<image-slot", "<img").replace("</image-slot>", "</img>")
    out = []
    i = 0
    stack: list[str] = []
    while i < len(src):
        if src.startswith("<sc-if", i):
            end = src.find(">", i)
            tag = src[i + 1 : end]
            vm = re.search(r'value="\{\{\s*([^}]+?)\s*\}\}"', tag)
            cond = expr(vm.group(1)) if vm else "true"
            out.append(f"{{{cond} && (")
            stack.append("sc-if")
            i = end + 1
            continue
        if src.startswith("</sc-if>", i):
            out.append(")}")
            stack.pop()
            i += len("</sc-if>")
            continue
        if src.startswith("<sc-for", i):
            end = src.find(">", i)
            tag = src[i + 1 : end]
            lm = re.search(r'list="\{\{\s*([^}]+?)\s*\}\}"', tag)
            am = re.search(r'\bas="(\w+)"', tag)
            lst = expr(lm.group(1)) if lm else "v.items"
            alias = am.group(1) if am else "item"
            out.append(f"{{{lst}.map(({alias}, _i) => (")
            stack.append("sc-for")
            i = end + 1
            continue
        if src.startswith("</sc-for>", i):
            out.append("))}")
            stack.pop()
            i += len("</sc-for>")
            continue
        if src[i] == "<" and i + 1 < len(src) and src[i + 1] not in ("!", "/"):
            end = src.find(">", i)
            raw = src[i + 1 : end]
            self_close = raw.endswith("/")
            if self_close:
                raw = raw[:-1].rstrip()
            converted = convert_attrs(raw)
            name = converted.split()[0]
            if self_close or name in ("img", "input", "line", "path", "circle", "polygon", "rect", "stop", "use"):
                out.append("<" + converted + " />")
            else:
                out.append("<" + converted + ">")
                stack.append("tag:" + name)
            i = end + 1
            continue
        if src.startswith("</", i):
            end = src.find(">", i)
            out.append(src[i : end + 1])
            i = end + 1
            continue
        # text
        nxt = src.find("<", i)
        if nxt < 0:
            nxt = len(src)
        chunk = src[i:nxt]
        chunk = subst_mustache(chunk)
        out.append(chunk)
        i = nxt
    return "".join(out)


jsx_inner = transform(body)
jsx = f'''/* generated from design/tape-template.html — do not hand-edit the markup dump */
import type {{ CSSProperties, ReactNode }} from "react";

export function st(s: string): CSSProperties {{
  const o: Record<string, string> = {{}};
  for (const part of s.split(";")) {{
    const i = part.indexOf(":");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    if (!k) continue;
    const v = part.slice(i + 1).trim();
    const camel = k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    o[camel] = v;
  }}
  return o as CSSProperties;
}}

export function art(id: string) {{
  return "/art/" + id + ".png";
}}

export function Screens({{ v }}: {{ v: any }}): ReactNode {{
  return (
    <>
{jsx_inner}
    </>
  );
}}
'''
out = ROOT / "src" / "ui" / "Screens.tsx"
out.write_text(jsx, encoding="utf-8")
print("wrote", out, "chars", len(jsx))
