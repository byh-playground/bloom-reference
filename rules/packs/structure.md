---
title: BLOOM 규칙 팩 · 코드 구조
subtitle: 소유권·상태·경계·API·수명주기 등 나중 수정 비용이 큰 구조 규칙(P0/P1 중심). 코드를 만들거나 고치는 작업에서 읽는다.
---

# 규칙 팩 · 코드 구조 (`structure`)

소유권·상태·경계·API·수명주기 등 나중 수정 비용이 큰 구조 규칙(P0/P1 중심). 코드를 만들거나 고치는 작업에서 읽는다.

> 이 파일은 생성물이다. 규칙 문장은 상세 원본에서, 배치는 `tools/rule-packs.md.in`에서 고친다. 코어 규칙은 [AGENTS.md](../../AGENTS.md)에 있다.

- [DEV-001][P0] **SSOT · Single Ownership** — 같은 의미의 권위 상태·공식·판정 로직은 한 곳에서만 정의하고, 해당 상태를 생성·수정·삭제하는 책임 주체는 1개만 둔다. 같은 소유자의 여러 유효 전이와 읽기 전용 파생값·스냅샷은 별도 권위 정의가 아니다. 위반 판별: 서로 다른 책임 주체가 같은 권위 상태를 독립 수정하거나 같은 공식이 2개 이상 모듈에 정의된다. [상세](../development.md#ownership)
- [DEV-002][P0] **Make Illegal States Unrepresentable · State Machine** — 동시에 성립할 수 있는 독립 상태는 boolean으로, 상호배타 상태는 하나의 상태명과 상태별 유효 데이터로 표현한다. 요구사항을 탐색하는 동안에는 확정한 동작에 필요한 최소 상태와 전이를 둔다. 상태를 다루는 리팩토링은 가능한 상태·허용 전이·불변식부터 점검하고, 상태 소유자가 허용 조건을 만족한 전이만 적용하도록 한다. 위반 판별: 배타 상태를 여러 boolean으로 표현하거나, 상태에 맞지 않는 데이터나 허용되지 않은 전이가 실행·복원·재시도 중 생길 수 있다. [상세](../development.md#state-machine)
- [DEV-003][P0] **IS-A / HAS-A / CAN-BE · Composition over Inheritance** — 객체 관계를 IS-A(상속)·HAS-A(composition)·CAN-BE(mixin/trait)로 먼저 구분하고 그 관계에 맞는 구현을 쓴다. CAN-BE capability는 자기 상태와 로직을 mixin이 직접 소유하고, Host가 이미 소유한 HAS-A 객체를 다시 만들지 않는다. 위반 판별: 기능 조합을 상속 계층으로 표현했거나, 단순 capability를 component 배열·registry를 거쳐 호출하거나, mixin이 Host 소유 객체를 중복 생성한다. [상세](../development.md#composition)
- [DEV-004][P0] **Capability-based Design** — 로직 분기는 유닛명·타입명·ID·맵 이름이 아니라 capability 보유 여부와 데이터로 한다. 위반 판별: `type === "..."` 또는 맵 이름 비교로 행동이 갈린다. [상세](../development.md#capability)
- [DEV-005][P0] **Instance Configuration** — 같은 behavior를 쓰는 인스턴스마다 독립된 parameter를 가질 수 있어야 한다. 위반 판별: 정적 필드나 공유 객체 하나로 모든 인스턴스의 값이 강제된다. [상세](../development.md#instance)
- [DEV-006][P0] **Dependency Inversion** — 도메인/게임 로직은 네트워크·렌더러·저장소·프레임워크 API를 직접 호출하지 않고 교체 가능한 경계(transport 등)를 거친다. 위반 판별: 게임 로직 파일이 peer/renderer/storage API를 직접 import하거나 호출한다. [상세](../development.md#dependency)
- [DEV-007][P0] **Signal Ownership · Observer** — "내게 이런 일이 일어났다"는 통지는 발생 주체가 소유한 public Signal로 노출하고, 발신자는 구독자를 모른다. 위반 판별: 전역 이벤트 버스에 문자열 이벤트명으로 emit하거나, 발생 주체가 점수·VFX·UI 시스템을 직접 호출한다. [상세](../development.md#signal)
- [DEV-008][P1] **CQS (Command-Query Separation)** — 값을 읽는 함수는 상태를 바꾸지 않는다. 위반 판별: get*/is* 함수 안에 대입이나 재계산 호출이 있다. [상세](../development.md#cqs)
- [DEV-009][P1] **Encapsulation** — 외부에서 다른 객체의 내부 자료구조를 직접 조작하지 않고 의미 있는 메서드를 거친다. 위반 판별: 다른 객체의 Map/Array 필드를 외부에서 직접 add/delete한다. [상세](../development.md#encapsulation)
- [DEV-010][P1] **Semantic API · Intention-Revealing Name** — API 이름은 구현 방법이 아니라 도메인 의미를 나타낸다. 위반 판별: 함수 이름에 자료구조나 알고리즘 단계(updateArrayAndCalculate…)가 들어 있다. [상세](../development.md#semantic)
- [DEV-011][P1] **Locality of Change · Open-Closed** — 기능 하나를 추가·변경할 때 수정 위치를 최소로 하고, 새 capability는 구현 + 등록으로 끝낸다. 위반 판별: 기능 하나를 추가하려고 3개 이상 파일의 switch/if 분기를 고친다. [상세](../development.md#locality)
- [DEV-012][P1] **SRP · High Cohesion / Low Coupling** — 변경 이유가 다른 코드(판정·VFX·사운드·네트워크)는 한 함수에 섞지 않고 각자 책임에서 반응한다. 위반 판별: 한 함수가 게임 판정과 표현·전송 호출을 함께 가진다. [상세](../development.md#srp)
- [DEV-013][P1] **Data-Driven Design** — behavior는 코드로, 그 behavior의 수치(시간·거리·개수)는 설정 데이터로 둔다. 설정에 없는 독립 행동을 임의 플래그로 흉내 내지 않는다. 위반 판별: 타입별 if문 안에 수치 상수가 박혀 있다. [상세](../development.md#data-driven)
- [DEV-014][P1] **Lifecycle · Dispose Pattern** — 객체·효과는 생성·활성·종료·정리 단계를 명시하고, dispose에서 타이머·구독·registry 참조를 모두 해제한다. 위반 판별: active=false만 바꾸고 구독·타이머가 남아 있다. [상세](../development.md#lifecycle)
- [DEV-015][P2] **No Dead Code** — consumer가 없는 코드·설정·필드는 삭제하고, 다시 필요해지면 현재 구조로 구현한다. 위반 판별: 참조가 0인 필드·옵션·함수가 남아 있다. [상세](../development.md#dead)
- [DEV-017][P2] **DRY** — 공통화 여부는 코드 모양이 아니라 변경해야 하는 지식의 동일성으로 판단한다. 같은 지식의 중복 금지는 [DEV-001](../development.md#ownership)을 따르고, 서로 독립적으로 바뀌는 지식은 코드 모양이 같다는 이유만으로 합치지 않는다. 위반 판별: 서로 다른 규칙을 형태가 같다는 이유만으로 한 구현에 결합했다. [상세](../development.md#dry)
- [DEV-018][P2] **YAGNI · Rule of Three · KISS** — 미래에 사용처가 생길 것이라는 이유만으로 추상화·factory·registry를 먼저 만들지 않고, 실제 반복이 생길 때 공통화한다. 현재 필요한 의존성·플랫폼 책임 경계([DEV-006](../development.md#dependency))는 구현체 수와 무관하게 유지하되 가장 단순한 계약을 둔다. 위반 판별: 실제 경계·사용처 없이 단일 구현체를 미래 확장용 인터페이스·추상 클래스·전략 어댑터로 감쌌다. [상세](../development.md#yagni)
- [DEV-019][P2] **Ubiquitous Language** — 같은 개념에는 코드 전체에서 같은 이름을 쓴다. 위반 판별: 같은 뜻의 필드가 attackDelay/fireDelay/cooldown처럼 서로 다른 이름으로 존재한다. [상세](../development.md#language)
- [DEV-020][P2] **Hierarchical Naming · Semantic Namespace** — 같은 기능에 속하는 상태는 접두어 반복 대신 기능 단위 namespace 객체로 묶고, 단위는 leaf 이름(Ms, Rad, Px)에 남긴다. 계층은 기능·소유권·하위 개념을 구분하는 데 필요한 만큼만 만든다. 위반 판별: 같은 접두어 필드가 3개 이상 평평하게 나열되거나, 의미 없는 wrapper 계층이 있다. [상세](../development.md#hierarchical-naming)
- [DEV-027][P1] **Fail Fast · Preserve the Original Exception** — 발생한 예외는 원본 그대로 호출 스택 위로 올리고, 새 Error로 감싸 던지거나 이벤트·콜백에 문자열로 바꿔 알리거나 삼키지 않는다. 새 예외는 내 로직이 직접 오류 조건을 판정한 경우에만 던지고, catch는 그 자리에서 실제로 복구할 수 있을 때만 쓴다. 위반 판별: catch나 이벤트 처리에서 원본 예외 대신 `new Error(...)`를 만들어 올렸거나, 원본의 이름·메시지·스택이 최상위 로그에 남지 않는다. [상세](../development.md#exception)
