import argparse
import hashlib
import json
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def inside(root, relative):
    path = (root / relative).resolve()
    require(path.is_relative_to(root), f"Path is outside the project: {relative}")
    return path


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def number_keyed(records, key, label):
    result = {record[key]: record for record in records}
    require(len(result) == len(records), f"Duplicate {label}")
    return result


def regional_rect(rect, label):
    x, y, width, height = (rect[k] for k in ("x", "y", "width", "height"))
    require(0 <= x < 1 and 0 <= y < 1 and width > 0 and height > 0
            and x + width <= 1.00000001 and y + height <= 1.00000001,
            f"Invalid normalized rectangle: {label}")


def build(root, selected_ids, selected_extra_pages, output, target):
    book = read_json(root / "book-project.json")
    require(book["schema_version"] in {"0.2", "0.3", "0.4"}, "Page mapping requires a v0.2 through v0.4 project")
    page_map = read_json(inside(root, book["page_map_path"]))
    require(page_map["project_id"] == book["project_id"], "Project and page-map IDs differ")
    full_pages = number_keyed(page_map["pages"], "number", "page number")
    require(list(sorted(full_pages)) == list(range(1, page_map["total_pages"] + 1)), "Page numbers are incomplete")
    scenes = number_keyed(book["scenes"], "id", "scene ID")
    assets = number_keyed(book["images"], "id", "asset ID")
    require(selected_ids or selected_extra_pages, "Select at least one scene or extra page explicitly")
    require(len(set(selected_ids)) == len(selected_ids), "Repeated selection")
    require(all(scene in scenes for scene in selected_ids), "Unknown scene ID")
    require(len(set(selected_extra_pages)) == len(selected_extra_pages), "Repeated extra page")
    require(all(n in full_pages and full_pages[n]["scene_id"] is None for n in selected_extra_pages),
            "Extra pages must be existing non-scene pages")
    pages = [p for _, p in sorted(full_pages.items())
             if p["scene_id"] in selected_ids or p["number"] in selected_extra_pages]
    for scene_id in selected_ids:
        require([p["number"] for p in pages if p["scene_id"] == scene_id] == scenes[scene_id]["page_numbers"],
                f"Incomplete page selection for {scene_id}")

    print_format = book["book_format"]
    require(all(print_format[k] is not None for k in ("width", "height", "unit")),
            "Confirm the physical trim size before creating a design")
    mapped = {}
    prior = read_json(output) if output.is_file() else {}
    same_scope = (prior.get("project_id") == book["project_id"] and prior.get("target") == target)
    prior_assets = prior.get("assets", {}) if same_scope else {}
    def register(image):
        asset_id = image["asset_id"]
        asset = assets.get(asset_id)
        require(asset and asset["existing"] and image["path"] == asset["path"],
                f"Image missing or not matched: {asset_id}")
        file = inside(root, asset["path"])
        require(file.is_file(), f"Missing source image: {asset['path']}")
        if asset_id not in mapped:
            checksum = hashlib.sha256(file.read_bytes()).hexdigest()
            previous = prior_assets.get(asset_id, {})
            reusable = previous.get("remote_asset_id") if previous.get("sha256") == checksum else None
            mapped[asset_id] = {"path": asset["path"], "sha256": checksum, "remote_asset_id": reusable}

    result_pages = []
    for position, page in enumerate(pages, 1):
        scene = scenes.get(page["scene_id"])
        if scene:
            if page["text"]:
                require(page["text"]["text_kr"] == scene["page_text_kr"],
                        f"Manuscript differs on page {page['number']}")
            if page["image"]:
                require(page["image"]["asset_id"] == scene["image_asset_id"],
                        f"Illustration differs on page {page['number']}")
        if page["text"]:
            regional_rect(page["text"]["rect"], f"page {page['number']} text")
        if page["image"]:
            image = page["image"]
            regional_rect(image["rect"], f"page {page['number']} image")
            if image["crop"]:
                regional_rect(image["crop"], f"page {page['number']} image crop")
            register(image)
        for layer in page.get("layers", []):
            regional_rect(layer["rect"], f"page {page['number']} {layer['role']}")
            if layer["kind"] == "image":
                register(layer)
        result_pages.append({
            "design_page": position, "source_page": page["number"],
            "scene_id": page["scene_id"], "side": page["side"], "spread_id": page["spread_id"],
            "type": page["type"], "layout_type": scene["layout_type"] if scene else None,
            "background_color": page["background_color"], "safe_area": page["safe_area"],
            "image": page["image"], "text": page["text"],
            **({"layers": page["layers"]} if "layers" in page else {}),
        })

    require(all(sorted(p["number"] for p in full_pages.values() if p["spread_id"] == spread_id and p["scene_id"]) ==
                [p["source_page"] for p in result_pages if p["spread_id"] == spread_id and p["scene_id"]]
                for spread_id in {p["spread_id"] for p in result_pages if p["spread_id"]}),
            "A selected spread is incomplete")
    editorial = book.get("editorial_style")
    result = {
        "schema_version": "0.4" if book["schema_version"] == "0.4" else "0.3", "project_id": book["project_id"], "title": book["title"],
        "target": target, "trim": print_format, "orientation": book["orientation"],
        "page_number_labels": editorial["show_page_numbers"] if editorial else False,
        "design_style": editorial, "page_count": len(result_pages),
        "source_page_count": page_map["total_pages"], "assets": mapped, "pages": result_pages,
    }
    if same_scope and all(prior.get(key) == result[key] for key in ("trim", "pages", "assets", "design_style")):
        if "design" in prior:
            result["design"] = prior["design"]
    return result


def main():
    parser = argparse.ArgumentParser(description="Build a local, exact page handoff without modifying the source project.")
    parser.add_argument("project", type=Path)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--scene", action="append", default=[])
    parser.add_argument("--extra-page", type=int, action="append", default=[])
    parser.add_argument("--target", choices=["canva", "editable_document"], default="canva")
    options = parser.parse_args()
    root = options.project.resolve()
    output = options.output.resolve()
    if output in {root / "book-project.json", root / "layout/page-map.json"}:
        parser.error("Use a separate output file for the handoff")
    try:
        book_path = root / "book-project.json"
        live_map_path = inside(root, read_json(book_path)["page_map_path"])
        if output in {book_path, live_map_path}:
            parser.error("Use a separate output file for the handoff")
        handoff = build(root, options.scene, options.extra_page, output, options.target)
    except (OSError, ValueError, KeyError, TypeError) as exc:
        parser.error(str(exc))
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix(output.suffix + ".tmp")
    temporary.write_text(json.dumps(handoff, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(output)


if __name__ == "__main__":
    main()
