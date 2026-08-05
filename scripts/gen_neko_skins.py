"""Generate all Neko skin PNGs as flat palette swaps of the same mascot.

Style rules (match the Bongo Cat reference):
- Flat vector look, thick BLACK outlines, pink paw pads
- No gradients, shadows, glow, floating particles, or accessories
- Markings (freckles / stripes / stars) are part of the fur only
"""

from __future__ import annotations

import math
import os
import shutil

from PIL import Image, ImageDraw

OUT_DIR = r"M:\Documents\chart_attack\public\neko"
SOURCE_PATH = os.path.join(OUT_DIR, "neko-source.png")

# Prefer a pristine black-outline white source for regenerations
if not os.path.exists(SOURCE_PATH):
    for candidate in (
        os.path.join(OUT_DIR, "neko-classic.png"),
        os.path.join(OUT_DIR, "neko.png"),
    ):
        if os.path.exists(candidate):
            shutil.copy2(candidate, SOURCE_PATH)
            break

SRC = SOURCE_PATH if os.path.exists(SOURCE_PATH) else os.path.join(OUT_DIR, "neko.png")

im0 = Image.open(SRC).convert("RGBA")
W, H = im0.size
PIXELS = list(im0.getdata())
PINK = (255, 170, 190)
BLACK = (18, 18, 22)


def is_outline(r: int, g: int, b: int, a: int) -> bool:
    if a < 20:
        return False
    return r < 55 and g < 55 and b < 55


def is_pink(r: int, g: int, b: int, a: int) -> bool:
    if a < 40:
        return False
    return r > 180 and g < 185 and b > 130 and r > g + 15


def is_body(r: int, g: int, b: int, a: int) -> bool:
    if a < 40:
        return False
    if is_outline(r, g, b, a) or is_pink(r, g, b, a):
        return False
    lum = 0.299 * r + 0.587 * g + 0.114 * b
    return lum > 90


def mix(
    c1: tuple[int, int, int], c2: tuple[int, int, int], t: float
) -> tuple[int, int, int]:
    return tuple(int(c1[i] * (1 - t) + c2[i] * t) for i in range(3))  # type: ignore[return-value]


def recolor(
    body_rgb: tuple[int, int, int],
    *,
    ear_rgb: tuple[int, int, int] | None = None,
) -> Image.Image:
    """Palette-swap body to body_rgb; keep pure black outline + pink pads."""
    out: list[tuple[int, int, int, int]] = []
    for i, (r, g, b, a) in enumerate(PIXELS):
        if a < 10:
            out.append((r, g, b, a))
            continue
        if is_pink(r, g, b, a):
            out.append((*PINK, a))
            continue
        if is_outline(r, g, b, a):
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            strength = max(0.0, min(1.0, 1.0 - lum / 70.0))
            col = mix((r, g, b), BLACK, 0.65 + 0.35 * strength)
            out.append((*col, a))
            continue
        if is_body(r, g, b, a):
            x, y = i % W, i // W
            target = body_rgb
            if ear_rgb and y < 130 and (x < 95 or x > 225):
                tip = max(0.0, min(1.0, (118 - y) / 40.0))
                target = mix(body_rgb, ear_rgb, tip * 0.85)
            lum = 0.299 * r + 0.587 * g + 0.114 * b
            t = max(0.0, min(1.0, (lum - 90) / (250 - 90)))
            col = mix(BLACK, target, 0.12 + 0.88 * t)
            out.append((*col, a))
            continue
        lum = 0.299 * r + 0.587 * g + 0.114 * b
        if a > 40 and lum < 90:
            out.append((*BLACK, a))
            continue
        out.append((r, g, b, a))
    img = Image.new("RGBA", (W, H))
    img.putdata(out)
    return img


def stamp_on_body(base: Image.Image, draw_fn) -> Image.Image:
    """Draw markings only onto body pixels (never outline / pink / transparent)."""
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_fn(ImageDraw.Draw(overlay))
    # Use the original white source for the body mask so dark skins
    # (Inky / Night Sky) still receive fur markings.
    op = overlay.load()
    assert op is not None
    for i, (r0, g0, b0, a0) in enumerate(PIXELS):
        x, y = i % W, i // W
        if not is_body(r0, g0, b0, a0):
            op[x, y] = (0, 0, 0, 0)
    return Image.alpha_composite(base, overlay)


def make_classic() -> Image.Image:
    return recolor((254, 252, 255))


def make_cream() -> Image.Image:
    return recolor((245, 224, 190), ear_rgb=(228, 198, 155))


def make_sky() -> Image.Image:
    return recolor((168, 214, 240))


def make_inky() -> Image.Image:
    return recolor((58, 52, 72))


def make_potato() -> Image.Image:
    base = recolor((196, 160, 120))
    freckles = [
        (118, 108, 2),
        (140, 100, 2),
        (162, 106, 2),
        (185, 112, 2),
        (128, 124, 2),
        (152, 118, 2),
        (175, 128, 2),
        (200, 130, 2),
        (108, 138, 2),
        (135, 142, 2),
        (160, 148, 2),
        (188, 150, 1),
        (215, 142, 2),
        (95, 155, 1),
        (122, 160, 2),
        (148, 165, 1),
        (205, 160, 2),
        (230, 150, 1),
    ]
    freckle = (140, 100, 65, 215)

    def draw(od: ImageDraw.ImageDraw) -> None:
        for cx, cy, rad in freckles:
            od.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), fill=freckle)

    return stamp_on_body(base, draw)


def make_tabby() -> Image.Image:
    base = recolor((232, 164, 96))
    stripe = (196, 118, 52, 210)
    muzzle = (252, 246, 240, 235)

    def draw(od: ImageDraw.ImageDraw) -> None:
        # Minimal forehead stripes (keep sparse like the reference)
        for cy, thick in ((102, 3), (116, 3), (130, 2)):
            od.line((130, cy, 190, cy), fill=stripe, width=thick)
        # Soft cheek stripes only
        od.line((82, 148, 108, 156), fill=stripe, width=3)
        od.line((212, 148, 238, 156), fill=stripe, width=3)
        # White muzzle — only around the mouth, not the eyes
        od.ellipse((138, 158, 182, 186), fill=muzzle)

    return stamp_on_body(base, draw)


def make_night_sky() -> Image.Image:
    base = recolor((28, 36, 78))
    star = (245, 248, 255, 245)
    moon = (245, 248, 255, 250)
    navy = (28, 36, 78)

    def draw(od: ImageDraw.ImageDraw) -> None:
        # Sparse star field — a handful of dots, not a constellation
        dots = [
            (110, 105),
            (155, 95),
            (200, 112),
            (95, 145),
            (175, 140),
            (225, 155),
            (130, 165),
            (190, 175),
        ]
        for sx, sy in dots:
            od.ellipse((sx - 2, sy - 2, sx + 2, sy + 2), fill=star)

        # Clear crescent moon on the forehead / upper face
        moon_cx, moon_cy = 160, 118
        od.ellipse(
            (moon_cx - 14, moon_cy - 14, moon_cx + 14, moon_cy + 14),
            fill=moon,
        )

    img = stamp_on_body(base, draw)
    px = img.load()
    assert px is not None
    # Punch a offset circle so the moon reads as a crescent
    moon_cx, moon_cy = 160, 118
    punch_cx, punch_cy = moon_cx + 6, moon_cy - 2
    for y in range(moon_cy - 18, moon_cy + 18):
        for x in range(moon_cx - 18, moon_cx + 18):
            if x < 0 or y < 0 or x >= W or y >= H:
                continue
            r, g, b, a = px[x, y]
            if a < 40:
                continue
            if r > 200 and g > 200 and b > 220:
                if math.hypot(x - punch_cx, y - punch_cy) <= 11.5:
                    px[x, y] = (*navy, a)
    return img


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    variants = {
        "classic": make_classic(),
        "cream": make_cream(),
        "sky": make_sky(),
        "inky": make_inky(),
        "potato": make_potato(),
        "tabby": make_tabby(),
        "night-sky": make_night_sky(),
    }
    for name, img in variants.items():
        path = os.path.join(OUT_DIR, f"neko-{name}.png")
        img.save(path, optimize=True)
        print("saved", path)

    variants["classic"].save(os.path.join(OUT_DIR, "neko.png"), optimize=True)
    print("source", SRC)
    print("done", len(variants), "skins")


if __name__ == "__main__":
    main()
