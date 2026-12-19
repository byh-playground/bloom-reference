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

# 소비 게임 사례 표준(PM-012): 대표 사례는 main 링크, 근거 사례는 40자 permalink·PR.
# 네트워크 실존 검사는 머지 전 검사에 넣지 않는다(PM-014). 여기서는 형식만 본다.
CASE_INDEX = Path("docs/consumer-cases.md")
CASE_GUIDES = {
    Path("rules/visual-ux.html"),
    Path("rules/game-design.html"),
    Path("rules/graphics-production.html"),
    Path("rules/impact-feel.html"),
    Path("rules/stats.html"),
    Path("rules/scheduled-bug-qa.html"),
}
# html-share는 게임 사례가 아니라 공유 도구 문서라 색인 대상에서 뺀다.
CASE_EXCLUDED_REPOS = {"html-share"}
GITHUB_LINK_RE = re.compile(
    r"https://github\.com/byh-playground/([^/\s\"')]+)/(blob|tree|pull)/([^\s\"')#]+)"
)
SHORT_HASH_RE = re.compile(
    r"https://github\.com/byh-playground/[^/\s\"')]+/(?:blob|tree)/([0-9a-f]{7,39})(?:/|\s|\"|'|\)|#|$)"
)


def check_consumer_cases(
    root: Path, planned: dict[Path, str], documents: dict[Path, "Document"]
) -> None:
    failures: list[str] = []

    def text_of(path: Path) -> str:
        return planned[path] if path in planned else (root / path).read_text(encoding="utf-8")

    # 단축 해시 링크 금지: 모든 문서에서 7~39자 해시 ref를 막는다.
    for path in sorted(documents):
        for match in SHORT_HASH_RE.finditer(text_of(path)):
            failures.append(
                f"{path}: 단축 해시 링크 금지 ({match.group(1)}), 40자 전체 해시를 쓴다"
            )

    if CASE_INDEX not in documents:
        raise ValueError(f"소비 게임 사례 색인 누락: {CASE_INDEX}")
    index_urls: set[str] = set()
    for line in text_of(CASE_INDEX).splitlines():
        if not line.startswith("|") or "---" in line or "가이드·절" in line:
            continue
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if len(cells) != 6:
            failures.append(f"{CASE_INDEX}: 색인 행 열 수 오류: {line[:80]}")
            continue
        _, rule_ids, _, kind, link_cell, status = cells
        urls = re.findall(r"\((https://github\.com/[^)]+)\)", link_cell)
        if len(urls) != 1:
            failures.append(f"{CASE_INDEX}: 색인 행 링크 오류: {line[:80]}")
            continue
        url = urls[0]
        index_urls.add(url)
        if not re.search(r"\b(?:AI|DEV|PM)-\d{3}\b", rule_ids):
            failures.append(f"{CASE_INDEX}: 규칙 ID 없는 색인 행: {line[:80]}")
        match = GITHUB_LINK_RE.match(url)
        is_main = bool(match and match.group(3).split("/")[0] == "main")
        is_repo_root = bool(
            re.fullmatch(r"https://github\.com/byh-playground/[^/]+", url)
        )
        is_permalink = bool(
            match
            and match.group(2) in ("blob", "tree")
            and re.fullmatch(r"[0-9a-f]{40}", match.group(3).split("/")[0])
        )
        is_pr = bool(match and match.group(2) == "pull")
        if kind == "대표":
            if not (is_main or is_repo_root):
                failures.append(f"{CASE_INDEX}: 대표 사례는 main 링크여야 한다: {url}")
            if not re.search(r"\d{4}-\d{2}-\d{2}", status):
                failures.append(f"{CASE_INDEX}: 대표 사례 확인일 누락: {url}")
        elif kind == "근거":
            if not (is_permalink or is_pr):
                failures.append(
                    f"{CASE_INDEX}: 근거 사례는 40자 permalink 또는 PR이어야 한다: {url}"
                )
            if "역사" not in status:
                failures.append(f"{CASE_INDEX}: 근거 사례 역사 표시 누락: {url}")
        else:
            failures.append(f"{CASE_INDEX}: 알 수 없는 사례 구분 {kind}: {url}")

    # HTML 전용 가이드의 게임·GameKit 링크는 색인에 등록돼 있어야 한다.
    for guide in sorted(CASE_GUIDES):
        if guide not in documents:
            failures.append(f"사례 가이드 누락: {guide}")
            continue
        for url in documents[guide].links:
            match = GITHUB_LINK_RE.match(url)
            if not match or match.group(1) in CASE_EXCLUDED_REPOS:
                continue
            # 자기 저장소의 main 문서는 사례가 아니라 문서 탐색 링크다.
            if match.group(1) == "bloom-reference" and match.group(3).split("/")[0] == "main":
                continue
            if url not in index_urls:
                failures.append(f"{guide}: 색인에 없는 사례 링크 {url}")
    if failures:
        raise ValueError("소비 게임 사례 검사 오류:\n" + "\n".join(failures))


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
    check_consumer_cases(root, planned, documents)
    return len(documents), checked
