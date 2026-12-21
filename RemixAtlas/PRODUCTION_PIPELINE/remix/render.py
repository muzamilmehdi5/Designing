"""Render a 'Guess the flag while it's being built' Short from a JSON spec.

Usage:  python3 -m remix.render ../SCRIPTS/S001_bricks.json [--preview]
Output: RENDERS/<id>.mp4 (1080x1920, 30fps, H.264 + AAC) and RENDERS/<id>.timeline.json
"""
import json
import math
import os
import random
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

from . import audio, flags, styles
from .brand import BRAND, font

W, H, FPS = 1080, 1920, 30
ROOT = flags.ROOT
BOARD_BOX = (860, 640)
BOARD_CY = 935


def ease_out_back(t, s=1.70158):
    t = min(1, max(0, t)) - 1
    return t * t * ((s + 1) * t + s) + 1


def ease_in_out(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ static layers
def make_background(spec):
    bg = Image.new("RGBA", (W, H), BRAND["cream"] + (255,))
    pat = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(pat)
    rng = random.Random(spec.get("seed", 0) + 99)
    cols = [BRAND["coral"], BRAND["sun"], BRAND["teal"], BRAND["ink"]]
    step = 120
    for gy in range(-1, H // step + 2):
        for gx in range(-1, W // step + 2):
            x = gx * step + (step // 2 if gy % 2 else 0)
            y = gy * step
            c = cols[(gx + gy * 3) % 4] + (46,)
            if (gx + gy) % 2:
                d.rounded_rectangle([x - 22, y - 15, x + 22, y + 15], radius=5, fill=c)  # mini flag
                d.line([(x - 22, y - 15), (x - 22, y + 30)], fill=c, width=4)
            else:
                d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=c)
    bg.alpha_composite(pat)
    # soft vignette so the board area reads cleanly over the pattern
    glow = Image.new("RGBA", (W, H), BRAND["cream"] + (0,))
    ImageDraw.Draw(glow).rounded_rectangle([60, 180, W - 60, 1480], radius=80, fill=BRAND["cream"] + (200,))
    bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(40)))
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow)
    d = ImageDraw.Draw(bg)
    # title block
    title = spec["title_top"]
    f1 = font("black", 104)
    tw = d.textlength(title, font=f1)
    sd.text(((W - tw) / 2 + 5, 250 + 7), title, font=f1, fill=(0, 0, 0, 55))
    bg.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(3)))
    d.text(((W - tw) / 2, 250), title, font=f1, fill=BRAND["ink"])
    sub = spec["title_sub"]
    f2 = font("black", 56)
    sw = d.textlength(sub, font=f2)
    px, py = (W - sw) / 2, 390
    d.rounded_rectangle([px - 30, py - 12, px + sw + 30, py + 70], radius=38, fill=BRAND["coral"])
    d.text((px, py - 2), sub, font=f2, fill=(255, 255, 255))
    return bg


def board_geometry(cols, rows):
    cell = int(min(BOARD_BOX[0] / cols, BOARD_BOX[1] / rows))
    bw, bh = cols * cell, rows * cell
    x0 = (W - bw) // 2
    y0 = BOARD_CY - bh // 2
    return cell, bw, bh, x0, y0


def frame_card(bw, bh, pad=18):
    """Rounded frame + drop shadow drawn behind the board."""
    im = Image.new("RGBA", (bw + pad * 2 + 80, bh + pad * 2 + 80), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([40 + 6, 40 + 14, 40 + bw + pad * 2 + 6, 40 + bh + pad * 2 + 14], radius=28, fill=(0, 0, 0, 90))
    im = im.filter(ImageFilter.GaussianBlur(14))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([40, 40, 40 + bw + pad * 2, 40 + bh + pad * 2], radius=28, fill=BRAND["ink"])
    return im


def name_label(key, name):
    rgba = flags.load(key)
    real = Image.new("RGBA", rgba.size, (255, 255, 255, 0))
    real.alpha_composite(rgba)
    fh = 92
    fw = int(real.width * fh / real.height)
    mini = real.resize((fw, fh), Image.LANCZOS).convert("RGBA")
    m = Image.new("L", mini.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, fw - 1, fh - 1], radius=10, fill=255)
    from PIL import ImageChops
    mini.putalpha(ImageChops.multiply(m, mini.getchannel("A")))
    f = font("black", 88 if len(name) <= 12 else 70)
    tmp = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    tw = int(tmp.textlength(name.upper(), font=f))
    w = min(1000, fw + tw + 110)
    h = 150
    im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([8, 16, w + 8, h + 16], radius=75, fill=(0, 0, 0, 70))
    d.rounded_rectangle([0, 0, w, h], radius=75, fill=(255, 255, 255))
    d.rounded_rectangle([0, 0, w, h], radius=75, outline=BRAND["ink"], width=6)
    im.alpha_composite(mini, (36, (h - fh) // 2))
    d.text((36 + fw + 30, (h - 104) // 2 + 4), name.upper(), font=f, fill=BRAND["ink"])
    return im


# ------------------------------------------------------------------ main
def build_timeline(spec, cache):
    """Decide timings from real narration lengths so audio and picture stay in sync."""
    vo = {"intro": audio.tts(spec["intro"], cache), "outro": audio.tts(spec["outro"], cache)}
    segs = []
    t = 0.0
    n = len(spec["flags"])
    for i, fl in enumerate(spec["flags"]):
        say = audio.tts(fl["say"], cache)
        build = fl.get("build", spec.get("build", 2.8))
        if i == 0:
            build = max(build, len(vo["intro"]) / audio.SR + 0.35)
        finish = 0.75 if spec["style"] == "beads" else 0.0
        fake_delay = 0.9 if fl.get("fake") else 0.0
        hold = max(1.15, len(say) / audio.SR + 0.45)
        reveal = t + build + finish
        seg = dict(idx=i, key=fl["key"], name=fl.get("name") or flags.display_name(fl["key"]),
                   start=t, build=build, finish=finish, reveal=reveal, real_at=reveal + fake_delay,
                   end=reveal + max(hold, fake_delay + 1.0),
                   say=say, line=fl["say"], cue=fl.get("cue"), cols=fl.get("cols"),
                   badge=fl.get("badge"), fake=fl.get("fake"))
        if fl.get("cue"):
            seg["cue_audio"] = audio.tts(fl["cue"], cache)
        segs.append(seg)
        t = seg["end"]
    outro_start = t
    total = t + len(vo["outro"]) / audio.SR + spec.get("outro_tail", 1.0)
    return vo, segs, outro_start, total


def render(spec_path, preview=False):
    spec = json.load(open(spec_path))
    vid = spec["id"]
    st = styles.STYLES[spec["style"]]
    out_dir = os.path.join(ROOT, "RENDERS")
    os.makedirs(out_dir, exist_ok=True)
    cache = os.path.join(ROOT, "ASSETS", "tts_cache")
    vo, segs, outro_start, total = build_timeline(spec, cache)
    rng = random.Random(spec.get("seed", 1))
    nprng = np.random.default_rng(spec.get("seed", 1))

    bg = make_background(spec)
    f_small = font("black", 62)
    f_count = font("bold", 40)

    # pre-compute per-flag boards
    boards = []
    for seg in segs:
        img = flags.load(seg["key"])
        cols, rows, g = flags.grid(img, spec.get("cols", 28) if not seg.get("cols") else seg["cols"])
        cell, bw, bh, x0, y0 = board_geometry(cols, rows)
        backing = st.backing(bw, bh, cols, rows, cell)
        cache_spr = {}
        sprites = {}
        for y in range(rows):
            for x in range(cols):
                c = g[y][x]
                if c is None:
                    sprites[(x, y)] = None
                elif st.key == "notes":
                    sprites[(x, y)] = st.sprite(c, cell, rng)  # every note rotated differently
                else:
                    if c not in cache_spr:
                        cache_spr[c] = st.sprite(c, cell, rng)
                    sprites[(x, y)] = cache_spr[c]
        melted = {}
        if st.key == "beads":
            mc = {}
            for (x, y), spr in sprites.items():
                c = g[y][x]
                if spr is None:
                    continue
                if c not in mc:
                    mc[c] = st.sprite(c, cell, rng, melt=1.0)
                melted[(x, y)] = mc[c]
        order = [p for p in st.order(cols, rows, rng) if sprites[p] is not None]
        frame = frame_card(bw, bh)
        nframes_build = int(seg["build"] * FPS)
        af = st.anim_frames
        span = max(1, nframes_build - af)
        start_f = int(seg["start"] * FPS)
        pre = int(span * 0.4) if seg["idx"] == 0 else 0  # first frame already shows progress (hook)
        starts = {}
        for i, p in enumerate(order):
            starts[p] = start_f - pre + int(i * (span + pre) / len(order))
        boards.append(dict(seg=seg, cols=cols, rows=rows, cell=cell, bw=bw, bh=bh, x0=x0, y0=y0, backing=backing,
                           sprites=sprites, melted=melted, order=order, starts=starts, frame=frame,
                           label=name_label(seg["key"], seg["name"]),
                           fake_label=fake_label(seg["fake"]) if seg.get("fake") else None))

    # ---------------- audio
    mix = audio.Mixer(total)
    mix.add_voice(vo["intro"], 0.12)
    for b in boards:
        seg = b["seg"]
        # landing sounds, thinned so it stays a pleasant patter rather than noise
        lands = sorted(s + st.anim_frames for s in b["starts"].values())
        last = -1e9
        for lf in lands:
            tt = lf / FPS
            if tt - last >= 1 / 13 and tt >= 0:
                mix.add_fx(audio.sfx(st.sfx, nprng, pitch=nprng.uniform(0.85, 1.2)), tt, 0.55)
                last = tt
        if seg.get("cue_audio") is not None and seg["idx"] > 0:
            mix.add_voice(seg["cue_audio"], seg["start"] + 0.25)
        for k in range(1, int(seg["build"])):
            mix.add_fx(audio.sfx("tick", nprng), seg["start"] + k, 1.0)
        if seg["finish"]:
            mix.add_fx(audio.sfx("sizzle", nprng), seg["start"] + seg["build"], 0.9)
        if seg.get("fake"):
            mix.add_fx(audio.sfx("buzz", nprng), seg["reveal"] + 0.45, 0.8)
        mix.add_fx(audio.sfx("ding", nprng, pitch=1.0 + 0.03 * seg["idx"]), seg["real_at"], 0.7)
        if spec.get("confetti"):
            mix.add_fx(audio.sfx("pop", nprng), seg["real_at"] + 0.02, 0.5)
        mix.add_voice(seg["say"], seg["reveal"] + 0.12)
        if seg["idx"] > 0:
            mix.add_fx(audio.sfx("whoosh", nprng), seg["start"] - 0.12, 0.8)
    mix.add_fx(audio.sfx("pop", nprng), outro_start, 0.8)
    mix.add_voice(vo["outro"], outro_start + 0.2)
    wav = os.path.join(out_dir, vid + ".wav")
    mix.render(audio.music(total, seed=spec.get("seed", 1), bpm=spec.get("bpm", 112), key=spec.get("music_key", 60)), wav)

    # ---------------- video
    nfr = int(total * FPS)
    tmp_v = os.path.join(out_dir, vid + ".video.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast" if preview else "medium",
                           "-crf", "28" if preview else "17", "-pix_fmt", "yuv420p", tmp_v], stdin=subprocess.PIPE)
    placed_layer = None
    placed_set = set()
    cur = -1
    n = len(boards)
    for fi in range(nfr):
        t = fi / FPS
        # which board is active
        bi = 0
        for i, b in enumerate(boards):
            if t >= b["seg"]["start"] - 1e-6:
                bi = i
        b = boards[bi]
        seg = b["seg"]
        if bi != cur:
            cur = bi
            placed_layer = b["backing"].copy()
            placed_set = set()
        canvas = bg.copy()
        d = ImageDraw.Draw(canvas)
        # counter
        if spec.get("progress_dots"):
            draw_progress(canvas, d, seg, n, t, spec)
        else:
            txt = f"FLAG {seg['idx'] + 1} OF {n}" if seg["idx"] < n - 1 else "FINAL FLAG"
            tw = d.textlength(txt, font=f_count)
            d.text(((W - tw) / 2, 540), txt, font=f_count, fill=BRAND["ink"])
        # transition slide-in for boards after the first
        slide = 0
        if seg["idx"] > 0:
            k = (t - seg["start"]) / 0.28
            if k < 1:
                slide = int((1 - ease_in_out(k)) * W)
        # commit finished cells to the persistent layer
        for p in b["order"]:
            if p in placed_set:
                continue
            if fi >= b["starts"][p] + st.anim_frames:
                sp = b["sprites"][p]
                o = (sp.size[0] - b["cell"]) // 2
                x, y = p[0] * b["cell"] - o, p[1] * b["cell"] - o
                tmpl = Image.new("RGBA", placed_layer.size, (0, 0, 0, 0))
                tmpl.paste(sp, (x, y), sp)
                placed_layer.alpha_composite(tmpl) if o else placed_layer.alpha_composite(sp, (x, y))
                placed_set.add(p)
        layer = placed_layer
        # bead ironing pass: sheen sweeps across and melts beads
        if seg["finish"] and t >= seg["start"] + seg["build"]:
            k = min(1, (t - seg["start"] - seg["build"]) / seg["finish"])
            sweep = k * (b["cols"] + 4) - 2
            layer = b["backing"].copy()
            for p in b["order"]:
                sp = b["melted"][p] if p[0] < sweep else b["sprites"][p]
                layer.alpha_composite(sp, (p[0] * b["cell"], p[1] * b["cell"]))
            if k < 1:
                sx = int(sweep * b["cell"])
                sheen = Image.new("RGBA", layer.size, (0, 0, 0, 0))
                ImageDraw.Draw(sheen).rectangle([sx - 30, 0, sx + 30, layer.size[1]], fill=(255, 255, 255, 70))
                layer.alpha_composite(sheen.filter(ImageFilter.GaussianBlur(18)))
            else:
                placed_layer = layer
        bx, by = b["x0"] + slide, b["y0"]
        canvas.alpha_composite(b["frame"], (bx - 18 - 40, by - 18 - 40)) if bx - 58 >= 0 else canvas.paste(b["frame"], (bx - 58, by - 58), b["frame"])
        canvas.paste(layer, (bx, by), layer)
        # in-flight cells
        for p in b["order"]:
            s0 = b["starts"][p]
            if s0 <= fi < s0 + st.anim_frames:
                tt = (fi - s0) / st.anim_frames
                dx, dy, sc, rot, al = st.anim(tt)
                sp = b["sprites"][p]
                sz = max(2, int(sp.size[0] * sc))
                s2 = sp.resize((sz, sz), Image.BILINEAR)
                if rot:
                    s2 = s2.rotate(rot, resample=Image.BILINEAR, expand=False)
                if al < 1:
                    a = s2.getchannel("A").point(lambda v: int(v * al))
                    s2.putalpha(a)
                cx = bx + int((p[0] + 0.5 + dx) * b["cell"]) - sz // 2
                cy = by + int((p[1] + 0.5 + dy) * b["cell"]) - sz // 2
                canvas.paste(s2, (cx, cy), s2)
        # timer bar
        ty = b["y0"] + b["bh"] + 60
        prog = min(1, max(0, (t - seg["start"]) / seg["build"]))
        if t < seg["reveal"]:
            d.rounded_rectangle([140 + slide, ty, 940 + slide, ty + 26], radius=13, fill=(232, 218, 196))
            d.rounded_rectangle([140 + slide, ty, 140 + slide + max(26, int(800 * prog)), ty + 26], radius=13, fill=BRAND["sun"])
            if prog < 1 and spec.get("countdown"):
                q = f"GUESS!  {max(1, math.ceil(seg['build'] - (t - seg['start'])))}"
            else:
                q = "GUESS!" if prog < 1 else "IRONING..." if seg["finish"] else ""
            qw = d.textlength(q, font=f_small)
            d.text(((W - qw) / 2 + slide, ty + 46), q, font=f_small, fill=BRAND["coral"])
        elif seg.get("fake") and t < seg["real_at"]:
            k = (t - seg["reveal"]) / 0.25
            sc = ease_out_back(min(1, k), 2.0) if k < 1 else 1.0
            lab = b["fake_label"]
            strike = min(1, max(0, (t - seg["reveal"] - 0.45) / 0.2))
            if sc > 0.02:
                lw, lh = max(2, int(lab.width * sc)), max(2, int(lab.height * sc))
                l2 = lab.resize((lw, lh), Image.BILINEAR)
                lx, ly = (W - lw) // 2, ty - 10 + (lab.height - lh) // 2
                canvas.paste(l2, (lx, ly), l2)
                if strike > 0:
                    d.line([(lx + 20, ly + lh // 2), (lx + 20 + int((lw - 40) * strike), ly + lh // 2)], fill=BRAND["coral"], width=16)
        else:
            k = (t - seg["real_at"]) / 0.3
            sc = ease_out_back(min(1, k), 2.0) if k < 1 else 1.0
            lab = b["label"]
            if spec.get("confetti"):  # behind the label so the name stays readable
                draw_confetti(d, t - seg["real_at"], (W // 2, ty + 60), seed=seg["idx"])
            if sc > 0.02:
                lw, lh = max(2, int(lab.width * sc)), max(2, int(lab.height * sc))
                l2 = lab.resize((lw, lh), Image.BILINEAR)
                canvas.paste(l2, ((W - lw) // 2, ty - 10 + (lab.height - lh) // 2), l2)
        # outro card
        if t >= outro_start:
            k = min(1, (t - outro_start) / 0.35)
            ov = Image.new("RGBA", (W, H), BRAND["ink"] + (int(170 * k),))
            canvas.alpha_composite(ov)
            sc = ease_out_back(k, 1.6)
            card = outro_card(spec)
            cw, ch = max(2, int(card.width * sc)), max(2, int(card.height * sc))
            c2 = card.resize((cw, ch), Image.BILINEAR)
            canvas.paste(c2, ((W - cw) // 2, 760 - ch // 2), c2)
        ff.stdin.write(canvas.convert("RGB").tobytes())
    ff.stdin.close()
    ff.wait()

    out = os.path.join(out_dir, vid + ".mp4")
    ln = loudnorm_filter(wav)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp_v, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-af", ln + ",alimiter=limit=0.79:level=false", "-ar", "48000", "-shortest", "-movflags", "+faststart", out], check=True)
    os.remove(tmp_v)
    os.remove(wav)
    tl = dict(id=vid, total=round(total, 2), outro_start=round(outro_start, 2),
              segments=[dict(key=s["key"], name=s["name"], start=round(s["start"], 2), reveal=round(s["reveal"], 2),
                             end=round(s["end"], 2), line=s["line"]) for s in segs])
    json.dump(tl, open(os.path.join(out_dir, vid + ".timeline.json"), "w"), indent=1)
    print("rendered", out, f"{total:.1f}s")
    return out


BADGE_COLORS = {"EASY": (31, 181, 168), "MEDIUM": (255, 194, 51), "HARD": (255, 90, 78),
                "SPEED ROUND": (124, 92, 255), "TRAP": (29, 35, 64)}


def draw_progress(canvas, d, seg, n, t, spec):
    """Row of n dots (done / current / upcoming; last one marked as the trap) plus a difficulty badge."""
    gap, r = 76, 21
    x0 = W / 2 - gap * (n - 1) / 2
    y = 505
    for i in range(n):
        cx = x0 + i * gap
        if i < seg["idx"] or (i == seg["idx"] and t >= seg.get("real_at", seg["reveal"])):
            d.ellipse([cx - r, y - r, cx + r, y + r], fill=BRAND["teal"])
            d.line([(cx - 10, y), (cx - 3, y + 8), (cx + 11, y - 8)], fill=(255, 255, 255), width=5)
        elif i == seg["idx"]:
            pul = 1 + 0.18 * math.sin(t * 9)
            rr = r * 1.25 * pul
            d.ellipse([cx - rr, y - rr, cx + rr, y + rr], fill=BRAND["sun"], outline=BRAND["ink"], width=4)
        else:
            d.ellipse([cx - r, y - r, cx + r, y + r], outline=BRAND["ink"], width=4, fill=BRAND["cream"])
        if i == n - 1 and spec.get("trap_last", True):
            fw = font("black", 32)
            d.text((cx - 6, y - 20), "!", font=fw, fill=BRAND["coral"] if i != seg["idx"] else BRAND["ink"])
    txt = seg.get("badge")
    if seg["idx"] == 0 and spec.get("hook_badge") and t < spec.get("hook_badge_secs", 2.0):
        txt = spec["hook_badge"]
    if txt:
        f = font("black", 46)
        col = BADGE_COLORS.get(txt, BRAND["ink"])
        tw = d.textlength(txt, font=f)
        bx, by = (W - tw) / 2, 552
        d.rounded_rectangle([bx - 28, by - 6, bx + tw + 28, by + 58], radius=32, fill=col)
        d.text((bx, by), txt, font=f, fill=(255, 255, 255) if col != BRAND["sun"] else BRAND["ink"])


def draw_confetti(d, dt, origin, seed=0, n=80, life=1.0):
    if dt < 0 or dt > life:
        return
    rng = random.Random(1000 + seed)
    cols = [BRAND["coral"], BRAND["sun"], BRAND["teal"], (124, 92, 255), (255, 255, 255)]
    a = 1 - dt / life
    for _ in range(n):
        ang = rng.uniform(math.pi * 1.05, math.pi * 1.95)
        sp = rng.uniform(800, 1700)
        vx, vy = math.cos(ang) * sp, math.sin(ang) * sp
        x = origin[0] + vx * dt
        y = origin[1] + vy * dt + 1500 * dt * dt
        sz = rng.uniform(14, 26) * (0.6 + 0.4 * a)
        c = rng.choice(cols)
        d.rounded_rectangle([x - sz / 2, y - sz / 3, x + sz / 2, y + sz / 3], radius=3, fill=c)


def fake_label(text):
    f = font("black", 88)
    tmp = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    tw = int(tmp.textlength(text, font=f))
    w, h = tw + 120, 150
    im = Image.new("RGBA", (w + 30, h + 30), (0, 0, 0, 0))
    dd = ImageDraw.Draw(im)
    dd.rounded_rectangle([8, 16, w + 8, h + 16], radius=75, fill=(0, 0, 0, 70))
    dd.rounded_rectangle([0, 0, w, h], radius=75, fill=(255, 236, 232), outline=BRAND["coral"], width=6)
    dd.text((60, (h - 104) // 2 + 4), text, font=f, fill=BRAND["coral"])
    return im


def loudnorm_filter(wav, I=-14, TP=-1.5, LRA=11):
    """Two-pass EBU R128 normalisation (YouTube plays back at ~-14 LUFS)."""
    err = subprocess.run(["ffmpeg", "-i", wav, "-af", f"loudnorm=I={I}:TP={TP}:LRA={LRA}:print_format=json", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = json.loads(err[err.rindex("{"):err.rindex("}") + 1])
    return (f"loudnorm=I={I}:TP={TP}:LRA={LRA}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
            f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")


_outro = {}


def outro_card(spec):
    if spec["id"] in _outro:
        return _outro[spec["id"]]
    w, h = 900, 560
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w, h], radius=48, fill=(255, 255, 255))
    d.rounded_rectangle([0, 0, w, 150], radius=48, fill=BRAND["sun"])
    d.rectangle([0, 100, w, 150], fill=BRAND["sun"])
    f1, f2, f3 = font("black", 76), font("black", 64), font("bold", 44)
    for txt, f, y, col in (("HOW MANY", f1, 28, BRAND["ink"]), ("DID YOU GET?", f2, 190, BRAND["ink"]),
                           (spec.get("outro_line1", "Comment your score"), f3, 300, BRAND["coral"]),
                           (spec.get("outro_line2", "out of %d" % len(spec["flags"])), f3, 360, BRAND["coral"])):
        tw = d.textlength(txt, font=f)
        d.text(((w - tw) / 2, y), txt, font=f, fill=col)
    nxt = spec.get("next_tease")
    if nxt:
        f4 = font("bold", 36)
        tw = d.textlength(nxt, font=f4)
        d.rounded_rectangle([(w - tw) / 2 - 24, 450, (w + tw) / 2 + 24, 512], radius=31, fill=BRAND["teal"])
        d.text(((w - tw) / 2, 458), nxt, font=f4, fill=(255, 255, 255))
    _outro[spec["id"]] = im
    return im


if __name__ == "__main__":
    render(sys.argv[1], preview="--preview" in sys.argv)
