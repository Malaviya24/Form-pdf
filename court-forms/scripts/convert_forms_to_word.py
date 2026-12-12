"""Convert all 29 Court Forms (clean Unicode HTML templates) into editable Word (.docx) files
inside a dedicated `court-forms/word-forms/` directory.

Each generated `.docx` preserves:
- 100% readable Unicode Gujarati & English text (Noto Serif Gujarati, no garbled legacy glyphs)
- Official A4 page breaks, key-value sections, bordered tables, photo boxes, stamp boxes, and sig rows
- Bold (`w:b`) + dotted/solid underlined `{{field_key}}` placeholders compatible with Microsoft Word & docxtpl
"""

from __future__ import annotations

import html as html_lib
import os
import re
import shutil
import sys
import zipfile
from dataclasses import dataclass, field
from html.parser import HTMLParser
from typing import Dict, List, Optional, Tuple
from xml.etree import ElementTree as ET

from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_UNDERLINE
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Mm, Pt, RGBColor

ROOT = r"e:\Paid Project\court-forms"
HTML_DIR = os.path.join(ROOT, "templates", "forms")
WORD_DIR = os.path.join(ROOT, "word-forms")
FORM3_CUSTOM_DOCX = os.path.join(
    ROOT, "templates", "docx", "profession-tax-enrolment-form-3", "v1", "template.docx"
)
MIGRATIONS_DIR = os.path.join(ROOT, "worker", "migrations")

FONT_NAME = "Noto Serif Gujarati"
COLOR_TEXT = (55, 65, 81)      # #374151 minor black for printed official wording & labels
COLOR_HEADING = (45, 55, 72)   # #2D3748 subtle charcoal for section headings
COLOR_ANSWER = (0, 0, 0)       # #000000 pure black strictly for bold user answers
COLOR_MUTED = (75, 85, 99)     # #4B5563 minor muted note text
PAGE_CONTENT_MM = 182.0
DOCX_DIR = os.path.join(ROOT, "templates", "docx")
RAW_DATE_SKEL_RE = re.compile(
    r"(?:\b0{1,2}\s*/\s*0{1,2}\s*/\s*(?:20|૨૦|00)[_\d]*|_{2,}\s*/\s*_{2,}\s*/\s*(?:20|૨૦)?[_\d]*|\bDD\s*/\s*MM\s*/\s*YYYY\b)",
    re.IGNORECASE,
)


@dataclass
class Node:
    tag: str  # "#text" for text node
    attrs: Dict[str, str] = field(default_factory=dict)
    text: str = ""
    children: List["Node"] = field(default_factory=list)

    @property
    def classes(self) -> set[str]:
        return set((self.attrs.get("class") or "").split())

    @property
    def style(self) -> Dict[str, str]:
        out: Dict[str, str] = {}
        raw = self.attrs.get("style") or ""
        for item in raw.split(";"):
            if ":" in item:
                k, v = item.split(":", 1)
                out[k.strip().lower()] = v.strip()
        return out

    def inner_text(self) -> str:
        if self.tag == "#text":
            return self.text
        if self.tag == "br":
            return "\n"
        return "".join(c.inner_text() for c in self.children)


VOID_TAGS = {"br", "hr", "img", "input", "meta", "link"}


class DomBuilder(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.root = Node("root")
        self.stack: List[Node] = [self.root]

    def handle_starttag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        t = tag.lower()
        attr_dict = {k.lower(): (v or "") for k, v in attrs}
        node = Node(t, attrs=attr_dict)
        self.stack[-1].children.append(node)
        if t not in VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag: str, attrs: List[Tuple[str, Optional[str]]]) -> None:
        t = tag.lower()
        attr_dict = {k.lower(): (v or "") for k, v in attrs}
        node = Node(t, attrs=attr_dict)
        self.stack[-1].children.append(node)

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        for idx in range(len(self.stack) - 1, 0, -1):
            if self.stack[idx].tag == t:
                del self.stack[idx:]
                break

    def handle_data(self, data: str) -> None:
        if not data:
            return
        self.stack[-1].children.append(Node("#text", text=data))


def parse_body_dom(html_str: str) -> Node:
    m = re.search(r"<body[^>]*>([\s\S]*)</body>", html_str, re.IGNORECASE)
    body = m.group(1) if m else html_str
    parser = DomBuilder()
    parser.feed(body)
    parser.close()
    # Unwrap top .cf-sheet wrapper if present
    non_ws = [c for c in parser.root.children if c.tag != "#text" or c.text.strip()]
    if len(non_ws) == 1 and "cf-sheet" in non_ws[0].classes:
        return non_ws[0]
    return parser.root


def set_cell_borders(
    cell,
    top: Optional[str] = "111827",
    bottom: Optional[str] = "111827",
    left: Optional[str] = "111827",
    right: Optional[str] = "111827",
    sz: str = "6",
    val: str = "single",
) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    for old in tcPr.findall(qn("w:tcBorders")):
        tcPr.remove(old)
    tcBorders = OxmlElement("w:tcBorders")
    for side, col in [("top", top), ("left", left), ("bottom", bottom), ("right", right)]:
        el = OxmlElement(f"w:{side}")
        if col is None:
            el.set(qn("w:val"), "nil")
        else:
            el.set(qn("w:val"), val)
            el.set(qn("w:sz"), sz)
            el.set(qn("w:space"), "0")
            el.set(qn("w:color"), col)
        tcBorders.append(el)
    tcPr.append(tcBorders)


def set_cell_margins(cell, top: int = 55, bottom: int = 55, left: int = 90, right: int = 90) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    for old in tcPr.findall(qn("w:tcMar")):
        tcPr.remove(old)
    tcMar = OxmlElement("w:tcMar")
    for side, val in [("top", top), ("bottom", bottom), ("left", left), ("right", right)]:
        el = OxmlElement(f"w:{side}")
        el.set(qn("w:w"), str(val))
        el.set(qn("w:type"), "dxa")
        tcMar.append(el)
    tcPr.append(tcMar)


def set_cell_shading(cell, fill_hex: str) -> None:
    tcPr = cell._tc.get_or_add_tcPr()
    tcPr.append(parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>'))


def mm_to_dxa(mm_val: float) -> int:
    return max(120, int(round(mm_val * 56.6929)))


def set_table_widths(table, widths_mm: List[float]) -> None:
    table.autofit = False
    tbl = table._tbl
    tblPr = tbl.tblPr
    total_dxa = sum(mm_to_dxa(w) for w in widths_mm)

    for old in tblPr.findall(qn("w:tblW")):
        tblPr.remove(old)
    tblW = OxmlElement("w:tblW")
    tblW.set(qn("w:w"), str(total_dxa))
    tblW.set(qn("w:type"), "dxa")
    tblPr.append(tblW)

    for old in tblPr.findall(qn("w:tblLayout")):
        tblPr.remove(old)
    tblLayout = OxmlElement("w:tblLayout")
    tblLayout.set(qn("w:type"), "fixed")
    tblPr.append(tblLayout)

    for old in tblPr.findall(qn("w:tblInd")):
        tblPr.remove(old)
    tblInd = OxmlElement("w:tblInd")
    tblInd.set(qn("w:w"), "0")
    tblInd.set(qn("w:type"), "dxa")
    tblPr.append(tblInd)

    # Rebuild tblGrid cleanly so Microsoft Word never overflows page margins
    old_grid = tbl.find(qn("w:tblGrid"))
    if old_grid is not None:
        tbl.remove(old_grid)
    new_grid = OxmlElement("w:tblGrid")
    for w in widths_mm:
        gc = OxmlElement("w:gridCol")
        gc.set(qn("w:w"), str(mm_to_dxa(w)))
        new_grid.append(gc)
    tblPr.addnext(new_grid)

    for row in table.rows:
        seen_tcs = set()
        col_idx = 0
        for cell in row.cells:
            if id(cell._tc) in seen_tcs:
                col_idx += 1
                continue
            seen_tcs.add(id(cell._tc))
            tcPr = cell._tc.get_or_add_tcPr()
            span_el = tcPr.find(qn("w:gridSpan"))
            span = int(span_el.get(qn("w:val"))) if span_el is not None else 1
            w_sum = sum(widths_mm[col_idx : col_idx + span])
            for old in tcPr.findall(qn("w:tcW")):
                tcPr.remove(old)
            tcW = OxmlElement("w:tcW")
            tcW.set(qn("w:w"), str(mm_to_dxa(w_sum)))
            tcW.set(qn("w:type"), "dxa")
            tcPr.insert(0, tcW)
            col_idx += 1


def set_row_cant_split(row) -> None:
    trPr = row._tr.get_or_add_trPr()
    if trPr.find(qn("w:cantSplit")) is None:
        trPr.append(OxmlElement("w:cantSplit"))


def set_row_min_height(row, mm_val: float) -> None:
    trPr = row._tr.get_or_add_trPr()
    trH = OxmlElement("w:trHeight")
    trH.set(qn("w:val"), str(int(mm_val * 56.6929)))
    trH.set(qn("w:hRule"), "atLeast")
    trPr.append(trH)


def add_run(
    p,
    text: str,
    bold: bool = False,
    size: float = 10.0,
    underline: Optional[WD_UNDERLINE] = None,
    color: Tuple[int, int, int] = COLOR_TEXT,
):
    is_token = text.startswith("{{") and text.endswith("}}")
    if is_token:
        bold = True
        color = COLOR_ANSWER
    elif color == COLOR_ANSWER:
        color = COLOR_TEXT
    if text and len(p.runs) > 0:
        prev_txt = p.runs[-1].text or ""
        if prev_txt and prev_txt[-1] not in (" ", "\xa0", "\n", "\t"):
            # Ensure a clean space after ':' / ':–' / ':-' before a {{placeholder}}
            if text.startswith("{{") and re.search(r":(?:–|-)?$", prev_txt):
                if p.runs[-1].font.underline is None:
                    p.runs[-1].text = prev_txt + " "
                else:
                    p.add_run(" ")
            # Prevent adjacent {{placeholder}} tokens or trailing label characters from mashing
            elif prev_txt.endswith("}}") and (text.startswith("{{") or re.match(r"^[A-Za-z0-9\u0A80-\u0AFF]", text)):
                text = " " + text
    r = p.add_run(text)
    r.bold = bold
    r.font.name = FONT_NAME
    rPr = r._element.get_or_add_rPr()
    rFonts = rPr.find(qn("w:rFonts"))
    if rFonts is None:
        rFonts = OxmlElement("w:rFonts")
        rPr.insert(0, rFonts)
    rFonts.set(qn("w:ascii"), FONT_NAME)
    rFonts.set(qn("w:hAnsi"), FONT_NAME)
    rFonts.set(qn("w:cs"), FONT_NAME)
    if bold and rPr.find(qn("w:bCs")) is None:
        rPr.append(OxmlElement("w:bCs"))
    r.font.size = Pt(size)
    r.font.color.rgb = RGBColor(*color)
    if underline is not None:
        r.font.underline = underline
    return r


TOKEN_RE = re.compile(r"(\{\{(?:#cb:|photo:)?[a-zA-Z0-9_]+\}\})")


def emit_text_with_tokens(
    p,
    raw: str,
    bold: bool,
    size: float,
    underline: Optional[WD_UNDERLINE],
    color: Tuple[int, int, int],
) -> None:
    # Normalize internal HTML whitespace (preserve short non-breaking spaces, collapse excessive gaps)
    cleaned = html_lib.unescape(raw).replace("\r", "").replace("\n", " ")
    cleaned = re.sub(r"[ \t]+", " ", cleaned)
    cleaned = re.sub(r"(?:\xa0| ){3,}", "  ", cleaned)
    cleaned = re.sub(r"(:(?:–|-)?)\{\{", r"\1 {{", cleaned)
    cleaned = RAW_DATE_SKEL_RE.sub("", cleaned)
    if not cleaned:
        return
    static_color = COLOR_TEXT if color == COLOR_ANSWER else color
    parts = TOKEN_RE.split(cleaned)
    for part in parts:
        if not part:
            continue
        if part.startswith("{{") and part.endswith("}}"):
            inner = part[2:-2].strip()
            if inner.startswith("#cb:"):
                key = inner[4:].strip()
                add_run(p, f"{{{{{key}}}}}", bold=True, size=max(size, 10.0), color=COLOR_ANSWER)
            elif inner.startswith("photo:"):
                key = inner[6:].strip()
                add_run(p, f"{{{{{key}}}}}", bold=True, size=7.2, color=COLOR_ANSWER)
            else:
                add_run(
                    p,
                    f"{{{{{inner}}}}}",
                    bold=True,
                    size=size,
                    underline=underline,
                    color=COLOR_ANSWER,
                )
        else:
            add_run(p, part, bold=bold, size=size, underline=underline, color=static_color)


def render_inline_children(
    p,
    node: Node,
    bold: bool = False,
    size: float = 10.0,
    underline: Optional[WD_UNDERLINE] = None,
    color: Tuple[int, int, int] = COLOR_TEXT,
) -> None:
    for idx, child in enumerate(node.children):
        if child.tag == "#text":
            emit_text_with_tokens(p, child.text, bold=bold, size=size, underline=underline, color=color)
        elif child.tag == "br":
            p.add_run("\n")
        else:
            cls = child.classes
            st = child.style
            c_bold = bold
            c_ul = underline
            if "ans-dot" in cls:
                c_ul = WD_UNDERLINE.DOTTED
            elif "ans-solid" in cls:
                c_ul = WD_UNDERLINE.SINGLE
            elif "underline-title" in cls or "underline" in st.get("text-decoration", ""):
                c_ul = WD_UNDERLINE.SINGLE
            # Static printed text stays regular minor black (#374151); {{tokens}} always become Bold #000000 inside emit_text_with_tokens
            c_col = COLOR_HEADING if child.tag in ("strong", "b") else color
            if "muted-note" in cls:
                c_col = COLOR_MUTED
            if child.tag in ("div", "p") and p.runs and (p.runs[-1].text or "").strip():
                p.add_run("\n")
            render_inline_children(p, child, bold=c_bold, size=size, underline=c_ul, color=c_col)


def render_cell_content(
    cell,
    node: Node,
    default_align=WD_ALIGN_PARAGRAPH.LEFT,
    bold: bool = False,
    size: float = 9.8,
    color: Tuple[int, int, int] = COLOR_TEXT,
    before: float = 1.0,
    after: float = 1.5,
    line_spacing: float = 1.15,
) -> None:
    """Render block-level child divs/paragraphs on separate Word paragraphs inside a cell."""
    has_block = any(c.tag in ("div", "p") for c in node.children)
    if not has_block:
        p = cell.paragraphs[0]
        p.alignment = default_align
        clean_p_spacing(p, before=before, after=after, line_spacing=line_spacing)
        render_inline_children(p, node, bold=bold, size=size, color=color)
        return

    first_used = False
    for child in node.children:
        if child.tag == "#text":
            if not child.text.strip():
                continue
            p = cell.paragraphs[0] if not first_used else cell.add_paragraph()
            first_used = True
            p.alignment = default_align
            clean_p_spacing(p, before=before, after=after, line_spacing=line_spacing)
            emit_text_with_tokens(p, child.text, bold=bold, size=size, underline=None, color=color)
        elif child.tag in ("div", "p"):
            if not child.inner_text().strip() and not find_descendants(child, "cb-box"):
                continue
            p = cell.paragraphs[0] if not first_used else cell.add_paragraph()
            first_used = True
            p.alignment = align_from_node(child, default_align)
            clean_p_spacing(p, before=0.8, after=1.2, line_spacing=line_spacing)
            st = child.style
            c_bold = bold or st.get("font-weight") in ("700", "bold", "600")
            c_sz = parse_px_or_pt_size(st, size)
            c_col = COLOR_MUTED if "muted-note" in child.classes else color
            render_inline_children(p, child, bold=c_bold, size=c_sz, color=c_col)
        else:
            p = cell.paragraphs[0] if not first_used else cell.add_paragraph()
            first_used = True
            p.alignment = default_align
            clean_p_spacing(p, before=before, after=after, line_spacing=line_spacing)
            render_inline_children(p, child, bold=bold, size=size, color=color)


def parse_px_or_pt_size(style: Dict[str, str], default: float = 10.0) -> float:
    fs = style.get("font-size", "")
    m = re.match(r"([\d.]+)\s*pt", fs)
    if m:
        return float(m.group(1))
    return default


def align_from_node(node: Node, default=WD_ALIGN_PARAGRAPH.LEFT):
    ta = node.style.get("text-align", "").lower()
    if ta == "center":
        return WD_ALIGN_PARAGRAPH.CENTER
    if ta == "right":
        return WD_ALIGN_PARAGRAPH.RIGHT
    if ta == "justify":
        return WD_ALIGN_PARAGRAPH.JUSTIFY
    return default


def clean_p_spacing(p, before: float = 1.5, after: float = 2.5, line_spacing: float = 1.15) -> None:
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = line_spacing


def find_descendants(node: Node, cls_name: str) -> List[Node]:
    out: List[Node] = []
    for c in node.children:
        if c.tag != "#text":
            if cls_name in c.classes:
                out.append(c)
            out.extend(find_descendants(c, cls_name))
    return out


def render_table_node(container, node: Node, total_width_mm: float = PAGE_CONTENT_MM) -> None:
    cls = node.classes
    is_kv = "cf-kv" in cls
    is_grid = "cf-table" in cls
    base_size = parse_px_or_pt_size(node.style, 9.5 if is_grid else 9.8)

    tr_nodes: List[Tuple[Node, bool]] = []
    for child in node.children:
        if child.tag in ("thead", "tbody", "tfoot"):
            is_head = child.tag == "thead"
            for r in child.children:
                if r.tag == "tr":
                    tr_nodes.append((r, is_head))
        elif child.tag == "tr":
            tr_nodes.append((child, False))

    if not tr_nodes:
        return

    # Compute max column count accounting for colspan/rowspan
    occupied: Dict[Tuple[int, int], bool] = {}
    max_cols = 0
    for r_idx, (tr, _) in enumerate(tr_nodes):
        col = 0
        for td in tr.children:
            if td.tag not in ("td", "th"):
                continue
            while occupied.get((r_idx, col)):
                col += 1
            cs = max(1, int(td.attrs.get("colspan") or 1))
            rs = max(1, int(td.attrs.get("rowspan") or 1))
            for rr in range(r_idx, r_idx + rs):
                for cc in range(col, col + cs):
                    occupied[(rr, cc)] = True
            col += cs
        max_cols = max(max_cols, col)

    if max_cols == 0:
        return

    tbl = container.add_table(rows=len(tr_nodes), cols=max_cols)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Infer column widths
    col_widths = [total_width_mm / max_cols] * max_cols
    if is_kv and max_cols == 2:
        # Infer label column width smoothly based on total_width_mm and longest label
        max_lbl_len = 0
        explicit_px = None
        for tr, _ in tr_nodes:
            tds = [x for x in tr.children if x.tag in ("td", "th")]
            if tds and "lbl" in tds[0].classes:
                max_lbl_len = max(max_lbl_len, len(tds[0].inner_text().strip()))
                w_st = tds[0].style.get("width", "")
                if w_st.endswith("px") and explicit_px is None:
                    explicit_px = float(w_st[:-2]) * 0.264
        if explicit_px is not None:
            lbl_w = max(22.0, min(total_width_mm * 0.5, explicit_px))
        elif total_width_mm < 100:
            lbl_w = 24.0
        elif max_lbl_len > 28:
            lbl_w = 68.0
        elif max_lbl_len > 14:
            lbl_w = 50.0
        else:
            lbl_w = 32.0
        col_widths = [lbl_w, max(28.0, total_width_mm - lbl_w)]
    elif is_grid:
        # Respect explicit th/td px or % hints on the first header/body row
        first_tds = [x for x in tr_nodes[0][0].children if x.tag in ("td", "th")]
        if len(first_tds) == max_cols:
            hinted: List[Optional[float]] = []
            for td in first_tds:
                wst = td.style.get("width", "")
                if wst.endswith("%"):
                    hinted.append(total_width_mm * float(wst[:-1]) / 100.0)
                elif wst.endswith("px"):
                    hinted.append(max(12.0, min(total_width_mm * 0.65, float(wst[:-2]) * 0.264)))
                elif td.inner_text().strip() in ("અ.નં.", "અ.નં", "Sr.", "ક્રમ"):
                    hinted.append(13.0)
                else:
                    hinted.append(None)
            fixed_sum = sum(x for x in hinted if x is not None)
            flex_cnt = sum(1 for x in hinted if x is None)
            if flex_cnt > 0 and fixed_sum < total_width_mm - 20:
                rem = (total_width_mm - fixed_sum) / flex_cnt
                col_widths = [x if x is not None else rem for x in hinted]
            elif all(x is not None for x in hinted) and fixed_sum > 0:
                scale = total_width_mm / fixed_sum
                col_widths = [float(x) * scale for x in hinted]

    occupied.clear()
    for r_idx, (tr, in_thead) in enumerate(tr_nodes):
        row = tbl.rows[r_idx]
        set_row_cant_split(row)
        col = 0
        for td in tr.children:
            if td.tag not in ("td", "th"):
                continue
            while occupied.get((r_idx, col)):
                col += 1
            cs = max(1, int(td.attrs.get("colspan") or 1))
            rs = max(1, int(td.attrs.get("rowspan") or 1))
            for rr in range(r_idx, r_idx + rs):
                for cc in range(col, col + cs):
                    occupied[(rr, cc)] = True

            cell = tbl.cell(r_idx, col)
            if cs > 1 or rs > 1:
                end_r = min(len(tr_nodes) - 1, r_idx + rs - 1)
                end_c = min(max_cols - 1, col + cs - 1)
                cell = cell.merge(tbl.cell(end_r, end_c))

            is_th = td.tag == "th" or in_thead
            is_ans = "ans-cell" in td.classes
            if is_grid:
                set_cell_borders(cell, sz="4")
                set_cell_margins(cell, top=55, bottom=55, left=80, right=80)
                if is_th:
                    set_cell_shading(cell, "F1F5F9")
            else:
                set_cell_borders(cell, None, None, None, None)
                set_cell_margins(cell, top=25, bottom=25, left=35, right=35)

            cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            default_align = WD_ALIGN_PARAGRAPH.CENTER if is_th else align_from_node(td, WD_ALIGN_PARAGRAPH.LEFT)
            render_cell_content(
                cell,
                td,
                default_align=default_align,
                bold=False,
                size=base_size,
                color=COLOR_HEADING if is_th else COLOR_TEXT,
                before=1.0,
                after=1.5,
                line_spacing=1.15,
            )
            col += cs

    set_table_widths(tbl, col_widths)


def render_box_node(cell, node: Node, is_bordered: bool = True, border_sz: str = "6") -> None:
    if is_bordered:
        set_cell_borders(cell, sz=border_sz)
        set_cell_margins(cell, top=60, bottom=60, left=80, right=80)
    else:
        set_cell_borders(cell, None, None, None, None)
        set_cell_margins(cell, top=25, bottom=25, left=40, right=40)
    box_align = WD_ALIGN_PARAGRAPH.CENTER if ("photo-frame" in node.classes or "stamp-box" in node.classes or "barcode-box" in node.classes) else align_from_node(node, WD_ALIGN_PARAGRAPH.LEFT)
    box_size = 9.0 if ("photo-frame" in node.classes or "stamp-box" in node.classes or "barcode-box" in node.classes) else 9.8
    render_cell_content(cell, node, default_align=box_align, size=box_size, before=1.0, after=1.5, line_spacing=1.12)


def render_block_list(doc, nodes: List[Node], first_page_flag: List[bool]) -> None:
    for node in nodes:
        if node.tag == "#text":
            txt = node.text.strip()
            if txt:
                p = doc.add_paragraph()
                clean_p_spacing(p)
                emit_text_with_tokens(p, txt, bold=False, size=10.0, underline=None, color=COLOR_TEXT)
            continue

        cls = node.classes
        st = node.style

        if "page-break" in cls:
            if first_page_flag[0]:
                doc.add_page_break()
            continue

        first_page_flag[0] = True

        if "top-meta" in cls:
            spans = [c for c in node.children if c.tag != "#text"]
            tbl = doc.add_table(rows=1, cols=2)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_widths(tbl, [91.0, 91.0])
            for idx in range(2):
                cell = tbl.cell(0, idx)
                set_cell_borders(cell, None, None, None, None)
                set_cell_margins(cell, top=10, bottom=20, left=10, right=10)
                p = cell.paragraphs[0]
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT if idx == 0 else WD_ALIGN_PARAGRAPH.RIGHT
                clean_p_spacing(p, before=0.0, after=1.0)
                if idx < len(spans):
                    render_inline_children(p, spans[idx], size=9.0, color=COLOR_MUTED)
            continue

        if "center-title" in cls:
            has_block_children = any(c.tag in ("h1", "h2", "h3", "div", "p") for c in node.children)
            if not has_block_children:
                p = doc.add_paragraph()
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                clean_p_spacing(p, before=2.0, after=3.0)
                render_inline_children(p, node, bold=False, size=10.5, color=COLOR_HEADING)
            else:
                for c in node.children:
                    if c.tag == "#text":
                        t = c.text.strip()
                        if t:
                            p = doc.add_paragraph()
                            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                            clean_p_spacing(p, before=1.5, after=2.0)
                            emit_text_with_tokens(p, t, bold=False, size=10.5, underline=None, color=COLOR_HEADING)
                    elif "box-header" in c.classes:
                        btbl = doc.add_table(rows=1, cols=1)
                        btbl.alignment = WD_TABLE_ALIGNMENT.CENTER
                        set_table_widths(btbl, [90.0])
                        cell = btbl.cell(0, 0)
                        set_cell_borders(cell, sz="10")
                        set_cell_margins(cell, top=55, bottom=55, left=120, right=120)
                        p = cell.paragraphs[0]
                        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                        clean_p_spacing(p, before=0, after=0)
                        render_inline_children(p, c, bold=True, size=12.0, color=COLOR_HEADING)
                    elif "sig-line" in c.classes:
                        p = doc.add_paragraph()
                        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                        clean_p_spacing(p, before=10.0, after=1.5)
                        add_run(p, "______________________________", bold=False, size=10.0)
                    else:
                        sz = 13.0 if c.tag == "h1" else 11.5 if c.tag == "h2" else 10.5 if c.tag == "h3" else 10.0
                        is_ul = WD_UNDERLINE.SINGLE if "underline-title" in c.classes else None
                        p = doc.add_paragraph()
                        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                        clean_p_spacing(p, before=1.5, after=2.5)
                        render_inline_children(p, c, bold=(c.tag == "h1"), size=sz, underline=is_ul, color=COLOR_HEADING if c.tag in ("h1", "h2", "h3") else COLOR_TEXT)
            continue

        if "header-3col" in cls:
            children = [c for c in node.children if c.tag != "#text"]
            tbl = doc.add_table(rows=1, cols=3)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_row_cant_split(tbl.rows[0])
            set_row_min_height(tbl.rows[0], 31.0)
            set_table_widths(tbl, [30.0, 30.0, 122.0])
            # Col 0: photo box
            if len(children) >= 1:
                c0 = tbl.cell(0, 0)
                c0.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                render_box_node(c0, children[0], is_bordered=True, border_sz="6")
            # Col 1: stamp box
            if len(children) >= 2:
                c1 = tbl.cell(0, 1)
                c1.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                render_box_node(c1, children[1], is_bordered=True, border_sz="6")
            # Col 2: kv table or text
            c2 = tbl.cell(0, 2)
            set_cell_borders(c2, None, None, None, None)
            set_cell_margins(c2, top=20, bottom=20, left=100, right=20)
            c2.vertical_alignment = WD_ALIGN_VERTICAL.TOP
            if len(children) >= 3:
                kv_node = children[2]
                if kv_node.tag == "table":
                    p0 = c2.paragraphs[0]
                    clean_p_spacing(p0, 0, 0)
                    render_table_node(c2, kv_node, total_width_mm=118.0)
                    # Remove extra empty leading paragraph if clean
                    if len(c2.paragraphs) > 1 and not p0.text:
                        p0._element.getparent().remove(p0._element)
                else:
                    render_box_node(c2, kv_node, is_bordered=False)
            continue

        if "header-split" in cls:
            children = [c for c in node.children if c.tag != "#text"]
            right_is_direct_box = len(children) >= 2 and bool(
                children[1].classes & {"photo-frame", "stamp-box", "barcode-box"}
            )
            col_pair = [148.0, 34.0] if right_is_direct_box else [98.0, 84.0]
            tbl = doc.add_table(rows=1, cols=2)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_row_cant_split(tbl.rows[0])
            set_table_widths(tbl, col_pair)
            for idx in range(2):
                cell = tbl.cell(0, idx)
                set_cell_borders(cell, None, None, None, None)
                set_cell_margins(cell, top=20, bottom=20, left=30, right=30)
                if idx >= len(children):
                    continue
                ch = children[idx]
                p = cell.paragraphs[0]
                p.alignment = WD_ALIGN_PARAGRAPH.LEFT if idx == 0 else WD_ALIGN_PARAGRAPH.RIGHT
                clean_p_spacing(p, before=1.0, after=2.0)
                photos = find_descendants(ch, "photo-frame")
                stamps = find_descendants(ch, "stamp-box")
                barcodes = find_descendants(ch, "barcode-box")
                is_box = "photo-frame" in ch.classes or "stamp-box" in ch.classes or "barcode-box" in ch.classes
                if is_box:
                    set_cell_borders(cell, sz="6")
                    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    render_inline_children(p, ch, size=9.0)
                elif photos or stamps or barcodes:
                    # Render non-box lines first, then miniature nested bordered box
                    for sub in ch.children:
                        if sub.tag == "#text":
                            t = sub.text.strip()
                            if t:
                                emit_text_with_tokens(p, t, False, 9.5, None, COLOR_TEXT)
                        elif sub.classes & {"photo-frame", "stamp-box", "barcode-box"}:
                            sub_tbl = cell.add_table(rows=1, cols=1)
                            sub_tbl.alignment = WD_TABLE_ALIGNMENT.RIGHT if idx == 1 else WD_TABLE_ALIGNMENT.LEFT
                            set_table_widths(sub_tbl, [31.0])
                            if "photo-frame" in sub.classes:
                                set_row_min_height(sub_tbl.rows[0], 30.0)
                            sc = sub_tbl.cell(0, 0)
                            sc.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
                            render_box_node(sc, sub, is_bordered=True, border_sz="6")
                        else:
                            sp = p if (not p.text and not p.runs) else cell.add_paragraph()
                            sp.alignment = WD_ALIGN_PARAGRAPH.RIGHT if idx == 1 else WD_ALIGN_PARAGRAPH.LEFT
                            clean_p_spacing(sp, 1.0, 1.5)
                            render_inline_children(sp, sub, size=9.5)
                    if len(cell.paragraphs) > 1 and not cell.paragraphs[0].text and not cell.paragraphs[0].runs:
                        cell.paragraphs[0]._element.getparent().remove(cell.paragraphs[0]._element)
                else:
                    render_cell_content(cell, ch, default_align=WD_ALIGN_PARAGRAPH.LEFT if idx == 0 else WD_ALIGN_PARAGRAPH.RIGHT, size=9.8)
            continue

        if "sig-row" in cls:
            children = [c for c in node.children if c.tag != "#text"]
            tbl = doc.add_table(rows=1, cols=2)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_row_cant_split(tbl.rows[0])
            set_table_widths(tbl, [88.0, 94.0])
            for idx in range(2):
                cell = tbl.cell(0, idx)
                set_cell_borders(cell, None, None, None, None)
                set_cell_margins(cell, top=40, bottom=20, left=30, right=30)
                cell.vertical_alignment = WD_ALIGN_VERTICAL.BOTTOM
                if idx >= len(children):
                    continue
                ch = children[idx]
                if ch.tag == "table":
                    p0 = cell.paragraphs[0]
                    clean_p_spacing(p0, 0, 0)
                    render_table_node(cell, ch, total_width_mm=84.0)
                    if len(cell.paragraphs) > 1 and not p0.text:
                        p0._element.getparent().remove(p0._element)
                elif "sig-block" in ch.classes:
                    p = cell.paragraphs[0]
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    clean_p_spacing(p, before=8.0, after=1.5)
                    sub_divs = [s for s in ch.children if s.tag != "#text"]
                    if sub_divs:
                        for si, sd in enumerate(sub_divs):
                            sp = p if si == 0 else cell.add_paragraph()
                            sp.alignment = WD_ALIGN_PARAGRAPH.CENTER
                            clean_p_spacing(sp, before=6.0 if si == 0 else 1.5, after=1.5)
                            if "sig-line" in sd.classes:
                                txt_in = sd.inner_text().strip()
                                if txt_in:
                                    render_inline_children(sp, sd, bold=True, size=9.8, underline=WD_UNDERLINE.DOTTED, color=COLOR_ANSWER)
                                else:
                                    add_run(sp, "____________________________", bold=False, size=9.5)
                            else:
                                render_inline_children(sp, sd, size=9.5)
                    else:
                        render_inline_children(p, ch, size=9.5)
                else:
                    p = cell.paragraphs[0]
                    p.alignment = WD_ALIGN_PARAGRAPH.LEFT if idx == 0 else WD_ALIGN_PARAGRAPH.CENTER
                    clean_p_spacing(p, before=2.0, after=2.0)
                    render_inline_children(p, ch, size=9.8)
            continue

        if node.tag == "table":
            render_table_node(doc, node, total_width_mm=PAGE_CONTENT_MM)
            continue

        if node.tag in ("ol", "ul"):
            items = [c for c in node.children if c.tag == "li"]
            for idx, li in enumerate(items, start=1):
                p = doc.add_paragraph()
                p.paragraph_format.left_indent = Mm(7)
                p.paragraph_format.first_line_indent = Mm(-4.5)
                clean_p_spacing(p, before=1.0, after=2.0, line_spacing=1.15)
                prefix = f"{idx}. " if node.tag == "ol" else "• "
                add_run(p, prefix, bold=False, size=9.5, color=COLOR_TEXT)
                render_inline_children(p, li, size=9.5)
            continue

        if "declaration-box" in cls and st.get("border"):
            tbl = doc.add_table(rows=1, cols=1)
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            set_table_widths(tbl, [PAGE_CONTENT_MM])
            cell = tbl.cell(0, 0)
            set_cell_borders(cell, sz="6")
            set_cell_margins(cell, top=60, bottom=60, left=90, right=90)
            p = cell.paragraphs[0]
            clean_p_spacing(p, 1.5, 2.0)
            render_inline_children(p, node, size=9.8)
            continue

        if node.tag in ("h1", "h2", "h3"):
            sz = 13.0 if node.tag == "h1" else 11.5 if node.tag == "h2" else 10.5
            p = doc.add_paragraph()
            p.alignment = align_from_node(node, WD_ALIGN_PARAGRAPH.LEFT)
            clean_p_spacing(p, before=3.0, after=2.5)
            ul = WD_UNDERLINE.SINGLE if "underline-title" in cls else None
            render_inline_children(p, node, bold=(node.tag == "h1"), size=sz, underline=ul, color=COLOR_HEADING)
            continue

        if node.tag == "p" or node.tag == "div":
            # If div contains block elements, recurse cleanly
            has_block = any(c.tag in ("div", "table", "p", "ol", "ul", "h1", "h2", "h3") for c in node.children)
            if has_block and node.tag == "div" and "subject-line" not in cls and "sig-line" not in cls:
                render_block_list(doc, node.children, first_page_flag)
                continue

            if "stamp-box" in cls or "barcode-box" in cls or "photo-frame" in cls or "box-header" in cls:
                btbl = doc.add_table(rows=1, cols=1)
                btbl.alignment = WD_TABLE_ALIGNMENT.CENTER
                set_table_widths(btbl, [65.0])
                cell = btbl.cell(0, 0)
                render_box_node(cell, node, is_bordered=True, border_sz="6")
                continue

            p = doc.add_paragraph()
            if "subject-line" in cls:
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                clean_p_spacing(p, before=4.0, after=4.0)
                render_inline_children(p, node, bold=False, size=10.8, color=COLOR_HEADING)
            elif "para-indent" in cls:
                p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
                p.paragraph_format.first_line_indent = Mm(8)
                clean_p_spacing(p, before=2.5, after=3.0, line_spacing=1.2)
                render_inline_children(p, node, size=parse_px_or_pt_size(st, 10.0))
            elif "para" in cls:
                p.alignment = align_from_node(node, WD_ALIGN_PARAGRAPH.JUSTIFY)
                clean_p_spacing(p, before=2.0, after=2.5, line_spacing=1.18)
                render_inline_children(p, node, size=parse_px_or_pt_size(st, 9.8))
            else:
                p.alignment = align_from_node(node, WD_ALIGN_PARAGRAPH.LEFT)
                clean_p_spacing(p, before=2.0, after=2.5, line_spacing=1.16)
                is_ul = WD_UNDERLINE.SINGLE if "underline" in st.get("text-decoration", "") else None
                render_inline_children(p, node, bold=False, size=parse_px_or_pt_size(st, 9.8), underline=is_ul)


def convert_html_to_docx(html_path: str, out_docx_path: str) -> None:
    html_str = open(html_path, "r", encoding="utf-8").read()
    root = parse_body_dom(html_str)

    doc = Document()
    sec = doc.sections[0]
    sec.page_width = Mm(210)
    sec.page_height = Mm(297)
    sec.top_margin = Mm(13)
    sec.bottom_margin = Mm(13)
    sec.left_margin = Mm(14)
    sec.right_margin = Mm(14)

    normal = doc.styles["Normal"]
    normal.font.name = FONT_NAME
    normal.font.size = Pt(10.0)
    normal.font.color.rgb = RGBColor(*COLOR_TEXT)

    first_page_flag = [False]
    render_block_list(doc, root.children, first_page_flag)
    os.makedirs(os.path.dirname(out_docx_path), exist_ok=True)
    doc.save(out_docx_path)


def load_sql_fields(slug: str) -> set[str]:
    fields: set[str] = set()
    form_id = None
    for fn in sorted(os.listdir(MIGRATIONS_DIR)):
        if not fn.endswith(".sql"):
            continue
        sql = open(os.path.join(MIGRATIONS_DIR, fn), "r", encoding="utf-8").read()
        m = re.search(rf"\(\s*'(form-\d+)',\s*'{re.escape(slug)}'", sql, re.MULTILINE)
        if m:
            form_id = m.group(1)
    if not form_id:
        return fields
    for fn in sorted(os.listdir(MIGRATIONS_DIR)):
        if not fn.endswith(".sql"):
            continue
        sql = open(os.path.join(MIGRATIONS_DIR, fn), "r", encoding="utf-8").read()
        for fk in re.findall(rf"\('{form_id}-[^']+',\s*'{form_id}',\s*'([^']+)'", sql):
            fields.add(fk)
        for fk in re.findall(rf"DELETE FROM form_fields WHERE form_id = '{form_id}' AND field_key = '([^']+)'", sql):
            fields.discard(fk)
    return fields


def audit_docx(slug: str, docx_path: str) -> Tuple[int, List[str], List[str], List[str]]:
    placeholders: set[str] = set()
    unbolded: List[str] = []
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    with zipfile.ZipFile(docx_path, "r") as zf:
        for name in zf.namelist():
            if not re.match(r"word/(document|header\d*|footer\d*)\.xml$", name):
                continue
            root = ET.fromstring(zf.read(name))
            for p in root.findall(".//w:p", ns):
                full_text = "".join((t.text or "") for t in p.findall(".//w:t", ns))
                for m in re.finditer(r"\{\{([^{}]+)\}\}", full_text):
                    key = m.group(1).strip().lstrip("%")
                    placeholders.add(key)
                for r in p.findall(".//w:r", ns):
                    rt = "".join((t.text or "") for t in r.findall("w:t", ns))
                    if "{{" in rt:
                        rPr = r.find("w:rPr", ns)
                        is_bold = rPr is not None and rPr.find("w:b", ns) is not None
                        if not is_bold:
                            unbolded.append(rt)
    db_fields = load_sql_fields(slug)
    missing = sorted(db_fields - placeholders)
    orphan = sorted(placeholders - db_fields - {"photo"})
    return len(placeholders), missing, orphan, unbolded


def main() -> int:
    os.makedirs(WORD_DIR, exist_ok=True)
    html_files = sorted(f for f in os.listdir(HTML_DIR) if f.endswith(".html"))
    converted = 0
    errors = 0
    for fn in html_files:
        slug = fn[:-5]
        out_docx = os.path.join(WORD_DIR, f"{slug}.docx")
        tpl_docx = os.path.join(DOCX_DIR, slug, "v1", "template.docx")
        os.makedirs(os.path.dirname(tpl_docx), exist_ok=True)
        if slug == "profession-tax-enrolment-form-3" and os.path.isfile(FORM3_CUSTOM_DOCX):
            shutil.copy2(FORM3_CUSTOM_DOCX, out_docx)
        else:
            convert_html_to_docx(os.path.join(HTML_DIR, fn), out_docx)
            shutil.copy2(out_docx, tpl_docx)
        cnt, missing, orphan, unbolded = audit_docx(slug, out_docx)
        size_kb = os.path.getsize(out_docx) // 1024
        print(f"[{slug}] -> {size_kb} KB | placeholders={cnt} missing={missing} orphan={orphan} unbolded={unbolded}")
        if missing or orphan or unbolded:
            errors += 1
        converted += 1
    print(f"DONE: converted={converted} forms into {WORD_DIR} | parity_errors={errors}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
