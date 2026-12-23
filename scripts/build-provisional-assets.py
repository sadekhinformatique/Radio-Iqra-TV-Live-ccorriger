"""Génère les icônes provisoires neutres (mot-symbole typographique + motif).

Aucun logo officiel n'a été fourni (BLOCAGES B-03) : ces visuels sont des
placeholders remplaçables, purement typographiques, sans emblème inventé.

Usage : python scripts/build-provisional-assets.py
"""

from __future__ import annotations

import math
import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / "assets" / "fonts"
OUT = ROOT / "assets" / "images"

VERT_PROFOND = (7, 61, 50, 255)  # #073D32
OR = (201, 164, 76, 255)  # #C9A44C
BLANC_CASSE = (245, 244, 239, 255)  # #F5F4EF


def rotated_square(cx: float, cy: float, half: float, angle_deg: float) -> list[tuple[float, float]]:
    angle = math.radians(angle_deg)
    points = []
    for dx, dy in ((-half, -half), (half, -half), (half, half), (-half, half)):
        x = cx + dx * math.cos(angle) - dy * math.sin(angle)
        y = cy + dx * math.sin(angle) + dy * math.cos(angle)
        points.append((x, y))
    return points


def draw_mark(image: Image.Image, cx: float, cy: float, scale: float, *, with_text: bool = True) -> None:
    """Dessine le motif octogonal doré et le mot-symbole « IQRA »."""
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    stroke = max(2, int(round(5 * scale)))
    gold_line = (201, 164, 76, 150)

    r = 330 * scale
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), outline=gold_line, width=stroke)
    half = 235 * scale
    draw.polygon(rotated_square(cx, cy, half, 0), outline=gold_line, width=stroke)
    draw.polygon(rotated_square(cx, cy, half, 45), outline=gold_line, width=stroke)

    if with_text:
        title_font = ImageFont.truetype(str(FONTS / "CrimsonPro_700Bold.ttf"), int(round(250 * scale)))
        label_font = ImageFont.truetype(str(FONTS / "PTSans_700Bold.ttf"), int(round(58 * scale)))
        title = "IQRA"
        title_box = draw.textbbox((0, 0), title, font=title_font)
        title_w = title_box[2] - title_box[0]
        title_h = title_box[3] - title_box[1]
        draw.text(
            (cx - title_w / 2 - title_box[0], cy - title_h / 2 - title_box[1] - 18 * scale),
            title,
            font=title_font,
            fill=OR,
        )
        label = "RADIO BF"
        label_box = draw.textbbox((0, 0), label, font=label_font)
        label_w = label_box[2] - label_box[0]
        label_h = label_box[3] - label_box[1]
        draw.text(
            (cx - label_w / 2 - label_box[0], cy + title_h / 2 - label_box[1] + 22 * scale),
            label,
            font=label_font,
            fill=BLANC_CASSE,
        )

    image.alpha_composite(overlay)


def make_icon() -> Image.Image:
    size = 1024
    image = Image.new("RGBA", (size, size), VERT_PROFOND)
    draw_mark(image, size / 2, size / 2, 1.0, with_text=True)
    return image.convert("RGB")


def make_mark_transparent(canvas_size: int, mark_scale: float) -> Image.Image:
    image = Image.new("RGBA", (canvas_size, canvas_size), (7, 61, 50, 0))
    draw_mark(image, canvas_size / 2, canvas_size / 2, mark_scale, with_text=True)
    return image


def make_notification_icon() -> Image.Image:
    size = 96
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype(str(FONTS / "MaterialSymbolsOutlined.ttf"), 76)
    glyph = "\ue03e"  # « radio » Material Symbols Outlined
    box = draw.textbbox((0, 0), glyph, font=font)
    w = box[2] - box[0]
    h = box[3] - box[1]
    draw.text(((size - w) / 2 - box[0], (size - h) / 2 - box[1]), glyph, font=font, fill=(255, 255, 255, 255))
    return image


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)

    icon = make_icon()
    icon.save(OUT / "icon.png", optimize=True)

    # Android adaptive icon : fond transparent, marque dans la zone sûre centrale.
    adaptive = Image.new("RGBA", (1024, 1024), (0, 0, 0, 0))
    draw_mark(adaptive, 512, 512, 0.72, with_text=True)
    adaptive.save(OUT / "adaptive-icon.png", optimize=True)

    # Splash : marque seule, l'expo-splash-screen applique le fond vert profond.
    splash = make_mark_transparent(1024, 0.9)
    splash.save(OUT / "splash-icon.png", optimize=True)

    make_notification_icon().save(OUT / "notification-icon.png", optimize=True)

    for name in ("icon.png", "adaptive-icon.png", "splash-icon.png", "notification-icon.png"):
        path = OUT / name
        with Image.open(path) as img:
            print(f"{name}: {img.size[0]}x{img.size[1]} {img.mode} {path.stat().st_size} octets")


if __name__ == "__main__":
    main()
