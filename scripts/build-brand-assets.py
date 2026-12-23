"""Décline le logo officiel RADIO IQRA BF en icône, icône adaptative et splash.

Source : assets/images/logo-official.png (logo fourni par la radio).
Aucun emblème n'est inventé : seule la découpe du fond blanc est faite.
Exécution : python scripts/build-brand-assets.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "images" / "logo-official.png"
IMAGES = ROOT / "assets" / "images"

BACKGROUND = (7, 61, 50, 255)  # #073D32


def transparent_logo() -> Image.Image:
    logo = Image.open(SOURCE).convert("RGBA")
    width, height = logo.size
    for corner in ((0, 0), (width - 1, 0), (0, height - 1), (width - 1, height - 1)):
        ImageDraw.floodfill(logo, corner, (0, 0, 0, 0), thresh=48)
    bbox = logo.getbbox()
    if bbox:
        logo = logo.crop(bbox)
    side = max(logo.size)
    square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    square.alpha_composite(logo, ((side - logo.width) // 2, (side - logo.height) // 2))
    return square


def on_background(logo: Image.Image, size: int, ratio: float, background: tuple | None) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), background or (0, 0, 0, 0))
    inner = int(size * ratio)
    icon = logo.resize((inner, inner), Image.LANCZOS)
    offset = (size - inner) // 2
    canvas.alpha_composite(icon, (offset, offset))
    return canvas


def build() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Logo officiel absent : {SOURCE}")
    logo = transparent_logo()

    logo.save(IMAGES / "logo-official-transparent.png", optimize=True)
    on_background(logo, 1024, 0.86, BACKGROUND).convert("RGB").save(IMAGES / "icon.png", optimize=True)
    on_background(logo, 1024, 0.62, None).save(IMAGES / "adaptive-icon.png", optimize=True)
    on_background(logo, 1024, 0.52, None).save(IMAGES / "splash-icon.png", optimize=True)
    on_background(logo, 48, 0.92, BACKGROUND).convert("RGB").save(IMAGES / "favicon.png", optimize=True)
    print("Icône, icône adaptative, splash et favicon générés depuis le logo officiel.")


if __name__ == "__main__":
    build()
