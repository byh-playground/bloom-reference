#!/usr/bin/env python3
"""Negative routing fixtures: execute the same validation used by build-rules.py."""
import importlib.util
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
