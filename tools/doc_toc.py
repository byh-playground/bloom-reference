"""Generate source Markdown tables of contents without changing their headings."""
from __future__ import annotations

import html
import re
import subprocess
import unicodedata
from pathlib import Path
from urllib.parse import unquote

import markdown

MIN_LINES_REQUIRING_TOC = 50
BEGIN = "<!-- bloom-toc:begin -->"
END = "<!-- bloom-toc:end -->"
BLOCK = re.compile(rf"^{re.escape(BEGIN)}\n.*?^{re.escape(END)}\n(?:\n)?", re.M | re.S)
FRONT_MATTER = re.compile(r"\A---\n(?:(?!^---$).)*^---\n(?:\n)?", re.M | re.S)
TITLE = re.compile(r"\A# [^\n]+\n(?:\n)?")
# A short document can still carry a hand-written list of section links.
MANUAL_TOC = re.compile(
    r"^##[ \t]+(?:목차|Table of Contents)[ \t]*\n"
    r"\n?(?:[ \t]*(?:[-*+]|\d+\.)[ \t]+\[[^\n]+\]\(#[^\s)]+\)[ \t]*(?:\n|$))+\n?",
    re.M,
)
TRAILING_ATTRS = re.compile(r"\s*\{[^{}]*\}\s*$")
STABLE_ANCHOR = re.compile(r'^<a name="[a-zA-Z0-9_-]+"></a><!-- bloom-anchor -->\n\n', re.M)
EXPLICIT_HEADING = re.compile(r"^#{1,6} .+? \{#([a-zA-Z0-9_-]+)\}\s*$")


def front_offset(text: str) -> int:
    offset = match.end() if (match := FRONT_MATTER.match(text)) else 0
    if match := TITLE.match(text[offset:]):
        offset += match.end()
    return offset


def strip_generated(text: str) -> str:
    """Strip the front TOC and reserved generated anchor markers."""
    offset = front_offset(text)
    if match := BLOCK.match(text, offset):
        return STABLE_ANCHOR.sub("", text[:offset] + text[match.end():])
    if text.startswith(BEGIN, offset):
        raise ValueError("생성 목차의 닫는 표시가 없습니다.")
    return STABLE_ANCHOR.sub("", text)


def stable_anchors(text: str) -> str:
    """Expose the existing wiki ID as a GitHub custom anchor (generated, not a second owner)."""
    lines = []
    fence = None
    for line in STABLE_ANCHOR.sub("", text).splitlines(keepends=True):
        if match := re.match(r"^(`{3,}|~{3,})(.*)$", line):
            marker, tail = match.groups()
            if fence is None:
                fence = marker
            elif marker[0] == fence[0] and len(marker) >= len(fence) and not tail.strip():
                fence = None
        elif fence is None and (match := EXPLICIT_HEADING.fullmatch(line.rstrip("\n"))):
            lines.append(f'<a name="{match[1]}"></a><!-- bloom-anchor -->\n\n')
        lines.append(line)
    return "".join(lines)


def heading_tree(text: str, *, github: bool) -> list[dict]:
    extensions = ["fenced_code", "toc", "md_in_html"]
    options = {"toc_depth": "1-6"}
    if github:
        used: set[str] = set()

        def slug(value: str, _separator: str) -> str:
            # GitHub keeps Unicode letters/marks/numbers, hyphens and underscores.
            # The Python-Markdown {#id} suffix is visible text on GitHub.
            base = "".join(
                "-" if ch == " " else ch
                for ch in value.lower()
                if ch in " _-" or unicodedata.category(ch)[0] in "LMN"
            )
            candidate = base
            suffix = 0
            while candidate in used:
                suffix += 1
                candidate = f"{base}-{suffix}"
            used.add(candidate)
            return candidate

        options["slugify"] = slug
    else:
        extensions.append("attr_list")
    parser = markdown.Markdown(
        extensions=extensions, extension_configs={"toc": options}
    )
    front = FRONT_MATTER.match(text)
    parser.convert(text[front.end():] if front else text)
    return parser.toc_tokens


def flatten(tokens: list[dict]):
    for heading in tokens:
        yield heading
        yield from flatten(heading["children"])


def source_with_toc(text: str) -> str:
    body = strip_generated(text)
    content = FRONT_MATTER.sub("", body)
    line_count = len(content.splitlines())
    manual = MANUAL_TOC.search(content)
    if manual and any(
        h["level"] == 2 and html.unescape(h["name"]) in {"목차", "Table of Contents"}
        for h in flatten(heading_tree(body, github=True))
    ):
        line_count -= len(manual[0].splitlines())
    if line_count < MIN_LINES_REQUIRING_TOC and not BLOCK.match(text, front_offset(text)):
        return stable_anchors(body)
    headings = [h for h in flatten(heading_tree(body, github=True)) if h["level"] in (2, 3)]
    if not headings:
        raise ValueError("목차를 만들 H2/H3 제목이 없습니다.")
    if any(TRAILING_ATTRS.sub("", html.unescape(h["name"])).strip() in {"목차", "Table of Contents"} for h in headings):
        raise ValueError("기존 수동 목차를 정리한 뒤 생성하세요. AGENTS.md만 수동 관리합니다.")
    base = min(h["level"] for h in headings)
    entries = []
    for h in headings:
        label = TRAILING_ATTRS.sub("", html.unescape(h["name"])).strip()
        label = re.sub(r"([\\\[\]])", r"\\\1", label)
        entries.append(f'{"    " * (h["level"] - base)}- [{label}](#{h["id"]})')
    offset = front_offset(body)
    return stable_anchors(body[:offset] + "\n".join((BEGIN, "## 목차", "", *entries, END, "", "")) + body[offset:])


def check_manual_toc(text: str) -> None:
    headings = list(flatten(heading_tree(text, github=False)))
    toc = next((h for h in headings if html.unescape(h["name"]) == "목차"), None)
    block = re.search(r"^## 목차(?:\s[^\n]*)?\n(.*?)(?=^## |\Z)", text, re.M | re.S)
    if not toc or not block or len(text[:block.start()].splitlines()) > 30:
        raise ValueError("문서 앞에 수동 목차가 필요합니다.")
    targets = [unquote(x) for x in re.findall(r"\]\(#([^\s)]+)\)", block[1])]
    known = {h["id"] for h in headings} - {toc["id"]}
    if not targets or set(targets) - known:
        raise ValueError(f"수동 목차에 유효하지 않은 링크가 있습니다: {sorted(set(targets) - known)}")


def planned_changes(root: Path, *, entry_text: str | None = None) -> list[tuple[Path, str]]:
    files = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "--", "*.md"],
        cwd=root,
    )
    changes = []
    if entry_text is not None:
        check_manual_toc(entry_text)
    for name in sorted(set(files.decode().split("\0")) - {""}):
        path = root / name
        if not path.is_file() or path.is_symlink():
            continue
        text = path.read_text(encoding="utf-8")
        try:
            if name == "AGENTS.md":
                if entry_text is None:
                    check_manual_toc(text)
                continue
            updated = source_with_toc(text)
        except ValueError as error:
            raise ValueError(f"{name}: {error}") from error
        if text != updated:
            changes.append((path, updated))
    return changes
