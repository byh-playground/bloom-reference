#!/usr/bin/env python3
"""규칙 Markdown → 위키 HTML 변환기.

상세 규칙과 진입 템플릿에서 AGENTS.md를 생성하고, Markdown 목차와 위키 HTML을 갱신한다. 생성물은 직접 고치지 않는다.

사용법:
    python3 tools/build-rules.py            # Markdown 목차와 등록된 위키 HTML 갱신
    python3 tools/build-rules.py --check    # 누락·변환 차이·링크 오류 검사 (쓰지 않음)

Markdown 표기 규약 (이 4개만 특별 처리, 나머지는 일반 Markdown):
    ## 제목 {#anchor}                      절 앵커. h2는 "N.", h3는 "N.M." 번호가 자동으로 붙는다.
    - [DEV-001][P0] 문장                   규칙 줄. 끝에 (needs-criteria) 표시 가능. 우선순위 없으면 [-].
    > [!NOTE] **제목**  / [!IMPORTANT] / [!TIP]   공지 / 핵심 규칙 카드 / 일반 규칙 카드
    ```flow                                A → B → C 흐름 띠
    **나쁜 예** 또는 **좋은 예** 문단 + 바로 다음 코드 블록 → 빨강/초록 예시 카드

검사(하나라도 실패하면 종료 코드 1, 생성물을 쓰지 않음):
    규칙 ID 중복, 앵커 id 중복, 문서 내 #링크 대상 존재, 문서 간 .md#링크 대상 존재,
    공통 규칙 ID의 진입 템플릿 배치 전수 일치, AGENTS.md 및 위키 생성물 일치
"""
from __future__ import annotations

import html
import os
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit, urlunsplit

try:
    import markdown
    from markdown.extensions.toc import slugify_unicode
except ImportError:  # pragma: no cover
    sys.stderr.write("python-markdown이 필요합니다: pip install -r tools/requirements.txt\n")
    sys.exit(2)

from doc_toc import flatten, heading_tree, planned_changes, strip_generated

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "tools" / "wiki-template.html"
REPO_BLOB = "https://github.com/byh-playground/bloom-reference/blob/main/"

# (Markdown, 생성 HTML, 공통 진입 규칙 소유 문서 여부)
# 공통 규칙은 진입 템플릿에 모두 배치한다. 전용 규칙은 상세 문서에서만 제공한다.
PAGES = [
    ("AGENTS.md", "rules/index.html", False),
    ("rules/ai-development.md", "rules/ai-development.html", True),
    ("rules/gauntlet-loop.md", "rules/gauntlet-loop.html", True),
    ("rules/step-back-loop.md", "rules/step-back-loop.html", True),
    ("rules/development.md", "rules/development.html", True),
    ("rules/project-management.md", "rules/project-management.html", True),
    ("rules/readme-writing.md", "rules/readme-writing.html", False),
    ("rules/pixel-art.md", "rules/pixel-art.html", False),
]

RULE_LINE_RE = re.compile(r"^- \[([A-Z]{2,3}-\d{3})\]\[(P\d|-)\] (.+)$", re.M)
ENTRY_TEMPLATE = ROOT / "tools" / "agents-template.md.in"
RULE_SLOT_RE = re.compile(r"^\{\{RULE ([A-Z]{2,3}-\d{3})\}\}$", re.M)
RULE_HEADING_RE = re.compile(r"^#{2,6} .+?\{#([^}]+)\}\s*$")
ALERT_KIND = {"NOTE": "notice", "IMPORTANT": "rule core", "TIP": "rule"}


class BuildError(Exception):
    pass


def entry_document() -> tuple[str, dict[str, set[str]]]:
    """규칙의 문장·우선순위·상세 링크는 원본에서만 읽고, 배치 순서만 템플릿에서 읽는다."""
    rules: dict[str, tuple[str, str, str | None]] = {}
    common: set[str] = set()
    ids_by_source: dict[str, set[str]] = {}
    for src, _, is_common in PAGES:
        if src == "AGENTS.md":
            continue
        path = ROOT / src
        if not path.is_file():
            raise BuildError(f"등록된 규칙 원본 누락: {src}")
        ids_by_source[src] = set()
        anchor = None
        fence = None
        for line in strip_generated(path.read_text(encoding="utf-8")).splitlines():
            if match := re.match(r"^(`{3,}|~{3,})(.*)$", line):
                marker, tail = match.groups()
                if fence is None:
                    fence = marker
                elif marker[0] == fence[0] and len(marker) >= len(fence) and not tail.strip():
                    fence = None
                continue
            if fence:
                continue
            if re.match(r"^#{1,6} ", line):
                heading = RULE_HEADING_RE.fullmatch(line)
                anchor = heading[1] if heading else None
            if match := RULE_LINE_RE.fullmatch(line):
                rid = match[1]
                if rid in rules:
                    raise BuildError(f"규칙 ID 중복: {rid} ({rules[rid][0]}, {src})")
                if is_common and not anchor:
                    raise BuildError(f"{src}: {rid}의 명시적 절 앵커 없음")
                rules[rid] = (src, line, anchor)
                ids_by_source[src].add(rid)
                if is_common:
                    common.add(rid)

    # README owns the mapping; links use the GitHub heading slugs, not wiki-only IDs.
    coverage = (ROOT / "tools/bloom-lint/README.md").read_text(encoding="utf-8")
    rows = re.findall(r"^\| `[^`]+` \| ([^|]+) \|", coverage, re.M)
    if not rows:
        raise BuildError("공통 린트 정책 표 누락")
    github_anchors = {}
    for src in {source for source, _, _ in rules.values()}:
        body = strip_generated((ROOT / src).read_text(encoding="utf-8"))
        for heading in flatten(heading_tree(body, github=True)):
            if match := re.search(r"\{#([^}]+)\}$", heading["name"]):
                github_anchors[(src, match[1])] = heading["id"]
    for row in rows:
        for link in row.strip().split(", "):
            match = re.fullmatch(r"\[([A-Z]{2,3}-\d{3})\]\(\.\./\.\./([^#)]+)#([^)]+)\)", link)
            if not match:
                raise BuildError(f"공통 린트 정책 링크 오류: {link}")
            rid, src, fragment = match.groups()
            if rid not in rules or rules[rid][0] != src or github_anchors.get((src, rules[rid][2])) != fragment:
                raise BuildError(f"공통 린트 정책 링크 불일치: {rid} → {src}#{fragment}")

    template = ENTRY_TEMPLATE.read_text(encoding="utf-8")
    if RULE_LINE_RE.search(template):
        raise BuildError("진입 템플릿에 규칙 문장을 직접 정의하지 않는다.")
    slots = RULE_SLOT_RE.findall(template)
    if len(slots) != len(set(slots)):
        raise BuildError("진입 템플릿에 규칙 ID 중복 배치")
    missing = sorted(common - set(slots))
    extra = sorted(set(slots) - common)
    if missing or extra:
        raise BuildError(f"진입 규칙 배치 불일치: 누락={missing}, 미등록/전용={extra}")

    def expand(match: re.Match) -> str:
        src, line, anchor = rules[match[1]]

        def rebase_link(link: re.Match) -> str:
            url = urlsplit(link[1])
            if url.scheme or url.netloc or url.path.startswith("/"):
                return link[0]
            target = (Path(src).parent / url.path).as_posix() if url.path else src
            normalized = os.path.normpath(target).replace(os.sep, "/")
            return "](" + urlunsplit(("", "", normalized, url.query, url.fragment)) + ")"

        line = re.sub(r"\]\(([^)\s]+)\)", rebase_link, line)
        return f"{line} [상세]({src}#{anchor})"

    result = RULE_SLOT_RE.sub(expand, template)
    result = result.replace("{{RULE_COUNT}}", str(len(common)))
    result = result.replace("{{OWNER_COUNT}}", str(sum(bool(ids & common) for ids in ids_by_source.values())))
    if "{{RULE" in result or "{{OWNER_COUNT}}" in result:
        raise BuildError("해석되지 않은 진입 템플릿 표시")
    ids_by_source["AGENTS.md"] = common
    return result, ids_by_source


# ---------------------------------------------------------------- 전처리 (Markdown 문자열 단계)

def preprocess(md_text: str) -> str:
    """```flow 블록을 raw HTML 흐름 띠로 바꾼다."""

    def flow(m: re.Match) -> str:
        line = m.group(1).strip()
        parts = re.split(r"\s(→|≠|=)\s", line)
        out = []
        for p in parts:
            if p in ("→", "≠", "="):
                out.append(f"<b>{p}</b>")
            else:
                out.append(f"<span>{html.escape(p)}</span>")
        return '\n<div class="flow">' + "".join(out) + "</div>\n"

    return re.sub(r"```flow\n(.*?)\n```", flow, md_text, flags=re.S)


# ---------------------------------------------------------------- 후처리 (HTML 문자열 단계)

def wrap_tables(body: str) -> str:
    return body.replace("<table>", '<div class="table-wrap"><table>').replace("</table>", "</table></div>")


def convert_alerts(body: str) -> str:
    pat = re.compile(r"<blockquote>\s*<p>\[!(NOTE|IMPORTANT|TIP)\]\s*(?:<strong>(.*?)</strong>)?\s*(.*?)</p>(.*?)</blockquote>", re.S)

    def repl(m: re.Match) -> str:
        kind, title, first, rest = m.group(1), m.group(2), m.group(3), m.group(4)
        cls = ALERT_KIND[kind]
        inner = (first or "").strip()
        rest = rest.strip()
        if rest:
            inner = (inner + "\n" + rest) if inner else rest
        if cls == "notice":
            head = f"<strong>{title}</strong><br>" if title else ""
            return f'<div class="notice">{head}{inner}</div>'
        head = f'<div class="rule-title">{title}</div>' if title else ""
        return f'<div class="{cls}">{head}{inner}</div>'

    return pat.sub(repl, body)


def convert_examples(body: str) -> str:
    pat = re.compile(r"<p><strong>(나쁜 예|좋은 예)([^<]*)</strong></p>\s*(<pre>.*?</pre>)", re.S)

    def repl(m: re.Match) -> str:
        kind = "bad" if m.group(1) == "나쁜 예" else "good"
        title = m.group(1) + m.group(2)
        return f'<div class="example {kind}"><div class="example-title">{title}</div>{m.group(3)}</div>'

    return pat.sub(repl, body)


def convert_meta_lines(body: str) -> str:
    return re.sub(r"<p>(빈도: [^<]*?나중 수정비용: [^<]*?)</p>", r'<p class="meta-line">\1</p>', body)


def convert_rule_lines(body: str, page_rules: dict[str, str]) -> str:
    # 느슨한 목록(<li><p>…</p></li>)으로 렌더된 경우도 같은 규칙 줄로 취급한다.
    pat = re.compile(r"<li>\s*(?:<p>)?\[([A-Z]{2,3}-\d{3})\]\[(P\d|-)\] (.*?)(?:</p>)?\s*</li>", re.S)

    def repl(m: re.Match) -> str:
        rid, pri, text = m.group(1), m.group(2), m.group(3).strip()
        # 진입 문서의 규칙 줄은 끝에 [상세](…) 링크를 달 수 있다. 비교·표시용 문장에서는 뺀다.
        detail = re.search(r'\s*<a href="([^"]+)">상세</a>\s*$', text)
        if detail:
            text = text[: detail.start()].rstrip() + f' <a class="rule-detail" href="{detail.group(1)}">상세</a>'
        plain = re.sub(r"<[^>]+>", "", text).replace(" 상세", "").strip()
        if rid in page_rules:
            raise BuildError(f"규칙 ID 중복: {rid}")
        page_rules[rid] = plain
        needs = ""
        if "(needs-criteria)" in text:
            text = text.replace("(needs-criteria)", "").rstrip()
            needs = '<span class="needs-criteria">판별 기준 필요</span>'
        pri_html = f'<span class="rule-priority">{pri}</span>' if pri != "-" else ""
        return (f'<li class="rule-line" id="{rid}" data-priority="{pri}">'
                f'<span class="rule-id">{rid}</span>{pri_html}{text}{needs}</li>')

    return pat.sub(repl, body)


def sectionize(body: str) -> tuple[str, list[tuple[int, str, str]]]:
    """h2마다 <section>으로 감싸고 h2/h3에 번호를 붙인다. 목차용 (level, id, text) 목록을 돌려준다."""
    head_re = re.compile(r'<h([234])(?: id="([^"]*)")?>(.*?)</h\1>', re.S)
    out: list[str] = []
    toc: list[tuple[int, str, str]] = []
    pos = 0
    n2 = n3 = 0
    open_section = False
    for m in head_re.finditer(body):
        out.append(body[pos:m.start()])
        pos = m.end()
        level, hid, text = int(m.group(1)), m.group(2) or "", m.group(3)
        plain = re.sub(r"<[^>]+>", "", text).strip()
        if level == 2:
            n2 += 1
            n3 = 0
            if open_section:
                out.append("</section>\n")
            sec_id = hid or f"section-{n2}"
            out.append(f'<section class="section" id="{sec_id}" data-search>\n')
            out.append(f'<h2><span class="anchor-no">{n2}.</span>{text}</h2>')
            toc.append((2, sec_id, f"{n2}. {plain}"))
            open_section = True
        elif level == 3:
            n3 += 1
            hid = hid or f"section-{n2}-{n3}"
            out.append(f'<h3 id="{hid}"><span class="anchor-no">{n2}.{n3}.</span>{text}</h3>')
            toc.append((3, hid, f"{n2}.{n3} {plain}"))
        else:
            attr = f' id="{hid}"' if hid else ""
            out.append(f"<h4{attr}>{text}</h4>")
    out.append(body[pos:])
    if open_section:
        out.append("</section>\n")
    return "".join(out), toc


def collect_ids(body: str) -> list[str]:
    return re.findall(r'\sid="([^"]+)"', body)


def rewrite_links(body: str, src: str, out: str, page_map: dict[str, str]) -> tuple[str, list[tuple[str, str]]]:
    """URL을 원본 디렉터리에서 해석한 뒤, 공개 HTML 위치에 맞춰 다시 상대 경로로 쓴다."""
    links: list[tuple[str, str]] = []

    def repl(m: re.Match) -> str:
        url = urlsplit(html.unescape(m.group(1)))
        if url.scheme or url.netloc or not url.path or url.path.startswith("/"):
            return m.group(0)
        target = Path(os.path.normpath(Path(src).parent / unquote(url.path))).as_posix()
        dest = page_map.get(target, target)
        if not (ROOT / dest).resolve().is_relative_to(ROOT):
            raise BuildError(f"{src}: 저장소 밖 상대 링크 {url.path}")
        if not (ROOT / dest).exists() and target not in page_map:
            raise BuildError(f"{src}: 관련 링크 대상 없음 {url.path}")
        links.append((dest, unquote(url.fragment)))
        href = os.path.relpath(ROOT / dest, (ROOT / out).parent).replace(os.sep, "/")
        return f'href="{html.escape(urlunsplit(("", "", href, url.query, url.fragment)), quote=True)}"'

    return re.sub(r'href="([^"]+)"', repl, body), links


# ---------------------------------------------------------------- 페이지 빌드

def build_page(src: str, out: str, page_map: dict[str, str], md_text: str | None = None) -> dict:
    if md_text is None:
        md_text = (ROOT / src).read_text(encoding="utf-8")
    md = markdown.Markdown(
        extensions=["meta", "tables", "fenced_code", "attr_list", "toc", "md_in_html"],
        extension_configs={"toc": {"slugify": slugify_unicode, "toc_depth": "2-3"}},
    )
    body = md.convert(preprocess(strip_generated(md_text)))
    meta = {k: " ".join(v) for k, v in md.Meta.items()}

    page_rules: dict[str, str] = {}
    body = convert_rule_lines(body, page_rules)
    body = convert_alerts(body)
    body = convert_examples(body)
    body = convert_meta_lines(body)
    body = wrap_tables(body)
    body, toc = sectionize(body)

    body, cross = rewrite_links(body, src, out, page_map)

    ids = collect_ids(body)
    dup = sorted({i for i in ids if ids.count(i) > 1})
    if dup:
        raise BuildError(f"{src}: 앵커 id 중복 {dup}")
    local_links = re.findall(r'href="#([^"]+)"', body)
    missing = sorted({l for l in local_links if l not in ids})
    if missing:
        raise BuildError(f"{src}: 문서 내 링크 대상 없음 {missing}")

    return {
        "src": src, "out": out, "meta": meta, "body": body, "toc": toc,
        "ids": set(ids), "rules": page_rules, "cross": cross,
        "title": meta.get("title", Path(src).stem),
    }


def render(page: dict, pages: list[dict], template: str) -> str:
    meta = page["meta"]
    out_dir = (ROOT / page["out"]).parent
    nav = []
    for p in pages:
        href = os.path.relpath(ROOT / p["out"], out_dir).replace(os.sep, "/")
        cur = ' class="current"' if p is page else ""
        nav.append(f'      <li><a{cur} href="{href}">{html.escape(p["title"])}</a></li>')
    toc = []
    for level, hid, text in page["toc"]:
        cls = ' class="sub"' if level == 3 else ""
        toc.append(f'      <li{cls}><a href="#{hid}">{html.escape(text)}</a></li>')
    badges = []
    for b in [x.strip() for x in meta.get("badges", "").split(",") if x.strip()]:
        core = b.endswith("*")
        badges.append(f'<span class="badge{" core" if core else ""}">{html.escape(b.rstrip("*"))}</span>')
    body = page["body"]  # <pre> 안 공백이 바뀌므로 줄 들여쓰기를 추가하지 않는다
    return (template
            .replace("{{SOURCE}}", page["src"])
            .replace("{{SOURCE_URL}}", REPO_BLOB + page["src"])
            .replace("{{TITLE}}", html.escape(page["title"]))
            .replace("{{BRAND_SMALL}}", html.escape(meta.get("brand_small", "")))
            .replace("{{SEARCH_PLACEHOLDER}}", html.escape(meta.get("search_placeholder", "검색")))
            .replace("{{KICKER}}", html.escape(meta.get("kicker", "")))
            .replace("{{SUBTITLE}}", html.escape(meta.get("subtitle", "")))
            .replace("{{BADGES}}", "".join(badges))
            .replace("{{FOOTER}}", html.escape(meta.get("footer", "BLOOM Reference")))
            .replace("{{PAGES}}", "\n".join(nav))
            .replace("{{TOC}}", "\n".join(toc))
            .replace("{{BODY}}", body))


def cross_checks(pages: list[dict]) -> None:
    by_src = {p["src"]: p for p in pages}
    seen: dict[str, str] = {}
    for p in pages:
        if p["src"] == "AGENTS.md":
            continue
        for rid in p["rules"]:
            if rid in seen:
                raise BuildError(f"규칙 ID 중복: {rid} ({seen[rid]}, {p['src']})")
            seen[rid] = p["src"]
    entry = by_src.get("AGENTS.md")
    if entry:
        detail = {rid: (p["src"], text) for p in pages if p is not entry for rid, text in p["rules"].items()}
        for rid, text in entry["rules"].items():
            if rid in detail and detail[rid][1] != text:
                raise BuildError(f"규칙 줄 불일치 {rid}: AGENTS.md와 {detail[rid][0]}의 문장이 다름")
    anchors = {p["out"]: p["ids"] for p in pages}
    for p in pages:
        for target, frag in p["cross"]:
            if not frag or not target.endswith(".html"):
                continue
            if target not in anchors:
                anchors[target] = set(collect_ids((ROOT / target).read_text(encoding="utf-8")))
            if frag not in anchors[target]:
                raise BuildError(f"{p['src']}: {target}#{frag} 앵커 없음")


def main(argv: list[str]) -> int:
    check_only = "--check" in argv
    template = TEMPLATE.read_text(encoding="utf-8")
    page_map = {src: out for src, out, _ in PAGES}
    try:
        entry, expected = entry_document()
        source_changes = planned_changes(ROOT, entry_text=entry)
        entry_path = ROOT / "AGENTS.md"
        if not entry_path.is_file() or entry_path.read_text(encoding="utf-8") != entry:
            source_changes.append((entry_path, entry))
        pages = [build_page(src, out, page_map, entry if src == "AGENTS.md" else None)
                 for src, out in page_map.items()]
        for page in pages:
            if set(page["rules"]) != expected[page["src"]]:
                raise BuildError(f'{page["src"]}: 원본과 렌더된 규칙 ID 불일치')
        cross_checks(pages)
        results = [(p, render(p, pages, template)) for p in pages]
    except (BuildError, ValueError, OSError) as e:
        print(f"실패: {e}", file=sys.stderr)
        return 1
    changed = len(source_changes)
    for path, updated in source_changes:
        if check_only:
            print(f"Markdown 생성물 누락/차이  {path.relative_to(ROOT)}")
        else:
            path.write_text(updated, encoding="utf-8")
            print(f"Markdown 갱신  {path.relative_to(ROOT)}")
    for p, html_text in results:
        dest = ROOT / p["out"]
        old = dest.read_text(encoding="utf-8") if dest.exists() else None
        if old == html_text:
            print(f"동일  {p['out']}")
            continue
        changed += 1
        if check_only:
            print(f"차이  {p['out']}")
        else:
            dest.write_text(html_text, encoding="utf-8")
            print(f"생성  {p['out']}  ({len(p['rules'])} 규칙 줄, {len(p['toc'])} 절)")
    if check_only and changed:
        print(f"진입 문서·목차·위키가 원본과 다릅니다({changed}개). python3 tools/build-rules.py 를 실행해 갱신하세요.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
