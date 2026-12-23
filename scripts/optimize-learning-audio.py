"""Optimise les audios d'apprentissage (réduction de taille sans changer les noms).

Trois ensembles :
- versets français  : MP3 mono 48 kbps, 44,1 kHz ;
- versets arabes    : MP3 mono 48 kbps, 22,05 kHz ;
- sourates complètes : Opus mono 32 kbps.

Les noms de fichiers sont conservés à l'identique (SSSVVV.mp3 / SSS.ogg -> SSS.opus)
pour rester alignés avec assets/learning/quran.json.

Usage :
    python scripts/optimize-learning-audio.py --ffmpeg "C:\\...\\ffmpeg.exe" --limit 3
    python scripts/optimize-learning-audio.py --ffmpeg "C:\\...\\ffmpeg.exe"
"""

from __future__ import annotations

import argparse
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from pathlib import Path

from mutagen import File as MutagenFile

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_SOURCE = Path(r"C:\Users\HP\Downloads\LE CORAN")
DEFAULT_OUTPUT = Path(r"C:\Users\HP\Downloads\LE CORAN-optimise")


@dataclass(frozen=True)
class Job:
    source: Path
    output: Path
    args: tuple[str, ...]


def build_jobs(source: Path, output: Path, limit: int | None) -> list[Job]:
    jobs: list[Job] = []

    french = sorted((source / "coran-francais-verset-par-verset").glob("*.mp3"))
    arabic = sorted((source / "verset-par-verset-Alafasy").glob("*.mp3"))
    full = sorted((source / "Le-Coran-complet").glob("*.ogg"))

    if limit is not None:
        french, arabic, full = french[:limit], arabic[:limit], full[:limit]

    for folder, files, args in (
        ("fr", french, ("-ac", "1", "-ar", "44100", "-b:a", "48k", "-codec:a", "libmp3lame")),
        ("ar", arabic, ("-ac", "1", "-ar", "22050", "-b:a", "48k", "-codec:a", "libmp3lame")),
        ("full", full, ("-ac", "1", "-ar", "48000", "-b:a", "32k", "-codec:a", "libopus")),
    ):
        target_dir = output / folder
        for file in files:
            extension = ".mp3" if folder != "full" else ".opus"
            jobs.append(Job(file, target_dir / f"{file.stem}{extension}", args))
    return jobs


def duration(path: Path) -> float | None:
    try:
        audio = MutagenFile(str(path))
        return float(audio.info.length) if audio and audio.info else None
    except Exception:
        return None


def run_job(job: Job, ffmpeg: Path) -> tuple[Job, str | None]:
    if job.output.exists() and job.output.stat().st_size > 0:
        return job, None
    job.output.parent.mkdir(parents=True, exist_ok=True)
    command = [
        str(ffmpeg),
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        str(job.source),
        "-vn",
        "-map_metadata",
        "0",
        *job.args,
        str(job.output),
    ]
    try:
        result = subprocess.run(command, capture_output=True, timeout=300)
    except subprocess.TimeoutExpired:
        return job, "délai dépassé"
    if result.returncode != 0:
        message = result.stderr.decode("utf-8", "replace").strip().splitlines()
        return job, message[-1] if message else f"code {result.returncode}"
    before = duration(job.source)
    after = duration(job.output)
    if before is not None and after is not None and abs(before - after) > 1.0:
        return job, f"durée différente ({before:.1f}s -> {after:.1f}s)"
    return job, None


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--ffmpeg", type=Path, required=True)
    parser.add_argument("--workers", type=int, default=8)
    parser.add_argument("--limit", type=int, default=None, help="nombre de fichiers par ensemble (test)")
    args = parser.parse_args()

    if not args.ffmpeg.exists():
        raise SystemExit(f"ffmpeg introuvable : {args.ffmpeg}")

    jobs = build_jobs(args.source, args.output, args.limit)
    print(f"{len(jobs)} fichier(s) à traiter vers {args.output}", flush=True)

    done = 0
    errors: list[tuple[Job, str]] = []
    with ThreadPoolExecutor(max_workers=max(1, args.workers)) as pool:
        futures = [pool.submit(run_job, job, args.ffmpeg) for job in jobs]
        for future in as_completed(futures):
            job, error = future.result()
            done += 1
            if error:
                errors.append((job, error))
            if done % 100 == 0 or done == len(jobs):
                print(f"\r{done}/{len(jobs)} · erreurs {len(errors)}", end="", flush=True)
    print()
    if errors:
        for job, error in errors[:10]:
            print(f"ERREUR {job.source.name} : {error}", file=sys.stderr)
        raise SystemExit(f"{len(errors)} erreur(s).")
    total = sum(path.stat().st_size for path in args.output.rglob("*") if path.is_file())
    print(f"Terminé · {total / 1024 / 1024:.1f} Mo dans {args.output}")


if __name__ == "__main__":
    main()
