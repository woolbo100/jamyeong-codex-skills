"""Assemble captured sections and create format-specific platform files."""
from io import BytesIO
import json
from pathlib import Path
import sys

# Optional classroom packages. Leave the original Python environment intact.
_extra = Path.home() / ".jamyeong-school" / "lib190" / "py"
if _extra.is_dir():
    sys.path.insert(0, str(_extra))

from PIL import Image

MASTER_PIXELS = 60_000_000
MASTER_HEIGHT = 30_000
MIN_QUALITY = 72
FORMATS = {"png": "PNG", "jpg": "JPEG", "webp": "WEBP"}


def load_section(folder, cut, scale):
    with Image.open(folder / "sections" / (cut["id"] + ".png")) as image:
        width, height = image.size
        if width != cut["width"] * scale or abs(height - cut["height"] * scale) > 3:
            raise ValueError("Unexpected capture dimensions: " + cut["id"])
        return image.convert("RGB")


def masters(folder, cuts, dimensions, scale):
    width = dimensions[0][0]
    limit = min(MASTER_HEIGHT, MASTER_PIXELS // width)
    groups, current, height = [], [], 0
    for cut, (_, size) in zip(cuts, dimensions):
        if height and height + size > limit:
            groups.append((current, height))
            current, height = [], 0
        current.append(cut)
        height += size
    if current:
        groups.append((current, height))
    results = []
    for index, (group, height) in enumerate(groups, 1):
        filename = "master.png" if len(groups) == 1 else f"master-{index:02d}.png"
        with Image.new("RGB", (width, height)) as canvas:
            y = 0
            for cut in group:
                with load_section(folder, cut, scale) as section:
                    canvas.paste(section, (0, y))
                    y += section.height
            canvas.save(folder / filename, format="PNG")
        results.append({"file": filename, "width": width, "height": height})
    return results


def encode(image, suffix, limit):
    qualities = (None,) if suffix == "png" else (94, 87, 80, MIN_QUALITY)
    for quality in qualities:
        settings = {"optimize": True} if suffix == "png" else {"quality": quality}
        buffer = BytesIO()
        image.save(buffer, format=FORMATS[suffix], **settings)
        if buffer.tell() <= limit:
            return buffer.getvalue()
    return None


def split_section(image, markers, profile, suffix, cut_id):
    start = 0
    while start < image.height:
        candidates = [
            y for y in markers
            if start < y <= start + profile["maxHeight"]
        ]
        picked = None
        for end in reversed(candidates):
            with image.crop((0, start, image.width, end)) as piece:
                content = encode(piece, suffix, profile["maxBytes"])
            if content is not None:
                picked = (end, content)
                break
        if picked is None:
            raise ValueError(
                f"{cut_id}: {suffix} needs another safe break or shorter section "
                "to meet the platform limits"
            )
        end, content = picked
        yield end - start, content
        start = end


def platform_files(folder, job):
    profile = job["profile"]
    results = {}
    for suffix in profile["formats"]:
        target = folder / "platform" / suffix
        target.mkdir(parents=True)
        files = []
        for cut in job["cuts"]:
            with load_section(folder, cut, job["scale"]) as source:
                width = profile["width"]
                height = max(1, round(source.height * width / source.width))
                if width * height > 24_000_000:
                    raise ValueError("Scaled section exceeds the pixel budget: " + cut["id"])
                with source.resize((width, height), Image.Resampling.LANCZOS) as scaled:
                    positions = {round(y * job["scale"] * height / source.height) for y in cut["breaks"]}
                    markers = sorted({height, *(y for y in positions if 0 < y < height)})
                    for part_height, data in split_section(scaled, markers, profile, suffix, cut["id"]):
                        if len(files) >= profile["maxFiles"]:
                            raise ValueError("Platform file count exceeded: " + suffix)
                        filename = f"{len(files)+1:02d}-{cut['id']}.{suffix}"
                        file = target / filename
                        file.write_bytes(data)
                        with Image.open(file) as check:
                            check.load()
                            if check.size != (width, part_height) or check.format != FORMATS[suffix]:
                                raise ValueError("Failed encoded image check: " + filename)
                        files.append({"file": file.relative_to(folder).as_posix(),
                                      "section": cut["id"], "width": width,
                                      "height": part_height, "bytes": len(data)})
        results[suffix] = files
    return results


def run(folder):
    manifest = folder / "render-info.json"
    job = json.loads(manifest.read_text(encoding="utf-8"))
    dimensions = []
    for cut in job["cuts"]:
        with load_section(folder, cut, job["scale"]) as section:
            dimensions.append(section.size)
    job["masters"] = masters(folder, job["cuts"], dimensions, job["scale"])
    job["platformFiles"] = platform_files(folder, job)
    manifest.write_text(json.dumps(job, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    run(Path(sys.argv[1]))

