"""Génère la liste de villes du Burkina Faso depuis la preuve GeoNames archivée.

Source : docs/evidence/geonames-bf/BF.txt (GeoNames, licence CC BY 4.0).
Sortie : src/prayer/bf-cities.ts (lieux habités, triés par population décroissante).

Usage : python scripts/build-cities.py
"""

from __future__ import annotations

import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCE = ROOT / "docs" / "evidence" / "geonames-bf" / "BF.txt"
OUT = ROOT / "src" / "prayer" / "bf-cities.ts"
MAX_CITIES = 200


def main() -> None:
    seen: set[tuple[str, float, float]] = set()
    cities: list[tuple[int, str, str, float, float]] = []
    for line in SOURCE.read_text(encoding="utf-8").splitlines():
        parts = line.split("\t")
        if len(parts) < 15:
            continue
        geonameid, name, ascii_name, _alt, lat, lng, feature_class, _code = parts[:8]
        population = int(parts[14] or 0)
        if feature_class != "P" or population <= 0:
            continue
        latitude, longitude = round(float(lat), 4), round(float(lng), 4)
        key = (ascii_name.lower(), latitude, longitude)
        if key in seen:
            continue
        seen.add(key)
        cities.append((population, geonameid, name, latitude, longitude))

    cities.sort(key=lambda city: (-city[0], city[2]))
    cities = cities[:MAX_CITIES]

    lines = [
        "// Fichier généré par scripts/build-cities.py — ne pas modifier à la main.",
        "// Villes : GeoNames (https://www.geonames.org), licence CC BY 4.0.",
        "",
        "export interface BfCity {",
        "  id: string;",
        "  name: string;",
        "  latitude: number;",
        "  longitude: number;",
        "  population: number;",
        "}",
        "",
        "export const BF_CITIES: readonly BfCity[] = [",
    ]
    for population, geonameid, name, latitude, longitude in cities:
        safe_name = name.replace("\\", "\\\\").replace("'", "\\'")
        lines.append(
            f"  {{ id: '{geonameid}', name: '{safe_name}', latitude: {latitude}, "
            f"longitude: {longitude}, population: {population} }},"
        )
    lines += ["];", ""]
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(cities)} villes -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
