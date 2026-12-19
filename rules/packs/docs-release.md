---
title: BLOOM 규칙 팩 · 문서·버전·릴리스
subtitle: 버전 판정, 태그, 커밋, 핸드오프, GameKit 버전 고정. 문서·릴리스·배포 작업에서 읽는다.
---

# 규칙 팩 · 문서·버전·릴리스 (`docs-release`)

버전 판정, 태그, 커밋, 핸드오프, GameKit 버전 고정. 문서·릴리스·배포 작업에서 읽는다.

> 이 파일은 생성물이다. 규칙 문장은 상세 원본에서, 배치는 `tools/rule-packs.md.in`에서 고친다. 코어 규칙은 [AGENTS.md](../../AGENTS.md)에 있다.

- [PM-001][-] **SemVer (제품 세대 기준 MAJOR)** — 버전 판정은 제품 세대 변경 → MAJOR, 비호환 변경 → MINOR, 호환되는 의미 있는 변경 → PATCH, 외부 동작·계약이 같은 내부 정리 → 버전 유지 순서로 한다. 위반 판별: 순수 리팩터링·문서 수정에 PATCH를 올렸거나, 비호환 변경에 PATCH만 올렸다. [상세](../project-management.md#version-decision)
- [PM-002][-] **Single Version · KISS** — 기능·모듈별 별도 버전을 만들지 않고 메인 버전 하나만 둔다. 런타임 호환성 판정에 반드시 필요한 기술 식별자만 메인 버전과 분리해 둔다. 위반 판별: Consumer가 없는 `*_VERSION` 상수가 있다. [상세](../project-management.md#version-split)
- [PM-005][-] **Immutable Tags · Release Channels** — 전시용 릴리즈는 Git 태그가 가리키는 HTML 스냅샷을 직접 프리뷰한다. Nightly는 `main` 푸시마다 자동 태그이고, Stable은 커밋 SHA·제품 버전·검증 승인을 명시할 때만 만들며, 과거 태그를 재지정·삭제하지 않는다. 위반 판별: 태그를 다른 커밋으로 옮겼거나 Nightly를 Stable로 표시했다. [상세](../project-management.md#tag-preview)
- [PM-007][-] **Conventional Commits (한국어·대괄호 prefix)** — 커밋 메시지는 한국어로 쓰고, 첫 줄에 `[bug-fix]`·`[feature]`·`[refactor]`·`[performance]`·`[docs]`·`[test]`·`[build]` prefix와 변경 목적을 적는다. 위반 판별: prefix가 없거나 첫 줄에 목적이 없다. [상세](../project-management.md#commit)
- [PM-011][-] **Handoff Document** — 작업 공간을 옮길 때는 기준본·메인 버전·커밋·완료/진행/남은 작업·중요 결정·폐기 방향·검증 결과·다음 작업 순서를 담은 핸드오프를 쓴다. 위반 판별: 요약만 있고 다음 작업 순서나 기준 커밋이 없다. [상세](../project-management.md#handoff)
- [PM-015][-] **GameKit Immutable Version Pin** — 게임의 GameKit 배포 모듈은 [GameKit 배포 계약](https://github.com/byh-playground/bloom-gamekit/blob/main/README.md)에 따라 v 없는 불변 버전 태그로 고정한다. 커밋 해시·브랜치로 대체하지 않고 importmap과 lock은 GameKit `project/gamekit-pin.mjs` 생성 도구를 사용한다. 재현 증거인 커밋·파일 해시 기록은 유지한다. 위반 판별: GameKit 모듈 URL이 해시·브랜치로 고정됐거나 수동 생성으로 공식 계약과 어긋났다. [상세](../project-management.md#gamekit-pin)
