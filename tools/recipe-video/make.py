#!/usr/bin/env python3
"""Build a vertical recipe video (1080x1920) from a recipe's photos: slow zoom on each
photo, animated text, progress bar, end card. No sound: add music when posting.

Usage:
    python3 tools/recipe-video/make.py            # renders the example recipe below
"""
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent / "out"
W, H, FPS = 1080, 1920, 30
BOLD = "/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf"
SEMI = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
WHITE, YELLOW, DARK = (255, 255, 255), (246, 183, 60), (24, 20, 16)
CROSSFADE = 0.45

PHOTOS = ROOT / "img" / "recipes"
RECIPE = {
    "slug": "peanut-butter-oat-protein-balls",
    "scenes": [
        {   # hook
            "photo": "peanut-butter-oat-protein-balls-step3.jpg", "seconds": 3.4,
            "zoom": (1.00, 1.14), "focus": (0.52, 0.42),
            "texts": [
                {"t": 0.15, "text": "4 INGREDIENTS.", "font": BOLD, "size": 118, "colour": YELLOW, "y": 1180},
                {"t": 0.55, "text": "NO BAKING.", "font": BOLD, "size": 118, "colour": WHITE, "y": 1310},
                {"t": 1.25, "text": "Peanut butter oat protein balls", "font": SEMI, "size": 50, "colour": WHITE, "y": 1480},
            ],
        },
        {   # ingredients
            "photo": "peanut-butter-oat-protein-balls-step1.jpg", "seconds": 4.8,
            "zoom": (1.12, 1.00), "focus": (0.45, 0.45),
            "texts": [
                {"t": 0.30, "text": "YOU NEED", "font": BOLD, "size": 64, "colour": YELLOW, "y": 1150},
                {"t": 0.80, "text": "1 cup old fashioned oats", "font": SEMI, "size": 56, "colour": WHITE, "y": 1260},
                {"t": 1.30, "text": "1/2 cup creamy peanut butter", "font": SEMI, "size": 56, "colour": WHITE, "y": 1350},
                {"t": 1.80, "text": "2 Tbsp whole flaxseed", "font": SEMI, "size": 56, "colour": WHITE, "y": 1440},
                {"t": 2.30, "text": "3 Tbsp honey", "font": SEMI, "size": 56, "colour": WHITE, "y": 1530},
            ],
        },
        {   # mix and roll
            "photo": "peanut-butter-oat-protein-balls-step2.jpg", "seconds": 4.6,
            "zoom": (1.00, 1.13), "focus": (0.50, 0.55),
            "texts": [
                {"t": 0.30, "text": "STEP 1", "font": BOLD, "size": 58, "colour": YELLOW, "y": 1200},
                {"t": 0.50, "text": "Stir everything in one bowl", "font": SEMI, "size": 60, "colour": WHITE, "y": 1290},
                {"t": 1.90, "text": "STEP 2", "font": BOLD, "size": 58, "colour": YELLOW, "y": 1420},
                {"t": 2.10, "text": "Roll 8 balls with damp hands", "font": SEMI, "size": 60, "colour": WHITE, "y": 1510},
            ],
        },
        {   # chill + end card
            "photo": "peanut-butter-oat-protein-balls-step3.jpg", "seconds": 5.2,
            "zoom": (1.16, 1.02), "focus": (0.52, 0.42),
            "texts": [
                {"t": 0.30, "text": "STEP 3", "font": BOLD, "size": 58, "colour": YELLOW, "y": 1140},
                {"t": 0.50, "text": "Chill 30 minutes. Done.", "font": SEMI, "size": 64, "colour": WHITE, "y": 1230},
                {"t": 2.20, "text": "FULL RECIPE", "font": BOLD, "size": 54, "colour": YELLOW, "y": 1420},
                {"t": 2.40, "text": "allsnackrecipes.com", "font": BOLD, "size": 84, "colour": WHITE, "y": 1500},
            ],
        },
    ],
}


def ease(x):
    x = min(1.0, max(0.0, x))
    return 1 - (1 - x) ** 3


def shade():
    """Dark gradient so white text stays readable over any photo."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    for y in range(H):
        bottom = ease((y - 820) / 700) * 205
        top = ease((260 - y) / 260) * 90
        draw.line([(0, y), (W, y)], fill=(*DARK, int(max(bottom, top))))
    return layer


def text_sprite(item):
    font = ImageFont.truetype(item["font"], item["size"])
    probe = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    left, top, right, bottom = probe.textbbox((0, 0), item["text"], font=font)
    if right - left > W - 120:
        raise SystemExit(f"Text too wide for the screen: {item['text']}")
    pad = 12
    sprite = Image.new("RGBA", (right - left + 2 * pad, bottom - top + 2 * pad), (0, 0, 0, 0))
    draw = ImageDraw.Draw(sprite)
    draw.text((pad - left + 3, pad - top + 4), item["text"], font=font, fill=(0, 0, 0, 120))
    draw.text((pad - left, pad - top), item["text"], font=font, fill=item["colour"])
    return sprite


def photo_frame(photo, zoom, focus):
    """Crop a 9:16 window out of the photo around the focus point, zoomed, and resize."""
    pw, ph = photo.size
    scale = max(W / pw, H / ph) * zoom
    cw, ch = W / scale, H / scale
    cx = min(max(focus[0] * pw, cw / 2), pw - cw / 2)
    cy = min(max(focus[1] * ph, ch / 2), ph - ch / 2)
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    return photo.resize((W, H), Image.BICUBIC, box=box)


def scene_frame(scene, t, overlay):
    progress = t / scene["seconds"]
    z0, z1 = scene["zoom"]
    frame = photo_frame(scene["image"], z0 + (z1 - z0) * progress, scene["focus"]).convert("RGBA")
    frame.alpha_composite(overlay)
    for item in scene["texts"]:
        k = ease((t - item["t"]) / 0.45)
        if k <= 0:
            continue
        sprite = item["sprite"]
        if k < 1:
            sprite = sprite.copy()
            sprite.putalpha(sprite.getchannel("A").point(lambda a: int(a * k)))
        x = (W - sprite.width) // 2
        frame.alpha_composite(sprite, (x, int(item["y"] + (1 - k) * 46)))
    return frame.convert("RGB")


def main():
    overlay = shade()
    scenes = RECIPE["scenes"]
    start = 0.0
    for scene in scenes:
        scene["image"] = Image.open(PHOTOS / scene["photo"]).convert("RGB")
        scene["start"] = start
        start += scene["seconds"] - CROSSFADE
        for item in scene["texts"]:
            item["sprite"] = text_sprite(item)
    total = start + CROSSFADE

    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"{RECIPE['slug']}.mp4"
    ffmpeg = subprocess.Popen(
        ["ffmpeg", "-loglevel", "error", "-y",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-preset", "medium", "-crf", "19",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(target)],
        stdin=subprocess.PIPE,
    )
    for n in range(int(total * FPS)):
        t = n / FPS
        frame = None
        for scene in scenes:
            local = t - scene["start"]
            if not 0 <= local < scene["seconds"]:
                continue
            current = scene_frame(scene, local, overlay)
            # the later scene fades in over the earlier one
            frame = current if frame is None else Image.blend(frame, current, local / CROSSFADE)
        draw = ImageDraw.Draw(frame)
        draw.rectangle((0, 0, W, 10), fill=(60, 52, 44))
        draw.rectangle((0, 0, int(W * t / total), 10), fill=YELLOW)
        ffmpeg.stdin.write(frame.tobytes())
    ffmpeg.stdin.close()
    if ffmpeg.wait() != 0:
        raise SystemExit("ffmpeg failed")
    print(f"{target}  ({total:.1f} s)")


if __name__ == "__main__":
    main()
