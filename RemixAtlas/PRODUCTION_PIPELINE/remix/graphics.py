"""Channel graphics: profile picture, banner, and per-video thumbnails / cover frames.

python3 -m remix.graphics brand            -> ASSETS/brand/avatar.png, banner.png
python3 -m remix.graphics thumbs           -> THUMBNAILS/<id>.jpg for every spec in SCRIPTS/
"""
import glob
import json
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter

from . import flags, styles
from .brand import BRAND, font

ROOT = flags.ROOT


def built_flag(key, style_key, cols=26, cell=None, width=None, melt=False):
    st = styles.STYLES[style_key]
    img = flags.load(key)
    cols, rows, g = flags.grid(img, cols)
    cell = cell or max(4, int(width / cols))
    bw, bh = cols * cell, rows * cell
    rng = random.Random(3)
    layer = st.backing(bw, bh, cols, rows, cell)
    cache = {}
    for y in range(rows):
        for x in range(cols):
            c = g[y][x]
            if c is None:
                continue
            if style_key == "notes":
                sp = st.sprite(c, cell, rng)
            else:
                if c not in cache:
                    cache[c] = st.sprite(c, cell, rng, melt=1.0) if (melt and style_key == "beads") else st.sprite(c, cell, rng)
                sp = cache[c]
            if sp is None:
                continue
            o = (sp.size[0] - cell) // 2
            tmp = Image.new("RGBA", layer.size, (0, 0, 0, 0))
            tmp.paste(sp, (x * cell - o, y * cell - o), sp)
            layer.alpha_composite(tmp)
    return layer


def rounded(im, r):
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, im.width - 1, im.height - 1], radius=r, fill=255)
    out = im.convert("RGBA")
    from PIL import ImageChops
    out.putalpha(ImageChops.multiply(m, out.getchannel("A")))
    return out


def shadowed(canvas, im, xy, blur=16, off=(8, 14), alpha=110):
    sh = Image.new("RGBA", (im.width + blur * 6, im.height + blur * 6), (0, 0, 0, 0))
    a = im.getchannel("A").point(lambda v: v * alpha // 255)
    blk = Image.new("RGBA", im.size, (0, 0, 0, 255))
    blk.putalpha(a)
    sh.paste(blk, (blur * 3, blur * 3), blk)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh, (xy[0] - blur * 3 + off[0], xy[1] - blur * 3 + off[1]))
    canvas.alpha_composite(im, xy)


def pattern_bg(w, h, alpha=46, step=120):
    bg = Image.new("RGBA", (w, h), BRAND["cream"] + (255,))
    pat = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(pat)
    cols = [BRAND["coral"], BRAND["sun"], BRAND["teal"], BRAND["ink"]]
    for gy in range(-1, h // step + 2):
        for gx in range(-1, w // step + 2):
            x = gx * step + (step // 2 if gy % 2 else 0)
            y = gy * step
            c = cols[(gx + gy * 3) % 4] + (alpha,)
            if (gx + gy) % 2:
                d.rounded_rectangle([x - 22, y - 15, x + 22, y + 15], radius=5, fill=c)
                d.line([(x - 22, y - 15), (x - 22, y + 30)], fill=c, width=4)
            else:
                d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=c)
    bg.alpha_composite(pat)
    return bg


def arrow(w, h, color):
    """Chunky curved arrow like a hand-drawn 'before -> after' marker."""
    s = 3
    im = Image.new("RGBA", (w * s, h * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    pts = []
    import math
    for i in range(41):
        t = i / 40
        x = w * s * (0.05 + 0.75 * t)
        y = h * s * (0.75 - 0.45 * math.sin(math.pi * t * 0.9))
        pts.append((x, y))
    for width, col in ((int(h * s * 0.28), BRAND["ink"]), (int(h * s * 0.17), color)):
        d.line(pts, fill=col, width=width, joint="curve")
    tip = pts[-1]
    hx, hy = tip
    head = [(hx + w * s * 0.18, hy + h * s * 0.05), (hx - w * s * 0.02, hy - h * s * 0.30), (hx - w * s * 0.04, hy + h * s * 0.38)]
    d.polygon(head, fill=BRAND["ink"])
    cx = sum(p[0] for p in head) / 3
    cy = sum(p[1] for p in head) / 3
    d.polygon([(cx + (p[0] - cx) * 0.62, cy + (p[1] - cy) * 0.62) for p in head], fill=color)
    return im.resize((w, h), Image.LANCZOS)


def avatar(path):
    """Circle-safe mark: a brick-built flag with the final brick dropping into place."""
    S = 800
    im = Image.new("RGBA", (S, S), BRAND["ink"] + (255,))
    cols, rows, cell = 6, 4, 84
    fw, fh = cols * cell, rows * cell
    x0, y0 = (S - fw) // 2 + 26, (S - fh) // 2 + 34
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([x0 - 40, y0 - 24, x0 - 16, y0 + fh + 150], radius=12, fill=(255, 255, 255))  # pole
    d.ellipse([x0 - 46, y0 - 46, x0 - 10, y0 - 10], fill=BRAND["sun"])
    st = styles.STYLES["bricks"]
    rng = random.Random(5)
    bands = [BRAND["coral"], (255, 255, 255), (255, 255, 255), BRAND["teal"]]
    for y in range(rows):
        for x in range(cols):
            if (x, y) == (cols - 1, 0):
                continue
            im.alpha_composite(st.sprite(bands[y], cell, rng), (x0 + x * cell, y0 + y * cell))
    gx, gy = x0 + (cols - 1) * cell, y0
    d.rounded_rectangle([gx + 6, gy + 6, gx + cell - 6, gy + cell - 6], radius=10, outline=(255, 255, 255, 90), width=4)
    drop = st.sprite(BRAND["coral"], cell, rng)
    im.alpha_composite(drop, (gx, gy - cell - 30))
    for i, ln in enumerate((0.25, 0.5, 0.75)):
        lx = gx + int(cell * ln)
        d.line([(lx, gy - cell - 70 - i * 8), (lx, gy - cell - 40)], fill=(255, 255, 255), width=6)
    im.save(path)
    im.convert("RGB").resize((200, 200), Image.LANCZOS).save(path.replace(".png", "_200.png"))


def banner(path):
    W, H = 2560, 1440
    im = pattern_bg(W, H, alpha=40)
    # safe area for all devices: 1546 x 423 centered
    sx, sy = (W - 1546) // 2, (H - 423) // 2
    d = ImageDraw.Draw(im)
    f1 = font("black", 150)
    t = "REMIX ATLAS"
    tw = d.textlength(t, font=f1)
    d.text(((W - tw) / 2, sy + 10), t, font=f1, fill=BRAND["ink"])
    f2 = font("bold", 50)
    t2 = "Every flag, rebuilt from something unexpected"
    tw2 = d.textlength(t2, font=f2)
    d.rounded_rectangle([(W - tw2) / 2 - 34, sy + 205, (W + tw2) / 2 + 34, sy + 285], radius=40, fill=BRAND["coral"])
    d.text(((W - tw2) / 2, sy + 214), t2, font=f2, fill=(255, 255, 255))
    f3 = font("bold", 40)
    t3 = "New guess-the-flag Shorts every day"
    tw3 = d.textlength(t3, font=f3)
    d.text(((W - tw3) / 2, sy + 320), t3, font=f3, fill=BRAND["ink"])
    # flanking samples, outside the strict safe area but visible on desktop/TV
    for (key, st), x in ((("Japan", "bricks"), 70), (("Brazil", "gumballs"), 2560 - 70 - 380)):
        b = rounded(built_flag(key, st, cols=20, width=380), 18)
        shadowed(im, b, (x, (H - b.height) // 2))
    for (key, st), x in ((("Sweden", "beads"), 70 + 400), (("the_United_Kingdom", "stitch"), 2560 - 70 - 380 - 400)):
        b = rounded(built_flag(key, st, cols=20, width=340, melt=True), 18)
        shadowed(im, b, (x + 20, (H - b.height) // 2 + 260))
    im.convert("RGB").save(path, quality=92)


def thumbnail(spec, out):
    """1280x720 before -> after thumbnail (also used as the cover idea for a long-form compilation)."""
    W, H = 1280, 720
    im = pattern_bg(W, H, alpha=50, step=100)
    fl = spec.get("thumb_flag") or spec["flags"][0]["key"]
    real = rounded(flags.load(fl).resize((470, int(470 * flags.load(fl).height / flags.load(fl).width)), Image.LANCZOS), 26)
    built = rounded(built_flag(fl, spec["style"], cols=24, width=500, melt=True), 26)
    y = 210
    shadowed(im, real, (50, y + (built.height - real.height) // 2))
    shadowed(im, built, (W - 50 - built.width, y))
    a = arrow(250, 150, BRAND["sun"])
    im.alpha_composite(a, (W // 2 - 140, y + built.height - 120))
    d = ImageDraw.Draw(im)
    f = font("black", 92)
    t = spec.get("thumb_text", spec["title_sub"].upper())
    tw = d.textlength(t, font=f)
    d.rounded_rectangle([(W - tw) / 2 - 36, 40, (W + tw) / 2 + 36, 160], radius=30, fill=BRAND["ink"])
    d.text(((W - tw) / 2, 50), t, font=f, fill=(255, 255, 255))
    im.convert("RGB").save(out, quality=92)


if __name__ == "__main__":
    what = sys.argv[1]
    if what == "brand":
        bd = os.path.join(ROOT, "ASSETS", "brand")
        os.makedirs(bd, exist_ok=True)
        avatar(os.path.join(bd, "avatar.png"))
        banner(os.path.join(bd, "banner.jpg"))
        print("brand ok")
    elif what == "thumbs":
        td = os.path.join(ROOT, "THUMBNAILS")
        os.makedirs(td, exist_ok=True)
        for p in sorted(glob.glob(os.path.join(ROOT, "SCRIPTS", "*.json"))):
            spec = json.load(open(p))
            if "style" in spec:
                thumbnail(spec, os.path.join(td, spec["id"] + ".jpg"))
                print("thumb", spec["id"])
