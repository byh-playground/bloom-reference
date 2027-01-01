#!/usr/bin/env python3
"""Negative routing fixtures: execute the same validation used by build-rules.py."""
import importlib.util
import re
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

spec = importlib.util.spec_from_file_location("build_rules", Path(__file__).with_name("build-rules.py"))
build = importlib.util.module_from_spec(spec)
spec.loader.exec_module(build)


class RuleLoadingTests(unittest.TestCase):
    def setUp(self):
        self.original = build.PACK_TEMPLATE.read_text(encoding="utf-8")

    def reject(self, text, message):
        self.assertNotEqual(text, self.original)
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "packs.md"
            path.write_text(text, encoding="utf-8")
            with patch.object(build, "PACK_TEMPLATE", path):
                with self.assertRaisesRegex(build.BuildError, message):
                    build.entry_document()

    def test_misdirected_capture(self):
        self.reject(self.original.replace("리플레이 | sim-combat", "리플레이 | render"), "배포 표면 연결 누락")

    def test_multiplayer_default_in_development_pack(self):
        _, _, generated, _ = build.entry_document()
        core = generated[Path("rules/packs/development-core.md")]
        self.assertIn("친구 초대 링크", core)
        self.assertIn("mountMultiplayerLobby", core)

    def test_published_request_paths(self):
        entry, _, generated, _ = build.entry_document()
        design, = (line for line in entry.splitlines() if line.startswith("| 기획·설계 |"))
        self.assertIn("구조 리뷰", design)
        self.assertIn("(rules/packs/development-core.md)", design)
        self.assertIn("단순 조회", entry)
        self.assertIn("즉시 재분류", entry)
        for trigger, rid, pack in (("장면 전후 비교", "AI-017", "sim-combat"),
                                   ("모바일 UI", "QLT-008", "quality-visual")):
            path = Path(f"rules/packs/{pack}.md")
            self.assertIn(f"{trigger}는 [{rid}]({path.as_posix()})", entry)
            self.assertIn(f"- [{rid}]", generated[path])
        grade, = (line for line in generated[Path("rules/all.md")].splitlines()
                  if line.startswith("- [QLT-001]"))
        self.assertIn("루프 요청만으로 등급을 올리지 않는다", grade)
        self.assertIn("게임 출시", grade)
        self.assertIn("테스트 정합", grade)

    def test_motion_training_route(self):
        entry, _, _, _ = build.entry_document()
        row, = (line for line in entry.splitlines() if line.startswith("| 게임플레이·시뮬레이션 |"))
        self.assertIn("모션 학습", row)
        self.assertIn("(knowledge/motion-training.md)", row)
        guide = (build.ROOT / "knowledge/motion-training.md").read_text(encoding="utf-8")
        for target in ("modules/motion-training/colab.ipynb", "scripts/study.py --demo", "scripts/study.py --config"):
            self.assertIn(target, guide)

    def test_current_routing(self):
        _, expected, generated, sizes = build.entry_document()
        self.assertEqual(set(build.DEVELOPMENT_CORE), {
            "DEV-001", "DEV-002", "DEV-003", "DEV-004", "DEV-006", "DEV-007", "DEV-009"
        })
        self.assertTrue(build.DEVELOPMENT_CORE.isdisjoint(expected["AGENTS.md"]))
        self.assertEqual(sizes["code:docs"], sizes["preset:docs"] + sizes["rules/packs/development-core.md"])
        self.assertEqual(sizes["code:release"], sizes["preset:release"] + sizes["rules/packs/development-core.md"])
        for name in build.CODE_PRESETS:
            self.assertEqual(sizes[f"code:{name}"], sizes[f"preset:{name}"])
        self.assertLessEqual(sizes["AGENTS.md"], 17500)

    def test_research_in_generated_entry(self):
        entry, _, generated, _ = build.entry_document()
        # Check the actual instructions available without opening a detail link.
        core = entry.split('<a name="router">')[0]
        for rid, phrases in {
            "AI-001": (
                "사용자 의도", "문제는 사용자가, 해법은 에이전트가 정한다",
                "요청한 한 관점", "대상 누락·무단 확장",
            ),
            "AI-003": ("웹 검색", "원문", "내부 검색", "금지", "오탈자"),
            "AI-004": ("구현 전에", "선택 이유", "출처 링크", "사용자에게"),
            "AI-013": ("같은 조건", "전후 비교"),
            "AI-015": ("조작", "캡처", "로그"),
        }.items():
            with self.subTest(rule=rid):
                line, = (line for line in core.splitlines() if line.startswith(f"- [{rid}]"))
                for phrase in phrases:
                    self.assertIn(phrase, line)
                for path, text in generated.items():
                    if path.parent == Path("rules/packs"):
                        self.assertNotIn(f"- [{rid}]", text)

    def test_research_cannot_move_to_optional_pack(self):
        for rid in ("AI-001", "AI-003", "AI-004", "AI-013", "AI-015"):
            with self.subTest(rule=rid):
                slot = "{{RULE " + rid + "}}"
                moved = self.original.replace(slot, "").replace("{{RULE AI-002}}", "{{RULE AI-002}}\n" + slot)
                self.reject(moved, f"공통 코어 필수 규칙 누락.*{rid}")

    def test_every_gold_requires_research(self):
        cases = re.findall(r"^## gold: .+$", self.original, re.M)
        self.assertTrue(cases)
        for line in cases:
            fields = line.split(" | ")
            for rid in ("AI-001", "AI-003", "AI-004", "AI-013", "AI-015"):
                with self.subTest(case=fields[1], rule=rid):
                    ids = fields[2].split(", ")
                    ids.remove(rid)
                    changed = " | ".join([*fields[:2], ", ".join(ids), *fields[3:]])
                    self.reject(self.original.replace(line, changed), f"조사·검증 필수 규칙 누락.*{rid}")

    def test_missing_core_rule(self):
        self.reject(self.original.replace("{{RULE DEV-003}}", ""), "개발 코어 필수 규칙 불일치")

    def test_missing_code_preset_core(self):
        self.reject(self.original.replace("development-core, structure, verify, tooling | 결함 수정", "structure, verify, tooling | 결함 수정"), "bugfix: 개발 코어 누락")

    def test_missing_universal_trigger(self):
        self.reject(self.original.replace("## trigger: 코드 작성·수정 (모든 유형) | development-core", ""), "모든 코드 변경 표면 트리거 누락")

    def test_missing_mixed_gold(self):
        self.reject("\n".join(line for line in self.original.splitlines() if not line.startswith("## gold: docs | 문서 작업 중")), "문서/배포 중 코드 변경 골드 케이스 누락")

    def test_incomplete_code_gold(self):
        self.reject(self.original.replace("DEV-006, DEV-007, DEV-009 | code", "DEV-006, DEV-007 | code"), "개발 코어 필수 규칙 누락")

    def test_duplicate_rule(self):
        self.reject(self.original.replace("{{RULE DEV-005}}", "{{RULE DEV-003}}\n{{RULE DEV-005}}"), "규칙 중복 배치")


if __name__ == "__main__":
    unittest.main()
