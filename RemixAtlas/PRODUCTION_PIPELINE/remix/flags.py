"""Flag loading and grid sampling. Flags are public-domain SVGs from Wikimedia Commons (ASSETS/flags)."""
import os
from collections import Counter
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PNG_DIR = os.path.join(ROOT, "ASSETS", "flags_png")
SVG_DIR = os.path.join(ROOT, "ASSETS", "flags")

DISPLAY = {
    "the_United_States": "United States", "the_United_Kingdom": "United Kingdom",
}


def display_name(key):
    return DISPLAY.get(key, key.replace("_", " "))


def load(key, width=900):
    path = os.path.join(PNG_DIR, key + ".png")
    if not os.path.exists(path):
        import cairosvg
        cairosvg.svg2png(url=os.path.join(SVG_DIR, key + ".svg"), write_to=path, output_width=width)
    return Image.open(path).convert("RGBA")


def grid(img, cols):
    """Return (cols, rows, colors[y][x]) sampling the dominant colour of each cell."""
    w, h = img.size
    rows = max(1, round(cols * h / w))
    cw, ch = w / cols, h / rows
    px = img.load()
    out = []
    for gy in range(rows):
        row = []
        for gx in range(cols):
            cnt = Counter()
            x0, y0 = int(gx * cw), int(gy * ch)
            step = max(1, int(min(cw, ch) / 6))
            for yy in range(y0, min(h, int((gy + 1) * ch)), step):
                for xx in range(x0, min(w, int((gx + 1) * cw)), step):
                    r, g, b, a = px[xx, yy]
                    if a < 128:
                        cnt[None] += 1
                        continue
                    cnt[(r // 8 * 8 + 4, g // 8 * 8 + 4, b // 8 * 8 + 4)] += 1
            row.append(cnt.most_common(1)[0][0])
        out.append(row)
    return cols, rows, out
