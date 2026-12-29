#!/usr/bin/env python3
"""규칙 Markdown → 위키 HTML 변환기.

상세 규칙, 진입 템플릿, 팩 정의에서 AGENTS.md(코어+라우터), rules/packs/*.md,
rules/all.md를 생성하고 Markdown 목차와 위키 HTML을 갱신한다. 생성물은 직접 고치지 않는다.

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
    공통 규칙의 코어/팩 exact-once 배치, 프리셋 팩 참조와 도달 가능성,
    골드 케이스 필수 규칙 포함, AGENTS.md 크기 예산, 생성물(진입·팩·전체·위키) 일치,
    소비 게임 사례 색인 등록·낡은 행·규칙 ID·확인일, 파티클 생성물 드리프트
    (node가 있을 때 임시 디렉터리에서 재생성해 커밋본과 비교)
"""
from __future__ import annotations

import html
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlsplit, urlunsplit

try:
    import markdown
    from markdown.extensions.toc import slugify_unicode
except ImportError:  # pragma: no cover
    sys.stderr.write("python-markdown이 필요합니다: pip install -r tools/requirements.txt\n")
    sys.exit(2)

from doc_toc import planned_changes, source_with_toc, stable_anchors, strip_generated
from doc_links import check_links

ROOT = Path(__file__).resolve().parent.parent
TEMPLATE = ROOT / "tools" / "wiki-template.html"
REPO_BLOB = "https://github.com/byh-playground/bloom-reference/blob/main/"

# (Markdown, 생성 HTML, 공통 진입 규칙 소유 문서 여부)
# 공통 규칙은 코어 또는 팩 하나에 배치한다. 전용 규칙은 상세 문서에서만 제공한다.
PAGES = [
    ("AGENTS.md", "rules/index.html", False),
    ("rules/all.md", "rules/all.html", False),
    ("rules/ai-development.md", "rules/ai-development.html", True),
    ("rules/gauntlet-loop.md", "rules/gauntlet-loop.html", True),
    ("rules/step-back-loop.md", "rules/step-back-loop.html", True),
    ("rules/development.md", "rules/development.html", True),
    ("rules/project-management.md", "rules/project-management.html", True),
    ("rules/quality.md", "rules/quality.html", True),
    ("rules/readme-writing.md", "rules/readme-writing.html", False),
    ("rules/pixel-art.md", "rules/pixel-art.html", False),
    ("rules/game-feel.md", "rules/game-feel.html", False),
]

RULE_LINE_RE = re.compile(r"^- \[([A-Z]{2,3}-\d{3})\]\[(P\d|-)\] (.+)$", re.M)
ENTRY_TEMPLATE = ROOT / "tools" / "agents-template.md.in"
PACK_TEMPLATE = ROOT / "tools" / "rule-packs.md.in"
# 코어가 비대해져 점진 로딩이 무력화되는 것을 막는 진입 문서 상한.
AGENTS_MAX_BYTES = 17500
# 프리셋 합집합이 기존 전체 읽기(56,201바이트)에 근접하지 않게 막는다.
PRESET_MAX_BYTES = 48000
# 배치와 검사 목록을 함께 잘못 편집해도 필수 작업 순서는 빠질 수 없다.
RESEARCH_AND_VERIFICATION = frozenset({"AI-001", "AI-003", "AI-004", "AI-013", "AI-015"})
DEVELOPMENT_CORE = frozenset({"DEV-001", "DEV-002", "DEV-003", "DEV-004", "DEV-006", "DEV-007", "DEV-009"})
CODE_PRESETS = frozenset({"design", "gameplay", "render-ui", "multiplayer", "performance", "bugfix", "refactor", "tooling-ci"})
AGGREGATE_PAGES = {"AGENTS.md", "rules/all.md"}
GENERATED_MD: set[str] = set()  # entry_document가 채운다. 아직 디스크에 없는 생성물 링크 허용용
RULE_SLOT_RE = re.compile(r"^\{\{RULE ([A-Z]{2,3}-\d{3})\}\}$", re.M)
RULE_HEADING_RE = re.compile(r"^#{2,6} .+?\{#([^}]+)\}\s*$")
ALERT_KIND = {"NOTE": "notice", "IMPORTANT": "rule core", "TIP": "rule"}


class BuildError(Exception):
    pass


def entry_document() -> tuple[str, dict[str, set[str]], dict[Path, str], dict[str, int]]:
    """규칙의 문장·우선순위·상세 링크는 원본에서만 읽고, 배치 순서만 템플릿에서 읽는다."""
    rules: dict[str, tuple[str, str, str | None]] = {}
    common: set[str] = set()
    ids_by_source: dict[str, set[str]] = {}
    for src, _, is_common in PAGES:
        if src in AGGREGATE_PAGES:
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

    # README owns the mapping; stable policy anchors work in GitHub and the wiki.
    coverage = (ROOT / "tools/bloom-lint/README.md").read_text(encoding="utf-8")
    rows = re.findall(r"^\| `[^`]+` \| ([^|]+) \|", coverage, re.M)
    if not rows:
        raise BuildError("공통 린트 정책 표 누락")
    for row in rows:
        for link in row.strip().split(", "):
            match = re.fullmatch(r"\[([A-Z]{2,3}-\d{3})\]\(\.\./\.\./([^#)]+)#([^)]+)\)", link)
            if not match:
                raise BuildError(f"공통 린트 정책 링크 오류: {link}")
            rid, src, fragment = match.groups()
            if rid not in rules or (rules[rid][0], rules[rid][2]) != (src, fragment):
                raise BuildError(f"공통 린트 정책 링크 불일치: {rid} → {src}#{fragment}")

    template = ENTRY_TEMPLATE.read_text(encoding="utf-8")
    pack_template = PACK_TEMPLATE.read_text(encoding="utf-8")
    if RULE_LINE_RE.search(template) or RULE_LINE_RE.search(pack_template):
        raise BuildError("템플릿에 규칙 문장을 직접 정의하지 않는다.")
    if RULE_SLOT_RE.search(template):
        raise BuildError("진입 템플릿에는 규칙 슬롯을 직접 두지 않는다. 코어 배치는 팩 정의가 소유한다.")

    # 팩·프리셋·골드 케이스 정의 파싱 (tools/rule-packs.md.in)
    packs: dict[str, dict] = {}
    presets: dict[str, dict] = {}
    golds: list[tuple[str, str, list[str], bool]] = []
    triggers: list[tuple[str, list[str]]] = []
    current_pack = None
    in_comment = False
    for line in pack_template.splitlines():
        if in_comment:
            in_comment = "-->" not in line
            continue
        if line.startswith("<!--"):
            in_comment = "-->" not in line
            continue
        if not line.strip():
            continue
        if match := re.fullmatch(r"## pack: ([a-z0-9-]+) \| ([^|]+) \| (.+)", line):
            pid, name, desc = match[1], match[2].strip(), match[3].strip()
            if pid in packs:
                raise BuildError(f"팩 ID 중복: {pid}")
            packs[pid] = {"name": name, "desc": desc, "rules": []}
            current_pack = pid
        elif match := re.fullmatch(r"## preset: ([a-z0-9-]+) \| ([^|]+) \| ([^|]+) \| (.+)", line):
            pid, name = match[1], match[2].strip()
            pack_ids = [p.strip() for p in match[3].split(",") if p.strip()]
            if pid in presets:
                raise BuildError(f"프리셋 ID 중복: {pid}")
            if not pack_ids or len(pack_ids) != len(set(pack_ids)):
                raise BuildError(f"프리셋 {pid}: 팩 목록이 비었거나 중복")
            presets[pid] = {"name": name, "packs": pack_ids, "when": match[4].strip()}
            current_pack = None
        elif match := re.fullmatch(r"## gold: ([a-z0-9-]+) \| ([^|]+) \| ([^|]+?)( \| code)?", line):
            golds.append((match[1], match[2].strip(),
                          [r.strip() for r in match[3].split(",") if r.strip()], bool(match[4])))
            current_pack = None
        elif match := re.fullmatch(r"## trigger: ([^|]+) \| (.+)", line):
            triggers.append((match[1].strip(),
                             [p.strip() for p in match[2].split(",") if p.strip()]))
            current_pack = None
        elif match := RULE_SLOT_RE.fullmatch(line):
            if current_pack is None:
                raise BuildError(f"팩 밖 규칙 슬롯: {match[1]}")
            packs[current_pack]["rules"].append(match[1])
        else:
            raise BuildError(f"팩 정의 형식 오류: {line}")
    if "core" not in packs:
        raise BuildError("core 팩 누락")
    if set(packs.get("development-core", {}).get("rules", [])) != DEVELOPMENT_CORE:
        raise BuildError("개발 코어 필수 규칙 불일치")
    for pid in CODE_PRESETS:
        if "development-core" not in presets.get(pid, {}).get("packs", []):
            raise BuildError(f"{pid}: 개발 코어 누락")
    if not any("development-core" in ids and surface == "코드 작성·수정 (모든 유형)"
               for surface, ids in triggers):
        raise BuildError("모든 코드 변경 표면 트리거 누락")
    if not presets or not golds or not triggers:
        raise BuildError("프리셋, 골드 케이스 또는 표면 트리거 누락")

    placed = [rid for pack in packs.values() for rid in pack["rules"]]
    if len(placed) != len(set(placed)):
        dup = sorted({r for r in placed if placed.count(r) > 1})
        raise BuildError(f"규칙 중복 배치(exact-once 위반): {dup}")
    missing = sorted(common - set(placed))
    extra = sorted(set(placed) - common)
    if missing or extra:
        raise BuildError(f"규칙 배치 불일치: 누락={missing}, 미등록/전용={extra}")
    for pid, pack in packs.items():
        if not pack["rules"]:
            raise BuildError(f"빈 팩: {pid}")

    reachable: set[str] = set()
    for pid, preset in presets.items():
        unknown = sorted(set(preset["packs"]) - set(packs))
        if unknown:
            raise BuildError(f"프리셋 {pid}: 알 수 없는 팩 {unknown}")
        if "core" in preset["packs"]:
            raise BuildError(f"프리셋 {pid}: 코어는 항상 포함되므로 적지 않는다")
        reachable.update(preset["packs"])
    unreachable = sorted(set(packs) - {"core"} - reachable)
    if unreachable:
        raise BuildError(f"라우터에서 도달할 수 없는 팩: {unreachable}")

    trigger_packs: set[str] = set()
    for surface, pack_ids in triggers:
        unknown = sorted(set(pack_ids) - set(packs))
        if unknown or not pack_ids:
            raise BuildError(f"표면 트리거 {surface}: 알 수 없는 팩 {unknown}")
        trigger_packs.update(pack_ids)
    untriggered = sorted(set(packs) - {"core", "loops"} - trigger_packs)
    if untriggered:
        raise BuildError(f"표면 트리거에 없는 팩: {untriggered}")

    core_rules = set(packs["core"]["rules"])
    if missing_core := RESEARCH_AND_VERIFICATION - core_rules:
        raise BuildError(f"공통 코어 필수 규칙 누락: {sorted(missing_core)}")
    gold_presets = {preset_id for preset_id, _, _, _ in golds}
    if not {"docs", "release"} <= {pid for pid, _, _, code in golds if code}:
        raise BuildError("문서/배포 중 코드 변경 골드 케이스 누락")
    if gold_presets != set(presets):
        raise BuildError(
            f"골드 케이스 없는 프리셋: {sorted(set(presets) - gold_presets)}")
    for preset_id, case, required, code in golds:
        if preset_id not in presets:
            raise BuildError(f"골드 케이스 {case}: 알 수 없는 프리셋 {preset_id}")
        if not required:
            raise BuildError(f"골드 케이스 {case}: 필수 규칙이 비어 있다")
        if missing_steps := RESEARCH_AND_VERIFICATION - set(required):
            raise BuildError(f"골드 케이스 {case}({preset_id}): 조사·검증 필수 규칙 누락 {sorted(missing_steps)}")
        loaded_packs = set(presets[preset_id]["packs"])
        if code:
            loaded_packs.add("development-core")
            if not DEVELOPMENT_CORE <= set(required):
                raise BuildError(f"골드 케이스 {case}: 개발 코어 필수 규칙 누락")
        represented = {pid for pid in loaded_packs
                       if set(packs[pid]["rules"]) & set(required)}
        if represented != loaded_packs:
            raise BuildError(
                f"골드 케이스 {case}({preset_id}): 대표 규칙 없는 팩 "
                f"{sorted(loaded_packs - represented)}")
        unknown = sorted(set(required) - common)
        if unknown:
            raise BuildError(f"골드 케이스 {case}: 알 수 없는 규칙 {unknown}")
        loaded = core_rules | {rid for pid in loaded_packs
                                for rid in packs[pid]["rules"]}
        missed = sorted(set(required) - loaded)
        if missed:
            raise BuildError(f"골드 케이스 {case}({preset_id}): 필수 규칙 누락 {missed}")

    def expand(rid: str, dest_dir: str) -> str:
        src, line, anchor = rules[rid]

        def rebase(target: str) -> str:
            return os.path.relpath(target, dest_dir or ".").replace(os.sep, "/")

        def rebase_link(link: re.Match) -> str:
            url = urlsplit(link[1])
            if url.scheme or url.netloc or url.path.startswith("/"):
                return link[0]
            target = (Path(src).parent / url.path).as_posix() if url.path else src
            normalized = os.path.normpath(target).replace(os.sep, "/")
            return "](" + urlunsplit(("", "", rebase(normalized), url.query, url.fragment)) + ")"

        line = re.sub(r"\]\(([^)\s]+)\)", rebase_link, line)
        return f"{line} [상세]({rebase(src)}#{anchor})"

    def rule_block(pack_id: str, dest_dir: str) -> str:
        return "\n".join(expand(rid, dest_dir) for rid in packs[pack_id]["rules"])

    router_rows = ["| 작업 유형 | 추가로 읽을 팩 | 적용 조건 |", "| --- | --- | --- |"]
    for preset in presets.values():
        links = " · ".join(f"[{pid}](rules/packs/{pid}.md)" for pid in preset["packs"])
        router_rows.append(f"| {preset['name']} | {links} | {preset['when']} |")

    trigger_rows = ["| 표면 | 추가 팩 |", "| --- | --- |"]
    for surface, pack_ids in triggers:
        links = " · ".join(f"[{pid}](rules/packs/{pid}.md)" for pid in pack_ids)
        trigger_rows.append(f"| {surface} | {links} |")
    result = template.replace("{{CORE_RULES}}", rule_block("core", ""))
    result = result.replace("{{ROUTER_TABLE}}", "\n".join(router_rows))
    result = result.replace("{{TRIGGER_TABLE}}", "\n".join(trigger_rows))
    result = result.replace("{{RULE_COUNT}}", str(len(common)))
    result = result.replace("{{CORE_COUNT}}", str(len(core_rules)))
    result = result.replace("{{PACK_COUNT}}", str(len(packs) - 1))
    if "{{" in result:
        raise BuildError("해석되지 않은 진입 템플릿 표시")
    entry = stable_anchors(result)
    if len(entry.encode("utf-8")) > AGENTS_MAX_BYTES:
        raise BuildError(
            f"AGENTS.md 크기 예산 초과: {len(entry.encode('utf-8'))} > {AGENTS_MAX_BYTES}바이트")

    # Validate the emitted routing table independently of the preset metadata.
    rows = {}
    for line in entry.splitlines():
        if line.startswith("| "):
            cells = line.split("|")
            rows[cells[1].strip()] = set(re.findall(r"\(rules/packs/([a-z-]+)\.md\)", cells[2]))
    for preset in presets.values():
        if rows.get(preset["name"]) != set(preset["packs"]):
            raise BuildError(f"배포 라우터 불일치: {preset['name']}")
    for surface, expected_pack in (("전투", "sim-combat"), ("캡처", "sim-combat"),
                                   ("코드 작성·수정 (모든 유형)", "development-core")):
        if not any((surface == label or surface in label.split("·")) and expected_pack in linked
                   for label, linked in rows.items()):
            raise BuildError(f"배포 표면 연결 누락: {surface}")

    generated: dict[Path, str] = {Path("AGENTS.md"): entry}
    for pid, pack in packs.items():
        if pid == "core":
            continue
        # 팩은 위키 페이지가 아니므로 frontmatter 없이 간결하게 둔다.
        # 생성물 직접 수정 차단은 --check의 생성물 차이 검사가 담당한다.
        text = (
            f"# 규칙 팩 · {pack['name']} (`{pid}`)\n\n"
            f"{pack['desc']}\n\n"
            "> 생성물 · 코어: [AGENTS.md](../../AGENTS.md)\n\n"
            f"{rule_block(pid, 'rules/packs')}\n"
        )
        generated[Path(f"rules/packs/{pid}.md")] = source_with_toc(text)

    all_sections = []
    for pid, pack in packs.items():
        all_sections.append(
            f"## {pack['name']} (`{pid}`) {{#pack-{pid}}}\n\n{pack['desc']}\n\n"
            f"{rule_block(pid, 'rules')}")
    all_text = (
        "---\ntitle: BLOOM 전체 규칙 목록\nkicker: All Rules\n"
        f"subtitle: 공통 규칙 {len(common)}개 전체. 분류가 애매할 때의 폴백이자 검색용 목록.\n"
        "brand_small: 전체 목록\n"
        f"badges: 전체 {len(common)}개*, 코어 {len(core_rules)}개, 팩 {len(packs) - 1}개\n"
        "search_placeholder: 규칙 검색 (예: SSOT, DEV-001)\n"
        "footer: BLOOM Reference · 전체 규칙 목록. 규칙 원본은 상세 문서, 배치는 tools/rule-packs.md.in.\n"
        "---\n\n"
        "> [!NOTE] **전체 규칙 목록**\n"
        "> 평소에는 [AGENTS.md](../AGENTS.md) 공통 코어와 해당 팩을 읽고, 모든 코드 변경 전 개발 코어를 읽는다. "
        "분류 불가·전체 검색용 폴백. 생성물.\n\n"
        + "\n\n".join(all_sections) + "\n"
    )
    generated[Path("rules/all.md")] = source_with_toc(stable_anchors(all_text))

    stale = sorted(
        str(p.relative_to(ROOT)) for p in (ROOT / "rules" / "packs").rglob("*")
        if p.is_file() and p.relative_to(ROOT) not in generated
    ) if (ROOT / "rules" / "packs").is_dir() else []
    if stale:
        raise BuildError(f"정의에 없는 팩 생성물 잔존: {stale}")

    GENERATED_MD.clear()
    GENERATED_MD.update(path.as_posix() for path in generated)
    sizes = {path.as_posix(): len(text.encode("utf-8")) for path, text in generated.items()}
    for pid, preset in presets.items():
        sizes[f"preset:{pid}"] = sizes["AGENTS.md"] + sum(
            sizes[f"rules/packs/{p}.md"] for p in preset["packs"])
        code_packs = set(preset["packs"]) | {"development-core"}
        sizes[f"code:{pid}"] = sizes["AGENTS.md"] + sum(
            sizes[f"rules/packs/{p}.md"] for p in code_packs)
        if sizes[f"code:{pid}"] > PRESET_MAX_BYTES:
            raise BuildError(f"코드 변경 {pid} 크기 예산 초과: {sizes[f'code:{pid}']} > {PRESET_MAX_BYTES}바이트")
        if sizes[f"preset:{pid}"] > PRESET_MAX_BYTES:
            raise BuildError(
                f"프리셋 {pid} 크기 예산 초과: {sizes[f'preset:{pid}']} > {PRESET_MAX_BYTES}바이트")
    ids_by_source["AGENTS.md"] = core_rules
    ids_by_source["rules/all.md"] = common
    return entry, ids_by_source, generated, sizes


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
        fragment = url.fragment
        if pack_match := re.fullmatch(r"rules/packs/([a-z0-9-]+)\.md", target):
            # 팩 위키 페이지는 따로 만들지 않는다. 전체 목록의 해당 절로 보낸다.
            dest, fragment = "rules/all.html", fragment or f"pack-{pack_match[1]}"
        if not (ROOT / dest).resolve().is_relative_to(ROOT):
            raise BuildError(f"{src}: 저장소 밖 상대 링크 {url.path}")
        if not (ROOT / dest).exists() and target not in page_map and dest not in GENERATED_MD:
            raise BuildError(f"{src}: 관련 링크 대상 없음 {url.path}")
        links.append((dest, unquote(fragment)))
        href = os.path.relpath(ROOT / dest, (ROOT / out).parent).replace(os.sep, "/")
        return f'href="{html.escape(urlunsplit(("", "", href, url.query, fragment)), quote=True)}"'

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
    seen: dict[str, str] = {}
    for p in pages:
        if p["src"] in AGGREGATE_PAGES:
            continue
        for rid in p["rules"]:
            if rid in seen:
                raise BuildError(f"규칙 ID 중복: {rid} ({seen[rid]}, {p['src']})")
            seen[rid] = p["src"]
    detail = {rid: (p["src"], text) for p in pages if p["src"] not in AGGREGATE_PAGES
              for rid, text in p["rules"].items()}
    for p in pages:
        if p["src"] not in AGGREGATE_PAGES:
            continue
        for rid, text in p["rules"].items():
            if rid in detail and detail[rid][1] != text:
                raise BuildError(f"규칙 줄 불일치 {rid}: {p['src']}와 {detail[rid][0]}의 문장이 다름")
    anchors = {p["out"]: p["ids"] for p in pages}
    for p in pages:
        for target, frag in p["cross"]:
            if not frag or not target.endswith(".html"):
                continue
            if target not in anchors:
                anchors[target] = set(collect_ids((ROOT / target).read_text(encoding="utf-8")))
            if frag not in anchors[target]:
                raise BuildError(f"{p['src']}: {target}#{frag} 앵커 없음")

# 파티클 실행본(labs/particles.html·particles-ui-hud.html)은 labs/particles
# 소스를 build-lab.mjs로 재생성한 생성물이다. 워크플로 파일은 별도 권한이
# 필요해 여기서 임시 디렉터리 재생성으로 드리프트를 검사한다(CI 포함).
PARTICLE_INPUTS = [
    "build-lab.mjs",
    "lab-shell.html",
    "lab.js",
    "example.js",
    "bloom-effects.js",
    "vendor/device.js",
    "vendor/presentation-events.js",
    "examples/ui-shell.html",
    "examples/ui-host.js",
]
PARTICLE_OUTPUTS = ["labs/particles.html", "labs/particles-ui-hud.html"]


def check_particle_drift() -> str:
    node = shutil.which("node")
    if node is None:
        return "파티클 생성물 드리프트 검사 건너뜀 (node 없음)"
    with tempfile.TemporaryDirectory() as tmp:
        base = Path(tmp)
        for rel in PARTICLE_INPUTS:
            dest = base / "labs/particles" / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(ROOT / "labs/particles" / rel, dest)
        run = subprocess.run(
            [node, "labs/particles/build-lab.mjs"],
            cwd=base, capture_output=True, text=True,
        )
        if run.returncode != 0:
            raise BuildError(f"파티클 재생성 실패: {run.stderr.strip()[:200]}")
        drift = [
            rel for rel in PARTICLE_OUTPUTS
            if (base / rel).read_bytes() != (ROOT / rel).read_bytes()
        ]
    if drift:
        raise BuildError(
            "파티클 생성물 드리프트: " + ", ".join(drift)
            + " (node labs/particles/build-lab.mjs 재생성 후 커밋)"
        )
    return "파티클 생성물 일치: " + ", ".join(PARTICLE_OUTPUTS)


def main(argv: list[str]) -> int:
    check_only = "--check" in argv
    template = TEMPLATE.read_text(encoding="utf-8")
    page_map = {src: out for src, out, _ in PAGES}
    try:
        entry, expected, generated, sizes = entry_document()
        source_changes = planned_changes(ROOT, entry_text=entry)
        # 생성 Markdown(진입·팩·전체)은 디스크 상태와 비교해 차이로 기록한다.
        changed_paths = {path for path, _ in source_changes}
        for rel, text in generated.items():
            path = ROOT / rel
            if path in changed_paths:
                source_changes = [(p, text if p == path else t) for p, t in source_changes]
            elif not path.is_file() or path.read_text(encoding="utf-8") != text:
                source_changes.append((path, text))
        pages = [build_page(src, out, page_map, generated.get(Path(src)))
                 for src, out in page_map.items()]
        for page in pages:
            if set(page["rules"]) != expected[page["src"]]:
                raise BuildError(f'{page["src"]}: 원본과 렌더된 규칙 ID 불일치')
        cross_checks(pages)
        results = [(p, render(p, pages, template)) for p in pages]
        planned = {path.relative_to(ROOT): content for path, content in source_changes}
        planned.update({Path(p["out"]): content for p, content in results})
        documents, links = check_links(ROOT, planned)
        print(f"문서 링크 검사: {documents}개 문서 · {links}개 내부 참조")
        print(check_particle_drift())
        if node := shutil.which("node"):
            result = subprocess.run(
                [node, "labs/game-feel/sync-gamekit.mjs", "--check"],
                cwd=ROOT, capture_output=True, text=True,
            )
            if result.returncode:
                raise BuildError(f"조작감 연구소 GameKit 검증 실패: {result.stderr[:400]}")
            print(result.stdout.strip())
        else:
            print("조작감 연구소 GameKit 검사 건너뜀 (node 없음)")
        print("규칙 로딩 크기(바이트): " + ", ".join(
            f"{name}={size}" for name, size in sizes.items()))
    except (BuildError, ValueError, OSError) as e:
        print(f"실패: {e}", file=sys.stderr)
        return 1
    changed = len(source_changes)
    for path, updated in source_changes:
        if check_only:
            print(f"Markdown 생성물 누락/차이  {path.relative_to(ROOT)}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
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
