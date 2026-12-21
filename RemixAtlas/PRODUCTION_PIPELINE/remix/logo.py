"""Flagstruct logo system.

The mark is a flag that is also an "F": the pole is the F's stem, two brick-built
stripes are its arms, and the last brick is still dropping into place ("struct" = built).

python3 -m remix.logo   -> ASSETS/brand/
    logo_mark.png            800x800 profile picture (ink background, circle-safe)
    logo_mark_transparent.png 800x800 mark only
    logo_horizontal.png      mark + FLAGSTRUCT wordmark, transparent (for light backgrounds)
    logo_horizontal_dark.png same on ink background
    watermark.png            150x150 YouTube video watermark
    banner.jpg               2560x1440 channel banner
"""
import os
import random

from PIL import Image, ImageDraw, ImageFilter

from . import styles
from .brand import BRAND, font
from .graphics import built_flag, pattern_bg, rounded, shadowed

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "ASSETS", "brand")
WHITE = (255, 255, 255)


def _mark_raw(on_dark=True):
    """Draw the F-flag on a large canvas; returns RGBA cropped to its content."""
    S = 1600
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    cell = 190
    stem_w = 112
    pole = WHITE if on_dark else BRAND["ink"]
    x0, y0 = 300, 420
    st = styles.STYLES["bricks"]
    rng = random.Random(4)
    ax = x0 + stem_w + 12
    top_y = y0 + 30
    mid_y = top_y + cell + 70
    stem_h = mid_y + cell + 230 - y0
    d.rounded_rectangle([x0, y0, x0 + stem_w, y0 + stem_h], radius=stem_w // 2, fill=pole)  # pole = F stem
    r = 86
    cx = x0 + stem_w // 2
    d.ellipse([cx - r, y0 - r - 40, cx + r, y0 + r - 40], fill=BRAND["sun"])  # finial
    # top arm: 4 bricks, the 4th is still dropping into place
    for i in range(3):
        im.alpha_composite(st.sprite(BRAND["coral"], cell, rng), (ax + i * cell, top_y))
    gx = ax + 3 * cell
    ImageDraw.Draw(im).rounded_rectangle([gx + 14, top_y + 14, gx + cell - 14, top_y + cell - 14], radius=24,
                                         outline=pole + (120,), width=8)
    drop_y = top_y - int(cell * 1.15)
    im.alpha_composite(st.sprite(BRAND["coral"], cell, rng), (gx, drop_y))
    for k, fx in enumerate((0.28, 0.5, 0.72)):
        lx = gx + int(cell * fx)
        d.line([(lx, drop_y - int(cell * (0.62 + 0.14 * (k % 2)))), (lx, drop_y - int(cell * 0.2))], fill=pole, width=14)
    # middle arm: 2 teal bricks (shorter, so the shape reads as an F)
    for i in range(2):
        im.alpha_composite(st.sprite(BRAND["teal"], cell, rng), (ax + i * cell, mid_y))
    return im.crop(im.getbbox())


def mark(size=800, on_dark=True, fill=0.66):
    """Mark centred on a transparent size x size canvas, occupying `fill` of it (circle-safe)."""
    raw = _mark_raw(on_dark)
    k = size * fill / max(raw.size)
    m = raw.resize((max(1, int(raw.width * k)), max(1, int(raw.height * k))), Image.LANCZOS)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.alpha_composite(m, ((size - m.width) // 2 + int(size * 0.01), (size - m.height) // 2))
    return out


def profile(path):
    S = 800
    bg = Image.new("RGBA", (S, S), BRAND["ink"] + (255,))
    glow = Image.new("RGBA", (S, S), BRAND["ink"] + (0,))
    ImageDraw.Draw(glow).ellipse([120, 120, 680, 680], fill=(52, 62, 104, 255))
    bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    bg.alpha_composite(mark(S, on_dark=True))
    bg.save(path)
    bg.convert("RGB").resize((98, 98), Image.LANCZOS).save(path.replace(".png", "_98px_preview.png"))


def wordmark_lockup(on_dark, height=400):
    m = mark(height, on_dark=on_dark, fill=0.98)
    m = m.crop(m.getbbox())
    f = font("black", int(height * 0.36))
    tmp = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    word1, word2 = "FLAG", "STRUCT"
    w1, w2 = tmp.textlength(word1, font=f), tmp.textlength(word2, font=f)
    pad = int(height * 0.12)
    W = m.width + pad + int(w1 + w2) + pad
    H = max(m.height, height) + pad
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    im.alpha_composite(m, (0, (H - m.height) // 2))
    d = ImageDraw.Draw(im)
    tx = m.width + pad
    ty = (H - int(height * 0.36)) // 2 - int(height * 0.06)
    ink = WHITE if on_dark else BRAND["ink"]
    d.text((tx, ty), word1, font=f, fill=ink)
    d.text((tx + w1, ty), word2, font=f, fill=BRAND["coral"])
    return im


def watermark(path):
    S = 150
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([2, 2, S - 3, S - 3], fill=BRAND["ink"] + (235,))
    im.alpha_composite(mark(S, on_dark=True, fill=0.62))
    im.save(path)


def banner(path):
    W, H = 2560, 1440
    im = pattern_bg(W, H, alpha=40)
    # side samples (visible on desktop/TV, outside the mobile safe area)
    for (key, st, melt), x, yoff in ((("Japan", "bricks", False), 70, -60), (("Brazil", "gumballs", False), W - 70 - 380, -60),
                                    (("Sweden", "beads", True), 330, 330), (("the_United_Kingdom", "stitch", False), W - 330 - 340, 330)):
        wdt = 380 if yoff < 0 else 340
        b = rounded(built_flag(key, st, cols=20, width=wdt, melt=melt), 18)
        shadowed(im, b, (x, (H - b.height) // 2 + yoff))
    # centre lockup inside the 1546x423 all-device safe area (y 508-931)
    lock = wordmark_lockup(on_dark=False, height=300)
    lock = lock.crop(lock.getbbox())
    d = ImageDraw.Draw(im)
    f2 = font("bold", 54)
    t2 = "Guess the flag before it's finished"
    tw2 = d.textlength(t2, font=f2)
    block_h = lock.height + 36 + 88
    ly = (H - block_h) // 2
    im.alpha_composite(lock, ((W - lock.width) // 2, ly))
    y2 = ly + lock.height + 36
    d.rounded_rectangle([(W - tw2) / 2 - 40, y2, (W + tw2) / 2 + 40, y2 + 88], radius=44, fill=BRAND["coral"])
    d.text(((W - tw2) / 2, y2 + 10), t2, font=f2, fill=WHITE)
    im.convert("RGB").save(path, quality=93)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    profile(os.path.join(OUT, "logo_mark.png"))
    mark(800, on_dark=False, fill=0.9).save(os.path.join(OUT, "logo_mark_transparent.png"))
    light = wordmark_lockup(on_dark=False)
    light.crop(light.getbbox()).save(os.path.join(OUT, "logo_horizontal.png"))
    dark = wordmark_lockup(on_dark=True)
    dark = dark.crop(dark.getbbox())
    bg = Image.new("RGBA", (dark.width + 120, dark.height + 120), BRAND["ink"] + (255,))
    bg.alpha_composite(dark, (60, 60))
    bg.save(os.path.join(OUT, "logo_horizontal_dark.png"))
    watermark(os.path.join(OUT, "watermark.png"))
    banner(os.path.join(OUT, "banner.jpg"))
    print("logo + banner ok")
