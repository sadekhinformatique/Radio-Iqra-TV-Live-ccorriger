"""Sous-ensemble local de Material Symbols Outlined (Apache 2.0).

Source unique : la police variable officielle `MaterialSymbolsOutlined[FILL,GRAD,opsz,wght].ttf`
et sa table de codepoints, téléchargées depuis
https://github.com/google/material-design-icons/tree/master/variablefont

Usage :
    python scripts/build-icons.py <chemin_vers_ttf_source>

Produit :
    assets/fonts/MaterialSymbolsOutlined.ttf      (police sous-ensemblée, glyphes utilisés uniquement)
    src/ui/icon-codepoints.ts                      (table nom -> point de code)
"""

from __future__ import annotations

import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CODEPOINTS = ROOT / "scripts" / "vendor" / "material-symbols-codepoints.txt"
OUT_FONT = ROOT / "assets" / "fonts" / "MaterialSymbolsOutlined.ttf"
OUT_TS = ROOT / "src" / "ui" / "icon-codepoints.ts"

# Liste exhaustive des icônes utilisées par l'application (toute nouvelle icône doit être ajoutée ici).
ICONS = [
    # Navigation
    "radio", "library_music", "mosque", "explore", "menu",
    "arrow_back", "arrow_forward", "chevron_right", "chevron_left",
    "expand_less", "expand_more", "close", "check", "info", "share",
    "search", "more_vert", "open_in_full", "translate", "language",
    "settings", "dark_mode", "light_mode", "brightness_auto", "home",
    # Audio / lecteur
    "play_arrow", "pause", "graphic_eq", "podcasts", "sync", "hourglass_top",
    "wifi", "wifi_off", "pause_circle", "error_outline", "refresh", "volume_up",
    "volume_down", "volume_off", "headphones", "replay", "stop", "timer",
    "equalizer", "play_circle", "queue_music", "live_tv", "sensors", "cell_tower",
    # Émissions / favoris / téléchargements
    "favorite", "favorite_border", "download", "download_done", "delete",
    "delete_outline", "delete_forever", "offline_pin", "cloud_off", "cloud_download",
    "download_for_offline", "history", "schedule", "calendar_today", "article",
    "description", "book", "menu_book", "auto_stories", "campaign", "format_quote",
    "folder_open", "segment", "sort", "filter_list", "tune", "edit",
    # Prière / alertes
    "notifications", "notifications_active", "notifications_off", "alarm",
    "add_alert", "edit_notifications", "nights_stay", "wb_twilight",
    # Localisation / Qibla
    "public", "place", "location_on", "my_location", "gps_fixed", "near_me",
    "navigation", "compass_calibration", "assistant_navigation", "north",
    "share_location", "wrong_location", "screen_rotation", "swipe", "vibration",
    "touch_app", "visibility", "lock",
    # Contact / infos / confidentialité
    "mail", "email", "phone", "call", "contact_page", "perm_contact_calendar",
    "contact_phone", "open_in_new", "link", "link_off", "verified_user", "shield",
    "privacy_tip", "policy", "gavel", "storage", "smartphone", "cleaning_services",
    "cloud", "cloud_done", "sync_problem", "system_update_alt", "star",
    "star_border", "star_half", "circle", "radio_button_checked",
    "radio_button_unchecked", "check_circle", "cancel", "warning", "help",
    "help_outline", "record_voice_over", "support_agent", "forum",
]


def load_codepoints() -> dict[str, int]:
    table: dict[str, int] = {}
    for line in CODEPOINTS.read_text(encoding="utf-8").splitlines():
        parts = line.split()
        if len(parts) == 2:
            table[parts[0]] = int(parts[1], 16)
    return table


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 2
    source = pathlib.Path(sys.argv[1])
    if not source.is_file():
        print(f"Police source introuvable : {source}")
        return 2

    table = load_codepoints()
    missing = [name for name in ICONS if name not in table]
    if missing:
        print("Icônes absentes de la table officielle :", ", ".join(missing))
        return 1

    unique = sorted(dict.fromkeys(ICONS))
    codepoints = [table[name] for name in unique]
    OUT_FONT.parent.mkdir(parents=True, exist_ok=True)
    OUT_TS.parent.mkdir(parents=True, exist_ok=True)

    unicodes = ",".join(f"U+{cp:04X}" for cp in codepoints)
    cmd = [
        sys.executable, "-m", "fontTools.subset", str(source),
        f"--unicodes={unicodes}",
        f"--output-file={OUT_FONT}",
        "--layout-features=",
        "--no-hinting",
        "--desubroutinize",
        "--name-IDs=1,2,3,4,5,6",
        "--notdef-outline",
    ]
    subprocess.run(cmd, check=True)

    lines = [
        "// Fichier généré par scripts/build-icons.py — ne pas modifier à la main.",
        "// Material Symbols Outlined (Google, Apache License 2.0) : sous-ensemble local.",
        "",
        "export const ICON_CODEPOINTS = {",
    ]
    for name in unique:
        lines.append(f"  {name}: 0x{table[name]:X},")
    lines += ["} as const;", "", "export type IconName = keyof typeof ICON_CODEPOINTS;", ""]
    OUT_TS.write_text("\n".join(lines), encoding="utf-8")

    print(f"{len(unique)} icônes -> {OUT_FONT.relative_to(ROOT)} ({OUT_FONT.stat().st_size} octets)")
    print(f"table TS -> {OUT_TS.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
