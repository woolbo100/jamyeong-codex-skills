import argparse
import html
import json
from pathlib import Path
from urllib.parse import quote
from zipfile import ZIP_DEFLATED, ZipFile


def local_file(root, relative):
    file = (root / relative).resolve()
    if not file.is_relative_to(root) or not file.is_file():
        raise ValueError(f"Asset is missing or outside the project: {relative}")
    return file


def read(file):
    return json.loads(file.read_text(encoding="utf-8-sig"))


def css_rect(rect, width, height):
    return (
        f"left:{rect['x']*width:.4f}px;top:{rect['y']*height:.4f}px;"
        f"width:{rect['width']*width:.4f}px;height:{rect['height']*height:.4f}px;"
    )


def pixels(trim):
    factors = {"mm": 96 / 25.4, "cm": 96 / 2.54, "in": 96, "px": 1}
    scale = factors[trim["unit"]]
    return trim["width"] * scale, trim["height"] * scale


def render_layer(layer, width, height):
    role = html.escape(layer["role"], quote=True)
    geometry = css_rect(layer["rect"], width, height)
    if layer["kind"] == "image":
        src = quote(layer["path"], safe="/")
        focus = layer.get("focus", {"x": 0.5, "y": 0.5})
        style = (f"{geometry}object-fit:{layer['fit']};object-position:{focus['x']*100}% {focus['y']*100}%;"
                 f"opacity:{layer['opacity']};")
        return f'<img class="layer" data-role="{role}" alt="" src="{src}" style="{style}">'
    if layer["kind"] == "shape":
        rounding = "border-radius:50%;" if layer["geometry"] == "ellipse" else ""
        return (f'<div class="layer" data-role="{role}" style="{geometry}'
                f'background-color:{layer["color"]};opacity:{layer["opacity"]};{rounding}"></div>')
    if layer["kind"] != "text":
        raise ValueError(f"Unknown layer kind: {layer['kind']}")
    typ = layer["typography"]
    family = html.escape(typ["family"], quote=True)
    text = "<br>".join(html.escape(line) for line in layer["text_kr"].split("\n"))
    fallback = "serif" if "Serif" in typ["family"] else "sans-serif"
    weight = "600" if role in ("cover_title", "half_title", "intro_heading", "copyright_title") else "400"
    style = (f"{geometry}font-family:'{family}',{fallback};font-weight:{weight};"
             f"font-size:{typ['size_pt']*96/72:.4f}px;line-height:{typ['line_height']};"
             f"text-align:{typ['alignment']};color:{typ['color']};")
    return f'<div class="layer words" data-role="{role}" style="{style}">{text}</div>'


def render(root, output):
    book = read(root / "book-project.json")
    manifest = read(local_file(root, book["page_map_path"]))
    if manifest["project_id"] != book["project_id"] or manifest["schema_version"] != "0.4":
        raise ValueError("A v0.4 publication map from this project is required")
    pages = manifest["pages"]
    if [p["number"] for p in pages] != list(range(1, manifest["total_pages"] + 1)):
        raise ValueError("Cannot import a map with missing or out-of-order pages")
    width, height = pixels(book["book_format"])
    sections = []
    files = {}
    for page in pages:
        for layer in page["layers"]:
            if layer["kind"] == "image":
                files[layer["path"]] = local_file(root, layer["path"])
        label = f'{page["number"]:02d} {page["type"]}'
        art = "\n".join(render_layer(layer, width, height) for layer in page["layers"])
        sections.append(
            f'<section class="sheet" data-document-role="page" data-label="{label}" '
            f'style="position:relative;overflow:hidden;width:{width:.4f}px;height:{height:.4f}px;'
            f'background-color:{page["background_color"]};">{art}</section>'
        )
    document = (
        '<!doctype html><html lang="ko"><head><meta charset="utf-8">'
        f'<title>{html.escape(book["title"])}</title>'
        '<style>html,body{margin:0;padding:0} .sheet{box-sizing:border-box;break-after:page;}'
        '.layer{position:absolute;display:block;box-sizing:border-box;margin:0;}'
        '.words{overflow:visible;word-break:keep-all;}</style></head><body>'
        + "\n".join(sections) + "</body></html>"
    )
    output.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(output, "x", ZIP_DEFLATED) as package:
        package.writestr("index.html", document)
        for name, file in files.items():
            package.write(file, name)


def main():
    parser = argparse.ArgumentParser(description="Create a page-annotated Canva import ZIP without flattening the page text.")
    parser.add_argument("project", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        render(args.project.resolve(), args.output.resolve())
    except (ValueError, OSError, KeyError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
