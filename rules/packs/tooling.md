---
title: BLOOM 규칙 팩 · 포맷·정적 검사
subtitle: Prettier·ESLint·생성물 제외 규약. 코드 파일을 만들거나 고치거나 검사 도구를 바꿀 때 읽는다.
---

# 규칙 팩 · 포맷·정적 검사 (`tooling`)

Prettier·ESLint·생성물 제외 규약. 코드 파일을 만들거나 고치거나 검사 도구를 바꿀 때 읽는다.

> 이 파일은 생성물이다. 규칙 문장은 상세 원본에서, 배치는 `tools/rule-packs.md.in`에서 고친다. 코어 규칙은 [AGENTS.md](../../AGENTS.md)에 있다.

- [DEV-028][-] **Prettier · Single Formatting Authority** — 관리 대상 JS·HTML(인라인 script/style 포함)·CSS·JSON·Markdown은 공통 Prettier 설정(100자·공백 4칸·세미콜론·작은따옴표·trailing comma all·중괄호 공백·화살표 인수 괄호·LF)으로 포맷팅하고, 스타일 검사 규칙을 ESLint에 중복 정의하지 않는다. 위반 판별: 대상 파일에 다른 포맷이 적용됐거나 서로 다른 포맷터가 충돌한다. [상세](../development.md#code-formatting)
- [DEV-029][-] **ESLint Recommended · Inline Script Coverage** — 브라우저 ESM에 ESLint recommended를 적용하고 HTML 안의 일반 JavaScript script도 실제로 검사하며, Node 도구 스코프와 브라우저 전역을 구별한다. 저장 시 가능한 ESLint fix를 적용한다. 위반 판별: HTML 내부 JS의 미정의 변수가 검출되지 않거나 브라우저·Node 전역이 무분별하게 섞인다. [상세](../development.md#code-formatting)
- [DEV-030][-] **Incremental Formatting · Changed Files** — 기존 저장소는 수정한 파일부터 해당 파일 전체를 포맷팅하고, PR CI는 변경된 관리 대상 파일의 Prettier 위반과 ESLint error에서 실패한다. warning은 보고만 하고 CI는 소스를 자동 수정하지 않는다. 공통 BLOOM 린트는 소스의 인라인 ESLint 설정으로 우회하지 않고 사유가 명시된 좁은 공용 설정 예외만 검토한다. 위반 판별: 변경하지 않은 기존 파일 때문에 PR을 차단하거나 CI가 임의 커밋을 만들거나 공통 린트를 소스 주석으로 끈다. [상세](../development.md#code-formatting)
- [DEV-031][-] **Generated Artifact Exclusion · Tooling Isolation** — GLSL·WGSL·자동 생성 파일·외부 소스는 포맷터·린터에서 제외하고, HTML/JS 안의 셰이더 영역은 국소 ignore로 보존한다. 검사 도구는 프로젝트별 devDependencies와 lockfile로 고정하고 게임 실행·배포에 빌드를 추가하지 않는다. 위반 판별: 생성 자산이 재포맷되거나 검사 도구가 게임 런타임에 포함된다. [상세](../development.md#code-formatting)
