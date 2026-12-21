"""Material styles: how a flag cell is drawn when 'built' out of a physical material.

Every style exposes:
  backing(w, h, cols, rows, cell)  -> RGBA board background (the base plate / fabric / wall)
  sprite(rgb, cell, rng)           -> RGBA sprite for one finished cell (size cell x cell, may overhang)
  order(cols, rows, rng)           -> list of (cx, cy) build order
  anim(t)                          -> (dx, dy, scale, rot, alpha) for a cell t in [0,1] of its landing animation
  sfx                              -> name of the landing sound in audio.py
  finish(board_img, ...)           -> optional extra 'finishing' pass (e.g. ironing beads); None if not used
All drawing is procedural, so every asset is original and license-free.
"""
import math
import random
from PIL import Image, ImageDraw, ImageFilter

SS = 3  # supersampling factor for crisp anti-aliased sprites


def _shade(rgb, f):
    """f>0 lightens toward white, f<0 darkens toward black."""
    r, g, b = rgb[:3]
    if f >= 0:
        return tuple(int(c + (255 - c) * f) for c in (r, g, b))
    return tuple(int(c * (1 + f)) for c in (r, g, b))


def _lum(rgb):
    r, g, b = rgb[:3]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def ease_out_back(t, s=1.70158):
    t -= 1
    return t * t * ((s + 1) * t + s) + 1


def ease_out_cubic(t):
    return 1 - (1 - t) ** 3


def ease_out_bounce(t):
    n1, d1 = 7.5625, 2.75
    if t < 1 / d1:
        return n1 * t * t
    if t < 2 / d1:
        t -= 1.5 / d1
        return n1 * t * t + 0.75
    if t < 2.5 / d1:
        t -= 2.25 / d1
        return n1 * t * t + 0.9375
    t -= 2.625 / d1
    return n1 * t * t + 0.984375


# ---------------------------------------------------------------- toy bricks
class Bricks:
    key = "bricks"
    label = "TOY BRICKS"
    sfx = "click"
    anim_frames = 9

    def backing(self, w, h, cols, rows, cell):
        base = (96, 104, 112)
        im = Image.new("RGBA", (w, h), base + (255,))
        d = ImageDraw.Draw(im)
        for cy in range(rows):
            for cx in range(cols):
                x, y = cx * cell, cy * cell
                c = x + cell / 2, y + cell / 2
                r = cell * 0.30
                d.ellipse([c[0] - r + 2, c[1] - r + 3, c[0] + r + 2, c[1] + r + 3], fill=_shade(base, -0.25))
                d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=_shade(base, 0.08))
        return im

    def sprite(self, rgb, cell, rng):
        s = cell * SS
        im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        g = int(s * 0.03)
        d.rounded_rectangle([g, g, s - g, s - g], radius=int(s * 0.08), fill=_shade(rgb, -0.22))
        d.rounded_rectangle([g, g, s - g - int(s * .05), s - g - int(s * .05)], radius=int(s * 0.08), fill=rgb)
        d.line([(g * 2, g * 2), (s - g * 3, g * 2)], fill=_shade(rgb, 0.35), width=max(2, int(s * 0.035)))
        d.line([(g * 2, g * 2), (g * 2, s - g * 3)], fill=_shade(rgb, 0.2), width=max(2, int(s * 0.03)))
        c = s / 2 - s * .02
        r = s * 0.31
        d.ellipse([c - r + s * .05, c - r + s * .07, c + r + s * .05, c + r + s * .07], fill=_shade(rgb, -0.35))
        d.ellipse([c - r, c - r, c + r, c + r], fill=_shade(rgb, -0.06))
        r2 = r * 0.82
        d.ellipse([c - r2, c - r2, c + r2, c + r2], fill=_shade(rgb, 0.06))
        d.arc([c - r2 * .8, c - r2 * .8, c + r2 * .8, c + r2 * .8], 190, 280, fill=_shade(rgb, 0.55), width=max(2, int(s * .04)))
        return im.resize((cell, cell), Image.LANCZOS)

    def order(self, cols, rows, rng):
        cells = [(x, y) for y in range(rows) for x in range(cols)]
        rng.shuffle(cells)
        return cells

    def anim(self, t):
        e = ease_out_cubic(t)
        return 0, -(1 - e) * 1.6, 1.0 + 0.35 * (1 - e), 0, min(1, t * 3)


# ---------------------------------------------------------------- fuse beads
class Beads:
    key = "beads"
    label = "FUSE BEADS"
    sfx = "plink"
    anim_frames = 7

    def backing(self, w, h, cols, rows, cell):
        base = (150, 164, 184)  # translucent-blue pegboard, dark enough for white beads to read
        im = Image.new("RGBA", (w, h), base + (255,))
        d = ImageDraw.Draw(im)
        for cy in range(rows):
            for cx in range(cols):
                c = cx * cell + cell / 2, cy * cell + cell / 2
                r = cell * 0.12
                d.ellipse([c[0] - r, c[1] - r + 1, c[0] + r, c[1] + r + 1], fill=(120, 134, 154))
                d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=(184, 196, 212))
        return im

    def sprite(self, rgb, cell, rng, melt=0.0):
        s = cell * SS
        im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if _lum(rgb) > 235:
            rgb = (246, 246, 242)
        ro = s * (0.44 + 0.07 * melt)
        hole = s * (0.17 - 0.11 * melt)
        c = s / 2
        rad = ro * (1 - 0.55 * melt)
        box = [c - ro, c - ro, c + ro, c + ro]
        sh = [b + s * .04 for b in box]
        d.rounded_rectangle(sh, radius=rad, fill=_shade(rgb, -0.35) + (140,))
        d.rounded_rectangle(box, radius=rad, fill=_shade(rgb, -0.1))
        inner = [c - ro * .86, c - ro * .9, c + ro * .8, c + ro * .78]
        d.rounded_rectangle(inner, radius=rad * .86, fill=rgb)
        hi = [c - ro * .6, c - ro * .72, c - ro * .05, c - ro * .35]
        d.ellipse(hi, fill=_shade(rgb, 0.45) + (int(170 * (1 - .4 * melt)),))
        d.ellipse([c - hole, c - hole, c + hole, c + hole], fill=(0, 0, 0, 0))
        d.arc([c - hole, c - hole, c + hole, c + hole], 200, 340, fill=_shade(rgb, -0.4), width=max(1, int(s * .03)))
        return im.resize((cell, cell), Image.LANCZOS)

    def order(self, cols, rows, rng):
        # sweep diagonally from top-left with a little jitter: looks like fast hands placing beads
        cells = [(x, y) for y in range(rows) for x in range(cols)]
        cells.sort(key=lambda p: p[0] + p[1] + rng.random() * 3.0)
        return cells

    def anim(self, t):
        e = ease_out_back(t, 2.2)
        return 0, 0, 0.2 + 0.8 * e, 0, min(1, t * 4)


# ---------------------------------------------------------------- gumballs
class Gumballs:
    key = "gumballs"
    label = "GUMBALLS"
    sfx = "clack"
    anim_frames = 12

    def backing(self, w, h, cols, rows, cell):
        im = Image.new("RGBA", (w, h), (34, 30, 52, 255))
        d = ImageDraw.Draw(im)
        for cy in range(rows):
            for cx in range(cols):
                c = cx * cell + cell / 2, cy * cell + cell / 2
                r = cell * 0.42
                d.ellipse([c[0] - r, c[1] - r, c[0] + r, c[1] + r], fill=(26, 22, 40))
        return im

    def sprite(self, rgb, cell, rng):
        s = cell * SS
        im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        c = s / 2
        r = s * 0.47
        layers = 18
        d = ImageDraw.Draw(im)
        d.ellipse([c - r + s * .03, c - r + s * .06, c + r + s * .03, c + r + s * .06], fill=(0, 0, 0, 120))
        for i in range(layers):  # radial gradient sphere, light from upper-left
            k = i / (layers - 1)
            rr = r * (1 - 0.75 * k)
            off = -r * 0.28 * k
            col = _shade(rgb, -0.3 + 0.55 * k * k) if _lum(rgb) < 230 else _shade((238, 238, 240), -0.18 + 0.2 * k)
            d.ellipse([c + off - rr, c + off - rr, c + off + rr, c + off + rr], fill=col)
        hr = r * 0.2
        d.ellipse([c - r * .5 - hr, c - r * .55 - hr * .7, c - r * .5 + hr, c - r * .55 + hr * .7], fill=(255, 255, 255, 220))
        return im.resize((cell, cell), Image.LANCZOS)

    def order(self, cols, rows, rng):
        # fill from the bottom up, like a gumball machine filling
        cells = [(x, y) for y in range(rows) for x in range(cols)]
        cells.sort(key=lambda p: -p[1] * 10 + rng.random() * 14)
        return cells

    def anim(self, t):
        e = ease_out_bounce(t)
        return 0, -(1 - e) * 3.0, 1.0, 0, 1.0


# ---------------------------------------------------------------- cross stitch
class CrossStitch:
    key = "stitch"
    label = "CROSS-STITCH"
    sfx = "swish"
    anim_frames = 6

    def backing(self, w, h, cols, rows, cell):
        base = (226, 214, 190)
        im = Image.new("RGBA", (w, h), base + (255,))
        d = ImageDraw.Draw(im)
        for cy in range(rows):
            for cx in range(cols):
                x, y = cx * cell, cy * cell
                d.rectangle([x + 1, y + 1, x + cell - 2, y + cell - 2], fill=(234, 224, 202))
                for hx in (x, x + cell - 1):
                    for hy in (y, y + cell - 1):
                        d.point((hx, hy), fill=(196, 182, 156))
        return im

    def sprite(self, rgb, cell, rng):
        s = cell * SS
        im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if _lum(rgb) > 238:  # real cross-stitch leaves white areas as bare fabric
            return None
        m = s * 0.1
        w = int(s * 0.2)
        dark, light = _shade(rgb, -0.3), _shade(rgb, 0.35)
        for (a, b) in (((m, m), (s - m, s - m)), ((s - m, m), (m, s - m))):
            d.line([(a[0] + s * .03, a[1] + s * .04), (b[0] + s * .03, b[1] + s * .04)], fill=(0, 0, 0, 70), width=w)
            d.line([a, b], fill=dark, width=w)
            d.line([a, b], fill=rgb, width=int(w * 0.7))
            # thread twist highlights
            for k in range(1, 6):
                px = a[0] + (b[0] - a[0]) * k / 6
                py = a[1] + (b[1] - a[1]) * k / 6
                d.ellipse([px - w * .18, py - w * .18 - w * .12, px + w * .18, py + w * .18 - w * .12], fill=light)
        return im.resize((cell, cell), Image.LANCZOS)

    def order(self, cols, rows, rng):
        cells = []
        for y in range(rows):
            xs = range(cols) if y % 2 == 0 else range(cols - 1, -1, -1)
            cells += [(x, y) for x in xs]
        return cells

    def anim(self, t):
        e = ease_out_cubic(t)
        return 0, 0, 0.6 + 0.4 * e, 0, e


# ---------------------------------------------------------------- sticky notes
class StickyNotes:
    key = "notes"
    label = "STICKY NOTES"
    sfx = "slap"
    anim_frames = 8

    def backing(self, w, h, cols, rows, cell):
        im = Image.new("RGBA", (w, h), (58, 64, 78, 255))
        px = im.load()
        rng = random.Random(7)
        for _ in range(w * h // 18):
            x, y = rng.randrange(w), rng.randrange(h)
            v = rng.randint(-8, 8)
            r, g, b, a = px[x, y]
            px[x, y] = (r + v, g + v, b + v, 255)
        return im

    def sprite(self, rgb, cell, rng):
        s = cell * SS
        pad = int(s * 0.18)
        big = s + pad * 2
        im = Image.new("RGBA", (big, big), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if _lum(rgb) > 238:
            rgb = (248, 247, 240)
        m = pad + s * 0.04
        sh = Image.new("RGBA", (big, big), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle([m + s * .03, m + s * .07, big - m + s * .02, big - m + s * .08], fill=(0, 0, 0, 110))
        sh = sh.filter(ImageFilter.GaussianBlur(s * 0.04))
        im.alpha_composite(sh)
        d.rectangle([m, m, big - m, big - m], fill=rgb)
        d.rectangle([m, m, big - m, m + s * 0.12], fill=_shade(rgb, -0.07))  # adhesive strip
        d.polygon([(big - m, big - m - s * .16), (big - m, big - m), (big - m - s * .16, big - m)], fill=_shade(rgb, -0.18))
        im = im.rotate(rng.uniform(-5, 5), resample=Image.BICUBIC)
        ce = int(cell * (big / s))
        return im.resize((ce, ce), Image.LANCZOS)

    def order(self, cols, rows, rng):
        cells = [(x, y) for y in range(rows) for x in range(cols)]
        rng.shuffle(cells)
        return cells

    def anim(self, t):
        e = ease_out_back(t, 1.4)
        return 0, 0, 1.6 - 0.6 * e, (1 - e) * 14, min(1, t * 2.5)


STYLES = {s.key: s for s in (Bricks(), Beads(), Gumballs(), CrossStitch(), StickyNotes())}
