"""Offline link checks for repository documentation; no network or browser required."""
from __future__ import annotations

import os
import re
import subprocess
from datetime import date, timedelta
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
# 사례 링크 등록 검사는 HTML 가이드 6종만이 아니라 알고리즘 레퍼런스의
# case·공유 출처 링크와 규칙 Markdown(rules/*.md)의 사례 링크에도 건다.
# 저장소 루트 링크는 main 명시가 없어 사례 링크로 쓰지 않는다(tree/main 사용).
CASE_ALGORITHMS = Path("algorithms/index.html")
GITHUB_LINK_RE = re.compile(
    r"https://github\.com/byh-playground/([^/\s\"')]+)/(blob|tree|pull)/([^\s\"')#]+)"
)
CASE_URL_RE = re.compile(r"https://github\.com/byh-playground/[^\s\"')\]]+")
RULE_ID_RE = re.compile(r"\b(?:AI|DEV|PM)-\d{3}\b")
RULE_DEF_RE = re.compile(r"^- \[([A-Z]{2,3}-\d{3})\]\[", re.M)
DATE_RE = re.compile(r"\d{4}-\d{2}-\d{2}")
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

    # 규칙 ID 실존 검사: 색인이 든 ID는 규칙 원본에 정의돼 있어야 한다.
    defined_rule_ids: set[str] = set()
    for path in documents:
        if path.suffix == ".md" and path.parts[0] == "rules":
            defined_rule_ids.update(RULE_DEF_RE.findall(text_of(path)))

    index_urls: set[str] = set()
    index_rows: list[str] = []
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
        index_rows.append(url)
        row_rule_ids = RULE_ID_RE.findall(rule_ids)
        if not row_rule_ids:
            failures.append(f"{CASE_INDEX}: 규칙 ID 없는 색인 행: {line[:80]}")
        for rule_id in row_rule_ids:
            if rule_id not in defined_rule_ids:
                failures.append(f"{CASE_INDEX}: 실존하지 않는 규칙 ID {rule_id}: {url}")
        # 확인일 날짜 유효성: 달력에 있는 날짜여야 하고 미래일 수 없다.
        # CI(UTC)와 확인자(KST)의 날짜 경계 차이는 하루까지 허용한다.
        for found in DATE_RE.findall(status):
            try:
                parsed = date.fromisoformat(found)
            except ValueError:
                failures.append(f"{CASE_INDEX}: 유효하지 않은 확인일 {found}: {url}")
                continue
            if parsed > date.today() + timedelta(days=1):
                failures.append(f"{CASE_INDEX}: 미래 확인일 {found}: {url}")
        match = GITHUB_LINK_RE.match(url)
        is_main = bool(match and match.group(3).split("/")[0] == "main")
        is_permalink = bool(
            match
            and match.group(2) in ("blob", "tree")
            and re.fullmatch(r"[0-9a-f]{40}", match.group(3).split("/")[0])
        )
        is_pr = bool(match and match.group(2) == "pull")
        if kind == "대표":
            if not is_main:
                failures.append(
                    f"{CASE_INDEX}: 대표 사례는 blob/main·tree/main 링크여야 한다: {url}"
                )
            if not DATE_RE.search(status):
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

    def case_urls(text: str) -> set[str]:
        urls: set[str] = set()
        for url in CASE_URL_RE.findall(text):
            match = GITHUB_LINK_RE.match(url)
            if not match or match.group(1) in CASE_EXCLUDED_REPOS:
                continue
            # 자기 저장소의 main 문서는 사례가 아니라 문서 탐색 링크다.
            if match.group(1) == "bloom-reference" and match.group(3).split("/")[0] == "main":
                continue
            urls.add(url)
        return urls

    # 사례 링크는 색인에 등록돼 있어야 한다. 원문에서 추출하므로
    # 알고리즘의 JS case·공유 출처 문자열 링크도 같은 검사를 받는다.
    case_sources = set(CASE_GUIDES) | {CASE_ALGORITHMS}
    case_sources.update(
        path
        for path in documents
        if path.suffix == ".md" and path.parent == Path("rules")
    )
    for source in sorted(case_sources):
        if source not in documents:
            failures.append(f"사례 문서 누락: {source}")
            continue
        for url in sorted(case_urls(text_of(source))):
            if url not in index_urls:
                failures.append(f"{source}: 색인에 없는 사례 링크 {url}")

    # 낡은 행 검출: 색인 링크가 본문(rules·algorithms·docs, 색인 제외)에서
    # 사라졌으면 행도 같은 변경에서 지우거나 갱신해야 한다.
    corpus = "\n".join(
        text_of(path)
        for path in sorted(documents)
        if path != CASE_INDEX and path.parts[0] in ("rules", "algorithms", "docs")
    )
    for url in index_rows:
        if url not in corpus:
            failures.append(f"{CASE_INDEX}: 본문에 없는 낡은 색인 행 {url}")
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
