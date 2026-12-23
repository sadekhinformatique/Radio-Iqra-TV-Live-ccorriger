"""Génère les icônes de la PWA à partir de l'icône provisoire de l'application.

Aucun logo officiel n'est fourni (B-03) : on décline uniquement l'icône provisoire
déjà générée, sans rien inventer de nouveau.

Exécution : python scripts/build-pwa-icons.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "images" / "icon.png"
ICONS_DIR = ROOT / "public" / "icons"
FAVICON = ROOT / "assets" / "images" / "favicon.png"

BACKGROUND = (7, 61, 50, 255)  # #073D32

SIZES = {
    "icon-192.png": (192, False),
    "icon-512.png": (512, False),
    "maskable-512.png": (512, True),
    "apple-touch-icon.png": (180, False),
}


def build() -> None:
    if not SOURCE.exists():
        raise SystemExit(f"Icône source absente : {SOURCE}")
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    source = Image.open(SOURCE).convert("RGBA")

    for name, (size, maskable) in SIZES.items():
        if maskable:
            # Zone sûre maskable : 80 % de l'icône sur fond vert profond.
            canvas = Image.new("RGBA", (size, size), BACKGROUND)
            inner = int(size * 0.8)
            icon = source.resize((inner, inner), Image.LANCZOS)
            offset = (size - inner) // 2
            canvas.alpha_composite(icon, (offset, offset))
            result = canvas
        else:
            result = source.resize((size, size), Image.LANCZOS)
        if name == "apple-touch-icon.png":
            # iOS ignore la transparence : aplat sur le vert de marque.
            flat = Image.new("RGBA", result.size, BACKGROUND)
            flat.alpha_composite(result)
            result = flat
        result.save(ICONS_DIR / name, optimize=True)

    favicon = source.resize((48, 48), Image.LANCZOS)
    favicon.save(FAVICON, optimize=True)
    print(f"{len(SIZES)} icônes PWA + favicon générées dans {ICONS_DIR}")


if __name__ == "__main__":
    build()
