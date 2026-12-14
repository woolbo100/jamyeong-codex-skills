#!/usr/bin/env python3
"""Build an editable Korean ebook DOCX from book.json."""
from __future__ import annotations

import json
import sys
import zipfile
from io import BytesIO
from math import isfinite
from pathlib import Path

# Optional classroom packages. Leave the original Python environment intact.
_extra = Path.home() / ".jamyeong-school" / "lib190" / "py"
if _extra.is_dir():
    sys.path.insert(0, str(_extra))

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Mm, Pt, RGBColor, Twips
from PIL import Image, ImageOps


def rgb(value: str) -> RGBColor:
    return RGBColor.from_string(value.lstrip("#").upper())


def shade(cell, fill: str) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill.lstrip("#").upper())


def set_cell_margins(cell) -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for margin, value in [("top", 180), ("start", 220), ("bottom", 180), ("end", 220)]:
        node = tc_mar.find(qn("w:" + margin))
        if node is None:
            node = OxmlElement("w:" + margin)
            tc_mar.append(node)
        node.set(qn("w:w"), str(value))
        node.set(qn("w:type"), "dxa")


def resolve_image(image: str | dict | None, base: Path) -> tuple[Path, tuple] | None:
    if not image:
        return None
    path, crop = (image, (0.5, 0.5)) if isinstance(image, str) else (
        image["path"], tuple(image.get("crop", (0.5, 0.5)))
    )
    if len(crop) != 2 or not all(0 <= value <= 1 for value in crop):
        raise ValueError(f"Invalid crop for {path}: use two values from 0 to 1.")
    resolved = base / path
    return (resolved, crop) if resolved.is_file() else None


def page_dimensions(page: str | dict) -> tuple:
    formats = {
        "A3": (297, 420), "A4": (210, 297), "A5": (148, 210), "A6": (105, 148),
        "B5": (176, 250), "LETTER": (215.9, 279.4),
    }
    if isinstance(page, str):
        dimensions = formats.get(page.strip().upper())
        if dimensions is None:
            raise ValueError(f"Unknown page size {page!r}: use a named size or specify width_mm and height_mm.")
    else:
        dimensions = (float(page["width_mm"]), float(page["height_mm"]))
    if not all(isfinite(value) and 40 < value <= 558.8 for value in dimensions):
        raise ValueError("Each page dimension must be over 40 mm and at most 558.8 mm for Word.")
    return tuple(Twips(Mm(value).twips) for value in dimensions)


def setup_section(section, image_page: bool) -> None:
    margin = Cm(0 if image_page else 2)
    section.top_margin = margin
    section.bottom_margin = margin
    section.left_margin = margin
    section.right_margin = margin


def configure_styles(doc: Document, design: dict) -> dict:
    font = design.get("font", "Malgun Gothic")
    accent = design.get("accent", "#3770B2")
    text = design.get("text", "#2F2B26")
    muted = design.get("muted", "#EEF3F2")

    for name, size, bold, color in [
        ("Normal", 12, False, text),
        ("Subtitle", 12, False, text),
        ("Quote", 12, False, accent),
    ]:
        style = doc.styles[name]
        style.font.name = font
        style._element.rPr.rFonts.set(qn("w:eastAsia"), font)
        style.font.size = Pt(size)
        style.font.bold = bold
        style.font.color.rgb = rgb(color)

    doc.styles["Normal"].paragraph_format.space_after = Pt(7)
    doc.styles["Normal"].paragraph_format.line_spacing = 1.5
    return {"accent": accent, "text": text, "muted": muted, "font": font}


def prepare_page_image(path: Path, crop: tuple, width: int, height: int) -> BytesIO:
    # Limit oversize images to 300 ppi. Preserve the source's effective resolution
    # when the source is smaller, so the document doesn't grow through upscaling.
    ratio = width / height
    with Image.open(path) as source:
        image = ImageOps.exif_transpose(source)
        pixel_width = min(round(width / 914400 * 300), image.width, round(image.height * ratio))
        pixels = (max(1, pixel_width), max(1, round(pixel_width / ratio)))
        image = ImageOps.fit(image.convert("RGBA"), pixels, Image.Resampling.LANCZOS, centering=crop)
        if image.getchannel("A").getextrema() != (255, 255):
            raise ValueError(f"Full-page image must have an opaque background: {path}")
        data = BytesIO()
        image = image.convert("RGB")
        if source.format == "JPEG":
            image.save(data, format="JPEG", quality=95, subsampling=0)
        else:
            image.save(data, format="PNG")
    data.seek(0)
    return data


def add_full_page_image(doc: Document, image: tuple[Path, tuple], first: bool = False) -> None:
    if not first:
        doc.add_section(WD_SECTION.NEW_PAGE)
    section = doc.sections[-1]
    setup_section(section, True)
    width, height = section.page_width, section.page_height
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(0)
    paragraph.paragraph_format.space_after = Pt(0)
    paragraph.paragraph_format.line_spacing = Pt(1)
    run = paragraph.add_run()
    run.font.size = Pt(1)
    inline = run.add_picture(prepare_page_image(*image, width, height), width, height)._inline

    # Keep one drawing in this page's body. Absolute page coordinates bypass
    # paragraph sizing and behindDoc keeps any editable copyright text on top.
    anchor = OxmlElement("wp:anchor")
    for key, value in {
        "distT": "0", "distB": "0", "distL": "0", "distR": "0", "simplePos": "0",
        "relativeHeight": "0", "behindDoc": "1", "locked": "0",
        "layoutInCell": "1", "allowOverlap": "1",
    }.items():
        anchor.set(key, value)
    simple_position = OxmlElement("wp:simplePos")
    simple_position.set("x", "0")
    simple_position.set("y", "0")
    anchor.append(simple_position)
    for axis in ("H", "V"):
        position = OxmlElement(f"wp:position{axis}")
        position.set("relativeFrom", "page")
        offset = OxmlElement("wp:posOffset")
        offset.text = "0"
        position.append(offset)
        anchor.append(position)
    anchor.append(inline.find(qn("wp:extent")))
    anchor.append(OxmlElement("wp:wrapNone"))
    for name in ("wp:docPr", "wp:cNvGraphicFramePr", "a:graphic"):
        anchor.append(inline.find(qn(name)))
    inline.getparent().replace(inline, anchor)


def add_text_section(doc: Document) -> None:
    setup_section(doc.add_section(WD_SECTION.NEW_PAGE), False)


def add_title(doc: Document, text: str, level: int = 1, colors: dict | None = None) -> None:
    sizes = {1: 22, 2: 18, 3: 14}
    before = {1: 14, 2: 12, 3: 10}
    after = {1: 12, 2: 9, 3: 7}
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(before.get(level, 10))
    paragraph.paragraph_format.space_after = Pt(after.get(level, 7))
    paragraph.paragraph_format.line_spacing = 1.15
    run = paragraph.add_run(text)
    run.bold = True
    run.font.name = (colors or {}).get("font", "Malgun Gothic")
    run.font.size = Pt(sizes.get(level, 14))
    run.font.color.rgb = rgb((colors or {}).get("accent", "#3770B2"))


def add_paragraph(doc: Document, text: str, style: str | None = None) -> None:
    paragraph = doc.add_paragraph(style=style)
    paragraph.paragraph_format.line_spacing = 1.5
    paragraph.paragraph_format.space_after = Pt(7)
    run = paragraph.add_run(text)
    run.font.name = "Malgun Gothic"


def add_block(doc: Document, block: dict, colors: dict) -> None:
    kind = block.get("type", "paragraph")
    if kind == "paragraph":
        add_paragraph(doc, block.get("text", ""))
    elif kind == "heading":
        add_title(doc, block.get("text", ""), int(block.get("level", 2)), colors)
    elif kind == "quote":
        paragraph = doc.add_paragraph(style="Quote")
        paragraph.paragraph_format.left_indent = Cm(0.7)
        paragraph.paragraph_format.line_spacing = 1.5
        paragraph.add_run(block.get("text", ""))
    elif kind == "bullets":
        for item in block.get("items", []):
            add_paragraph(doc, item)
    elif kind == "checklist":
        if block.get("title"):
            add_title(doc, block["title"], 3, colors)
        for item in block.get("items", []):
            add_paragraph(doc, item)
    elif kind == "callout":
        table = doc.add_table(rows=1, cols=1)
        cell = table.cell(0, 0)
        shade(cell, colors["muted"])
        set_cell_margins(cell)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        paragraph = cell.paragraphs[0]
        paragraph.paragraph_format.line_spacing = 1.5
        if block.get("title"):
            run = paragraph.add_run(block["title"] + "\n")
            run.bold = True
            run.font.color.rgb = rgb(colors["accent"])
        paragraph.add_run(block.get("text", ""))
        doc.add_paragraph()
    elif kind == "page_break":
        doc.add_page_break()


def add_blocks(doc: Document, blocks: list[dict], colors: dict, base: Path, new_section: bool = False) -> None:
    needs_text_section = new_section
    pending_break = False
    for block in blocks:
        kind = block.get("type")
        if kind == "full_page_image":
            image = resolve_image(block.get("image"), base)
            if image:
                add_full_page_image(doc, image)
                needs_text_section = True
                pending_break = False
        elif kind == "page_break":
            # A section break already starts the next full-page or book section.
            pending_break = not needs_text_section
        else:
            if needs_text_section:
                add_text_section(doc)
                needs_text_section = False
            if pending_break:
                add_block(doc, {"type": "page_break"}, colors)
                pending_break = False
            add_block(doc, block, colors)


def add_manual_toc(doc: Document, chapters: list[dict], colors: dict) -> None:
    add_title(doc, "목차", 1, colors)
    add_paragraph(doc, "이 책은 각 장의 흐름을 따라 읽고 바로 실천할 수 있도록 구성했습니다.")
    for chapter in chapters:
        paragraph = doc.add_paragraph()
        paragraph.paragraph_format.space_after = Pt(9)
        run = paragraph.add_run(f"{chapter.get('number', '')}장. {chapter.get('title', '')}")
        run.bold = True
        run.font.name = colors["font"]
        run.font.size = Pt(12)
        if chapter.get("subtitle"):
            subtitle = paragraph.add_run(f"\n{chapter['subtitle']}")
            subtitle.font.name = colors["font"]
            subtitle.font.size = Pt(12)


def add_copyright(doc: Document, meta: dict, colors: dict, overlay: bool = False) -> None:
    start = len(doc.paragraphs)
    add_title(doc, "판권", 1, colors)
    for label, value in [
        ("제목", meta.get("title")),
        ("저자", meta.get("author")),
        ("브랜드", meta.get("brand")),
        ("발행처", meta.get("publisher")),
        ("발행일", meta.get("publication_date")),
        ("ISBN", meta.get("isbn")),
        ("연락처", meta.get("contact")),
    ]:
        if value:
            add_paragraph(doc, f"{label}: {value}")
    if meta.get("copyright"):
        add_paragraph(doc, meta["copyright"])
    if meta.get("disclaimer"):
        add_paragraph(doc, meta["disclaimer"])
    if overlay:
        # The section has zero margins for the drawing. Insets belong only to
        # the editable text so the artwork can still reach the paper edges.
        paragraphs = doc.paragraphs[start:]
        paragraphs[0].paragraph_format.space_before = Cm(2)
        for paragraph in paragraphs:
            paragraph.paragraph_format.left_indent = Cm(2)
            paragraph.paragraph_format.right_indent = Cm(2)


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit("Usage: build_ebook.py book.json output.docx")

    spec = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2]).resolve()
    data = json.loads(spec.read_text(encoding="utf-8"))
    base = spec.parent
    meta = data.get("meta", {})
    design = data.get("design", {})

    doc = Document()
    section = doc.sections[0]
    section.page_width, section.page_height = page_dimensions(design.get("page", "A4"))
    setup_section(section, False)
    colors = configure_styles(doc, design)

    cover = resolve_image(design.get("cover_image"), base)
    if cover:
        add_full_page_image(doc, cover, first=True)
    else:
        add_title(doc, meta.get("title", "제목"), 1, colors)
        if meta.get("subtitle"):
            add_paragraph(doc, meta["subtitle"], "Subtitle")
        if meta.get("author"):
            add_paragraph(doc, meta["author"], "Subtitle")

    add_text_section(doc)
    add_manual_toc(doc, data.get("chapters", []), colors)

    add_blocks(doc, data.get("front_matter", []), colors, base, new_section=True)

    for index, chapter in enumerate(data.get("chapters", []), 1):
        part_image = resolve_image(chapter.get("part_image"), base)
        if part_image:
            add_full_page_image(doc, part_image)
        chapter_image = resolve_image(chapter.get("image"), base)
        if chapter_image:
            add_full_page_image(doc, chapter_image)
        add_text_section(doc)
        add_title(doc, f"{chapter.get('number', index)}장. {chapter.get('title', '')}", 1, colors)
        if chapter.get("subtitle"):
            add_paragraph(doc, chapter["subtitle"], "Subtitle")
        add_blocks(doc, chapter.get("blocks", []), colors, base)

    add_blocks(doc, data.get("back_matter", []), colors, base, new_section=True)

    copyright_background = resolve_image(design.get("copyright_background"), base)
    if copyright_background:
        add_full_page_image(doc, copyright_background)
    else:
        add_text_section(doc)
    add_copyright(doc, meta, colors, overlay=copyright_background is not None)

    out.parent.mkdir(parents=True, exist_ok=True)
    doc.save(out)

    with zipfile.ZipFile(out) as archive:
        bad = archive.testzip()
        if bad:
            raise SystemExit(f"DOCX zip integrity failed: {bad}")
    print(out)


if __name__ == "__main__":
    main()
