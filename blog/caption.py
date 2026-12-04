#!/usr/bin/env python3
"""Burn HeyGen's caption timings into a 9:16 clip, inside the social safe zone.

Steven 2026-12-04: the clips go to 7-8 platforms, so captions must sit where no app's buttons, captions or
profile row cover them. Safe zone used (720x1280 frame): clear of the top 14% (status/search bars), the bottom
~35% (TikTok/Reels/Shorts caption + username + music rows) and the right ~15% (like/comment/share rail).
Captions are centred a little left of middle, about 58% down the frame.

usage: python3 blog/caption.py in.mp4 captions.srt out.mp4
"""
import re, subprocess, sys, tempfile, pathlib
from PIL import Image, ImageDraw, ImageFont

W, H = 720, 1280
CX = 330             # centre x, nudged left of the right-hand button rail
CY = int(H * 0.58)   # centre y, above the bottom caption/username zone
MAXW = 500           # text box width (x 80..580), clear of the right rail
SIZE = 50
FONTS = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/Library/Fonts/Arial Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/dejavu/DejaVuSans-Bold.ttf"]


def font():
    for f in FONTS:
        if pathlib.Path(f).exists(): return ImageFont.truetype(f, SIZE)
    sys.exit("caption: no bold font found")


def ts(t):
    h, m, s = t.replace(",", ".").split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def cues(srt):
    out = []
    for block in re.split(r"\n\s*\n", open(srt, encoding="utf-8").read().strip()):
        lines = block.strip().splitlines()
        if len(lines) >= 3 and "-->" in lines[1]:
            a, b = [ts(x.strip()) for x in lines[1].split("-->")]
            out.append((a, b, " ".join(lines[2:]).strip()))
    return out


def wrap(text, f, d):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= MAXW or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def card(text, f, path):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    lines = wrap(text, f, d); lh = int(SIZE * 1.2); top = CY - lh * len(lines) // 2
    for i, ln in enumerate(lines):
        x = CX - d.textlength(ln, font=f) / 2
        d.text((x, top + i * lh), ln, font=f, fill="white", stroke_width=5, stroke_fill="black")
    img.save(path)


def main(src, srt, dst):
    f, cs = font(), cues(srt)
    tmp = pathlib.Path(tempfile.mkdtemp())
    args, chain, last = ["ffmpeg", "-y", "-loglevel", "error", "-i", src], [], "[0:v]"
    for i, (a, b, t) in enumerate(cs):
        p = tmp / f"c{i}.png"; card(t, f, p); args += ["-i", str(p)]
        out = f"[v{i}]"
        chain.append(f"{last}[{i+1}:v]overlay=0:0:enable='between(t,{a:.3f},{b:.3f})'{out}"); last = out
    args += ["-filter_complex", ";".join(chain), "-map", last, "-map", "0:a?", "-c:v", "libx264", "-crf", "23",
             "-preset", "slow", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", dst]
    subprocess.run(args, check=True)


if __name__ == "__main__":
    main(*sys.argv[1:4])
