"""Quality-control helpers.

python3 -m remix.qc RENDERS/S001_bricks.mp4
  -> RENDERS/qc/<id>_sheet.jpg   frames at hook + every build/reveal + outro, with Shorts UI safe-zone overlay
  -> RENDERS/qc/<id>_qc.json     duration, resolution, fps, loudness (LUFS), true peak, A/V drift
"""
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw

from .brand import font


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,duration",
                          "-of", "json", path], capture_output=True, text=True).stdout
    return json.loads(out)["streams"]


def loudness(path):
    err = subprocess.run(["ffmpeg", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", err)
    tp = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)
    return float(i[-1]) if i else None, float(tp[-1]) if tp else None


def frame_at(path, t):
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1", "-f", "image2pipe",
                        "-vcodec", "png", "-"], capture_output=True).stdout
    import io
    return Image.open(io.BytesIO(p)).convert("RGB")


def safe_overlay(im):
    """Approximate Shorts player chrome: bottom caption/channel area and right action column."""
    o = im.copy().convert("RGBA")
    ov = Image.new("RGBA", o.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    w, h = o.size
    d.rectangle([0, int(h * 0.80), w, h], fill=(255, 0, 0, 60))               # title / channel / audio row
    d.rectangle([int(w * 0.86), int(h * 0.52), w, int(h * 0.80)], fill=(255, 0, 0, 60))  # like/comment/share column
    d.rectangle([0, 0, w, int(h * 0.07)], fill=(255, 0, 0, 40))                 # top bar
    o.alpha_composite(ov)
    return o.convert("RGB")


def run(path):
    vid = os.path.splitext(os.path.basename(path))[0]
    qc_dir = os.path.join(os.path.dirname(path), "qc")
    os.makedirs(qc_dir, exist_ok=True)
    tl = json.load(open(os.path.join(os.path.dirname(path), vid + ".timeline.json")))
    times = [("first frame", 0.0), ("1.5s", 1.5), ("3.0s", 3.0)]
    for s in tl["segments"]:
        times.append((f"{s['name']} mid-build", (s["start"] + s["reveal"]) / 2))
        times.append((f"{s['name']} reveal", s["reveal"] + 0.5))
    times.append(("outro", tl["outro_start"] + 0.8))
    times.append(("last frame", tl["total"] - 0.3))
    thumbs = []
    for label, t in times:
        f = safe_overlay(frame_at(path, t)).resize((270, 480))
        thumbs.append((label, t, f))
    cols = 7
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 280, rows * 520), "white")
    d = ImageDraw.Draw(sheet)
    fnt = font("bold", 16)
    for i, (label, t, f) in enumerate(thumbs):
        x, y = (i % cols) * 280 + 5, (i // cols) * 520 + 5
        sheet.paste(f, (x, y))
        d.text((x, y + 484), f"{t:5.2f}s {label}"[:34], font=fnt, fill="black")
    sp = os.path.join(qc_dir, vid + "_sheet.jpg")
    sheet.save(sp, quality=88)
    st = probe(path)
    lufs, tp = loudness(path)
    v = [s for s in st if s["codec_type"] == "video"][0]
    a = [s for s in st if s["codec_type"] == "audio"][0]
    rep = dict(id=vid, width=v["width"], height=v["height"], fps=v["r_frame_rate"], video_s=float(v["duration"]),
               audio_s=float(a["duration"]), av_drift_s=round(abs(float(v["duration"]) - float(a["duration"])), 3),
               integrated_lufs=lufs, true_peak_dbfs=tp, sheet=sp)
    json.dump(rep, open(os.path.join(qc_dir, vid + "_qc.json"), "w"), indent=1)
    print(json.dumps(rep, indent=1))
    return rep


if __name__ == "__main__":
    for p in sys.argv[1:]:
        run(p)
