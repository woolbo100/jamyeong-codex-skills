"""Prepare short promotional GIF, MP4, and poster image from approved footage."""
import math
from pathlib import Path
import subprocess
import sys


def run(source, output, start, duration):
    if not (math.isfinite(start) and math.isfinite(duration) and start >= 0 and 0 < duration <= 20):
        raise ValueError("Use a positive clip length of at most 20 seconds.")
    source = source.resolve(strict=True)
    if not source.is_file():
        raise ValueError("A video file is required.")
    output.mkdir(parents=True)
    base = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", "-n",
            "-ss", str(start), "-i", str(source), "-t", str(duration)]
    jobs = [
        ["-an", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p",
         "-c:v", "libx264", "-movflags", "+faststart", str(output / "promo.mp4")],
        ["-an", "-filter_complex_threads", "1", "-filter_complex",
         "fps=12,scale=540:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse",
         "-loop", "0", str(output / "promo.gif")],
        ["-frames:v", "1", "-update", "1", str(output / "poster.png")],
    ]
    for job in jobs:
        subprocess.run(base + job, check=True)
    for file in ("promo.mp4", "promo.gif", "poster.png"):
        if (output / file).stat().st_size == 0:
            raise ValueError("Empty media file: " + file)


if __name__ == "__main__":
    if len(sys.argv) != 5:
        raise SystemExit("Usage: python motion.py video new-output-folder start-seconds duration-seconds")
    run(Path(sys.argv[1]), Path(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]))

