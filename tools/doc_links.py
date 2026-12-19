"""Offline link checks for repository documentation; no network or browser required."""
from __future__ import annotations

import os
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

import markdown

from doc_toc import flatten, heading_tree

REPO = "https://github.com/byh-playground/bloom-reference/"
PREVIEW = "https://htmlpreview.github.io/?"


class Document(HTMLParser):
    def __init__(self, source: str, *, is_markdown: bool):
        super().__init__()
        self.anchors: set[str] = set()
        self.links: list[str] = []
        if is_markdown:
            rendered = markdown.markdown(
                source, extensions=["meta", "tables", "fenced_code", "md_in_html"]
            )
            self.feed(rendered)
            self.anchors.update(h["id"] for h in flatten(heading_tree(source, github=True)))
        else:
            self.feed(source)

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        for key in ("id", "name") if tag == "a" else ("id",):
            if value := attributes.get(key):
                self.anchors.add(value)
        for key in ("href", "src", "poster"):
            if value := attributes.get(key):
                self.links.append(value)


def local_target(source: Path, value: str) -> tuple[Path, str] | None:
    if value.startswith(PREVIEW + REPO):
        value = value[len(PREVIEW):]
    if value.startswith(REPO):
        match = re.match(r"(?:blob|tree)/main/(.+)", value[len(REPO):])
        if not match:
            return None  # commits/history are intentionally not checked against main
        value = "/" + match[1]
    url = urlsplit(value)
    if url.scheme or url.netloc or not (url.path or url.fragment):
        return None
    path = unquote(url.path)
    if not path:
        target = source
    elif path.startswith("/"):
        target = Path(path.lstrip("/"))
    else:
        target = source.parent / path
    return Path(os.path.normpath(target)), unquote(url.fragment)


def check_links(root: Path, planned: dict[Path, str]) -> tuple[int, int]:
    files = subprocess.check_output(
        ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
        cwd=root,
    ).decode().split("\0")
    # The shared wiki template has placeholders rather than live navigation.
    # planned는 생성 후 상태다. 아직 디스크에 없는 생성물도 링크 대상으로 인정한다.
    paths = ({Path(p) for p in files if p} | set(planned)) - {Path("tools/wiki-template.html")}
    directories = {parent for path in paths for parent in path.parents}
    documents = {}
    for path in sorted(paths):
        if path.suffix not in (".md", ".html"):
            continue
        source = planned[path] if path in planned else (root / path).read_text(encoding="utf-8")
        doc = Document(source, is_markdown=path.suffix == ".md")
        if path == Path("algorithms/index.html"):
            # buildGroups creates each details element with its catalog entry's id.
            # Check against that data, not a duplicated list or blanket Axxx exception.
            doc.anchors.update(re.findall(r"\bid:\s*'(A\d{3})'", source))
        documents[path] = doc

    failures = []
    checked = 0
    for source, doc in documents.items():
        for value in doc.links:
            resolved = local_target(source, value)
            if resolved is None:
                continue
            target, fragment = resolved
            checked += 1
            if target.is_absolute() or ".." in target.parts or not (
                target in paths or target in directories
            ) or not ((root / target).exists() or target in planned or target in directories):
                failures.append(f"{source}: {value} (대상 파일 없음)")
            elif fragment and target in documents and fragment not in documents[target].anchors:
                failures.append(f"{source}: {value} (앵커 없음)")
    if failures:
        raise ValueError("문서 링크 오류:\n" + "\n".join(failures))
    return len(documents), checked
