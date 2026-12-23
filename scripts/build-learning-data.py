"""Construit les données d'apprentissage du Coran (texte arabe + traduction française).

Sources fournies par la radio dans un dossier local :
- Coran_arabe_htm/chapters/<n>.html : texte arabe, un <li> par verset ;
- coran-en-francais-Français.pdf : traduction française, numéros de verset en fin de texte ;
- verset-par-verset-Alafasy/<SSSVVV>.mp3 : audio arabe verset par verset ;
- coran-francais-verset-par-verset/<SSSVVV>.mp3 : audio français verset par verset ;
- Le-Coran-complet/<SSS>.ogg : audio de la sourate complète.

Sortie : assets/learning/quran.json et assets/learning/audio-manifest.json.
Aucune donnée inventée : si un verset manque ou ne s'aligne pas, le script s'arrête.

Usage :
    python scripts/build-learning-data.py --source "C:\\Users\\HP\\Downloads\\LE CORAN"
"""

from __future__ import annotations

import argparse
import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = Path(r"C:\Users\HP\Downloads\LE CORAN")
DEFAULT_OUTPUT = ROOT / "assets" / "learning"


def clean_arabic(value: str) -> str:
    value = re.sub(r"<[^>]+>", " ", value)
    value = html.unescape(value)
    return re.sub(r"\s+", " ", value).strip()


def read_arabic(source: Path) -> tuple[dict[int, list[str]], dict[int, str], dict[int, str]]:
    chapters = source / "Coran_arabe_htm" / "chapters"
    verses: dict[int, list[str]] = {}
    names: dict[int, str] = {}
    bismillah: dict[int, str] = {}

    for number in range(1, 115):
        raw = (chapters / f"{number}.html").read_bytes().decode("windows-1256", "replace")
        title = re.search(r"<title>(.*?)</title>", raw, re.S | re.I)
        if title:
            match = re.search(r"سورة\s+(.+?)\s*-\s*سورة\s+\d+", title.group(1))
            if match:
                names[number] = re.sub(r"\s+", " ", match.group(1)).strip()

        before_list = raw.split("<ol", 1)[0]
        bismillah_match = re.findall(r"<p[^>]*>(.*?)</p>", before_list, re.S | re.I)
        if bismillah_match:
            candidate = clean_arabic(bismillah_match[-1])
            if "بسم" in candidate:
                bismillah[number] = candidate

        match = re.search(r"<ol[^>]*>(.*?)</ol>", raw, re.S | re.I)
        if not match:
            raise SystemExit(f"Liste de versets introuvable pour la sourate {number}.")
        parts = re.split(r"<li[^>]*>", match.group(1), flags=re.I)[1:]
        items = [clean_arabic(part) for part in parts]
        items = [item for item in items if item]
        if not items:
            raise SystemExit(f"Aucun verset arabe extrait pour la sourate {number}.")
        verses[number] = items

    return verses, names, bismillah


def read_french(
    source: Path, counts: dict[int, int]
) -> tuple[dict[int, list[str]], dict[int, str], dict[int, str], dict[int, str]]:
    pdf = next(source.glob("*.pdf"))
    reader = PdfReader(str(pdf))
    text = " ".join((page.extract_text() or "") for page in reader.pages)
    flat = re.sub(r"\s+", " ", text)

    headings = list(re.finditer(r"Sourate\s+(\d+)\s*-\s*(.*?)\s+en français", flat))
    if len(headings) != 114:
        raise SystemExit(f"114 entrées de sourates attendues dans le PDF, {len(headings)} trouvées.")

    sections: dict[int, str] = {}
    names: dict[int, tuple[str, str]] = {}
    for index, heading in enumerate(headings):
        number = int(heading.group(1))
        start = heading.end()
        end = headings[index + 1].start() if index + 1 < len(headings) else len(flat)
        sections[number] = flat[start:end]
        label = heading.group(2).strip()
        if "/" in label:
            main, subtitle = label.split("/", 1)
            names[number] = (main.strip(), subtitle.strip())
        else:
            names[number] = (label, "")

    verses: dict[int, list[str]] = {}
    bismillah: dict[int, str] = {}

    for number in range(1, 115):
        section = sections[number]
        expected = counts[number]
        position = 0
        marks: list[tuple[int, int]] = []
        for verse in range(1, expected + 1):
            match = re.search(r"(?<!\d)" + str(verse) + r"(?!\d)", section[position:])
            if not match:
                raise SystemExit(
                    f"Numéro {verse} introuvable dans la sourate {number} (attendu {expected})."
                )
            start = position + match.start()
            end = position + match.end()
            marks.append((start, end))
            position = end

        extracted: list[str] = []
        for index in range(expected):
            end = marks[index][0]
            start = marks[index - 1][1] if index > 0 else 0
            value = section[start:end].strip()
            if index == 0 and number != 1:
                preamble = value
                match = re.match(r"^Au nom d[’']Allah.*?\.", preamble, flags=re.I)
                if match:
                    bismillah[number] = match.group(0).strip()
                    value = preamble[match.end() :].strip()
                else:
                    bismillah[number] = ""
            extracted.append(re.sub(r"\s+", " ", value).strip())
        verses[number] = extracted

    return verses, {n: v[0] for n, v in names.items()}, {n: v[1] for n, v in names.items()}, bismillah


def max_verse_from_audio(source: Path, folder: str) -> dict[int, int]:
    result: dict[int, int] = {}
    for path in (source / folder).glob("*.mp3"):
        match = re.match(r"^(\d{3})(\d{3})\.mp3$", path.name)
        if not match:
            continue
        surah, verse = int(match.group(1)), int(match.group(2))
        if verse > 0:
            result[surah] = max(result.get(surah, 0), verse)
    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    source: Path = args.source
    if not source.exists():
        raise SystemExit(f"Dossier source absent : {source}")

    arabic, arabic_names, arabic_bismillah = read_arabic(source)
    counts = {number: len(verses) for number, verses in arabic.items()}
    french, french_names, french_subtitles, french_bismillah = read_french(source, counts)
    audio_arabic = max_verse_from_audio(source, "verset-par-verset-Alafasy")
    audio_french = max_verse_from_audio(source, "coran-francais-verset-par-verset")

    mismatches = [
        (number, counts[number], audio_arabic.get(number, 0), audio_french.get(number, 0))
        for number in range(1, 115)
        if counts[number] != audio_arabic.get(number, 0) or counts[number] != audio_french.get(number, 0)
    ]
    if mismatches:
        raise SystemExit(f"Désaccord texte/audio : {mismatches[:5]}")

    surahs = []
    for number in range(1, 115):
        surahs.append(
            {
                "number": number,
                "nameAr": arabic_names.get(number, ""),
                "nameFr": french_names.get(number, ""),
                "subtitleFr": french_subtitles.get(number, ""),
                "verseCount": counts[number],
                "bismillahAr": arabic_bismillah.get(number, ""),
                "bismillahFr": french_bismillah.get(number, ""),
                "verses": [
                    {"number": verse, "ar": arabic[number][verse - 1], "fr": french[number][verse - 1]}
                    for verse in range(1, counts[number] + 1)
                ],
            }
        )

    args.output.mkdir(parents=True, exist_ok=True)
    payload = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "source": {
            "arabic": "Coran_arabe_htm (holyquran.net, 2005)",
            "french": "coran-en-francais-Français.pdf",
        },
        "totalVerses": sum(counts.values()),
        "surahs": surahs,
    }
    (args.output / "quran.json").write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    manifest = {
        "note": "Les clés audio sont dérivées : {surah:3}{verse:3} pour un verset, {surah:3} pour la sourate complète, {surah:3}000 pour la Bismillah.",
        "sets": {
            "ar": "verset-par-verset-Alafasy",
            "fr": "coran-francais-verset-par-verset",
            "full": "Le-Coran-complet",
        },
        "verseCount": sum(counts.values()),
        "fullSurahCount": 114,
        "bismillahCount": sum(1 for n in range(2, 115) if n != 9),
        "extras": ["bismillah.mp3", "audhubillah.mp3"],
    }
    (args.output / "audio-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"{len(surahs)} sourates, {sum(counts.values())} versets écrits dans {args.output}")


if __name__ == "__main__":
    main()
