#!/usr/bin/env python3
"""Turn short texts into vertical videos (1080x1920) where the lines fade in one by one.

Usage:
    python3 tools/text-videos/make.py                 # every text in texts.json
    python3 tools/text-videos/make.py --only 3        # just text number 3
    python3 tools/text-videos/make.py --out my-folder

The videos have no sound: add a track from the platform's own music library when posting.
"""
import argparse
import json
import random
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
W, H, FPS = 1080, 1920, 30
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
SERIF_ITALIC = "/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf"

PAPER = (243, 236, 224)
INK = (58, 46, 38)
ACCENT = (176, 92, 50)

FADE = 0.7        # seconds a line takes to appear
GAP = 1.5         # seconds between two lines
LEAD_IN = 0.5     # empty paper before the first line
HOLD = 3.0        # full text stays on screen at the end


def paper_background(seed):
    """Warm paper: flat colour, soft grain, darker corners."""
    rng = random.Random(seed)
    small = Image.new("L", (W // 4, H // 4))
    small.putdata([rng.randint(0, 255) for _ in range(small.width * small.height)])
    grain = small.resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2))
    base = Image.new("RGB", (W, H), PAPER)
    dark = Image.new("RGB", (W, H), tuple(int(c * 0.9) for c in PAPER))
    base = Image.composite(base, dark, grain.point(lambda v: 150 + v * 105 // 255))

    vignette = Image.new("L", (W, H), 0)
    ImageDraw.Draw(vignette).ellipse((-W * 0.35, -H * 0.2, W * 1.35, H * 1.2), fill=255)
    vignette = vignette.filter(ImageFilter.GaussianBlur(220))
    edge = Image.new("RGB", (W, H), tuple(int(c * 0.72) for c in PAPER))
    return Image.composite(base, edge, vignette)


def wrap(draw, text, font, max_width):
    lines, current = [], ""
    for word in text.split():
        trial = f"{current} {word}".strip()
        if draw.textlength(trial, font=font) <= max_width or not current:
            current = trial
        else:
            lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def layout(blocks, signature, size):
    """Return the drawing instructions for each block, or None if the text is too tall."""
    probe = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    font = ImageFont.truetype(SERIF, size)
    sig_font = ImageFont.truetype(SERIF_ITALIC, int(size * 0.72))
    line_h = int(size * 1.42)
    max_w = W - 2 * 130

    placed, y = [], 0
    for block in blocks:
        rows = wrap(probe, block, font, max_w)
        placed.append((rows, font, INK, y, line_h))
        y += len(rows) * line_h + int(size * 0.75)
    y += int(size * 0.2)
    placed.append(([f"— {signature}"], sig_font, ACCENT, y, line_h))
    total = y + line_h
    if total > H - 2 * 330:
        return None
    top = (H - total) // 2
    return [(rows, f, colour, top + y0, lh) for rows, f, colour, y0, lh in placed]


def render_states(blocks, signature, seed):
    """One picture per step: empty paper, then paper with 1 block, 2 blocks, ..."""
    placed = None
    for size in range(68, 36, -4):
        placed = layout(blocks, signature, size)
        if placed:
            break
    if not placed:
        raise SystemExit(f"Text too long to fit on screen: {blocks[0][:40]}...")

    states = [paper_background(seed)]
    for rows, font, colour, y, line_h in placed:
        frame = states[-1].copy()
        draw = ImageDraw.Draw(frame)
        for i, row in enumerate(rows):
            x = (W - draw.textlength(row, font=font)) // 2
            draw.text((x, y + i * line_h), row, font=font, fill=colour)
        states.append(frame)
    return states


def write_video(states, path):
    steps = len(states) - 1
    duration = LEAD_IN + (steps - 1) * GAP + FADE + HOLD
    ffmpeg = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-y",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-preset", "medium", "-crf", "20",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(path)],
        stdin=subprocess.PIPE,
    )
    for n in range(int(duration * FPS)):
        t = n / FPS - LEAD_IN
        step = min(steps - 1, max(0, int(t // GAP)))
        alpha = min(1.0, max(0.0, (t - step * GAP) / FADE))
        frame = Image.blend(states[step], states[step + 1], alpha)
        ffmpeg.stdin.write(frame.tobytes())
    ffmpeg.stdin.close()
    if ffmpeg.wait() != 0:
        raise SystemExit(f"ffmpeg failed on {path}")
    return duration


def main():
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--texts", default=HERE / "texts.json", type=Path)
    parser.add_argument("--out", default=HERE / "out", type=Path)
    parser.add_argument("--only", type=int, help="number of the single text to render (1 = first)")
    args = parser.parse_args()

    data = json.loads(args.texts.read_text(encoding="utf-8"))
    args.out.mkdir(parents=True, exist_ok=True)
    for number, blocks in enumerate(data["texts"], start=1):
        if args.only and number != args.only:
            continue
        states = render_states(blocks, data["signature"], seed=number)
        target = args.out / f"text-{number:02d}.mp4"
        seconds = write_video(states, target)
        states[-1].save(args.out / f"text-{number:02d}.jpg", quality=92)
        print(f"{target}  ({seconds:.1f} s)")


if __name__ == "__main__":
    main()
