---
title: BLOOM 규칙 팩 · 리팩토링·Mixin
subtitle: 추상화 수준·구조 교체(P2), Mixin 구현 규약, 마이그레이션 후 구 구조 정리. 리팩토링·이관·공통 도구 작업에서 읽는다.
---

# 규칙 팩 · 리팩토링·Mixin (`refactor-mixin`)

추상화 수준·구조 교체(P2), Mixin 구현 규약, 마이그레이션 후 구 구조 정리. 리팩토링·이관·공통 도구 작업에서 읽는다.

> 이 파일은 생성물이다. 규칙 문장은 상세 원본에서, 배치는 `tools/rule-packs.md.in`에서 고친다. 코어 규칙은 [AGENTS.md](../../AGENTS.md)에 있다.

- [DEV-021][P2] **Single Level of Abstraction** — 한 함수 안에서는 같은 추상화 수준의 호출만 둔다. 위반 판별: 도메인 단계 호출 사이에 저수준 API(gl.bindBuffer 등) 호출이 섞여 있다. [상세](../development.md#abstraction)
- [DEV-022][P2] **Replace, Don't Layer · Refactor for Changeability** — 특수 케이스 분기가 반복되면 분기를 덧대지 않고 공통 capability/contract로 구조를 교체한다. 위반 판별: 같은 함수에 특수 케이스 else-if가 4개 이상이다. [상세](../development.md#replace)
- [DEV-023][-] **Subclass Factory · No Mixin Base** — Mixin은 Base를 받아 `class extends Base`를 반환하는 Subclass Factory로 만들고, Mixin 전용 공통 Base 클래스를 두지 않는다. 위반 판별: MixinBase 같은 클래스를 상속해야만 mixin을 쓸 수 있다. [상세](../development.md#mixin-base)
- [DEV-024][-] **Composable Mixins** — 조합 API는 `mixin(Base, ...Mixins)`와 `mixin(...Mixins)` 두 형태만 쓰고, 항상 함께 필요한 Mixin은 상위 Mixin 안에서 조합해 사용처가 선행 Mixin을 반복해서 적지 않게 한다. 위반 판별: 사용처가 Position, LinearPhysics처럼 선행 Mixin을 매번 나열한다. [상세](../development.md#mixin-helper)
- [DEV-025][-] **Mixin Requirements · Dedupe · Super Chain** — Mixin constructor는 `super(...args)`로 인자를 그대로 전달하고, 같은 Mixin은 함수 identity 기준으로 한 번만 적용하며, 조합으로 해결되지 않는 Host 필드·메서드 요구만 Requires.*로 검증하고, 같은 public method를 우연히 덮어쓰지 않는다. 위반 판별: Base constructor 시그니처를 가정하거나, 같은 Mixin이 두 번 적용되거나, super 체인 없이 메서드를 덮어쓴다. [상세](../development.md#mixin-requirements)
- [DEV-026][-] **Mixin Granularity** — Mixin은 실제로 따로 쓰이는 최소 capability 단위로만 나눈다. 위반 판별: 단독 사용처가 없는 Mixin이 있다. [상세](../development.md#mixin-examples)
- [PM-004][-] **Replace, Then Clean Up · No Legacy Fallback** — 마이그레이션은 구 구조를 새 구조로 교체하고 새 경로의 이관을 검증한 뒤 명시적 예외 외의 구 참조·fallback·호환 계층·Legacy를 정리해 최종 검증해야 완료다. 호환 계층은 대상·Consumer·사유·범위·제거 조건을 적은 명시적 예외만 둔다. 위반 판별: 요청 없는 구 구현 fallback 분기·adapter·alias가 남아 있다. [상세](../project-management.md#migration)
