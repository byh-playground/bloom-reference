---
title: 공통 개발 규칙
kicker: Development Rules
subtitle: 유지보수성과 확장성을 위한 비용 우선순위판. 특정 프로젝트에 종속되지 않는 구조·코딩 원칙.
brand_small: 구조 원칙 SSOT
badges: 개발 규칙 SSOT*, P0 → P1 → P2, IS-A / HAS-A / CAN-BE
search_placeholder: 규칙 검색 (예: SSOT, Mixin, Signal)
footer: 공통 개발 규칙 — 비용 우선순위판. 특정 프로젝트에 종속되지 않는 유지보수·확장 개발용 기준.
---

<!-- bloom-toc:begin -->
## 목차

- [P0 — 초기에 반드시 잡기](#p0--초기에-반드시-잡기-p0)
    - [하나의 상태에는 하나의 진실과 하나의 소유자](#하나의-상태에는-하나의-진실과-하나의-소유자-ownership)
    - [가능한 상태와 전이로 불변식을 지킨다](#가능한-상태와-전이로-불변식을-지킨다-state-machine)
    - [관계의 종류에 따라 구현 방식을 구분한다](#관계의-종류에-따라-구현-방식을-구분한다-composition)
    - [이름이 아니라 능력으로 분기](#이름이-아니라-능력으로-분기-capability)
    - [같은 기능도 인스턴스마다 다른 값을 가질 수 있게](#같은-기능도-인스턴스마다-다른-값을-가질-수-있게-instance)
    - [Core가 구체 기술을 직접 알지 않게](#core가-구체-기술을-직접-알지-않게-dependency)
    - [Signal은 사건을 발생시키는 당사자가 소유](#signal은-사건을-발생시키는-당사자가-소유-signal)
    - [피해·물리·행동·표현을 독립적으로 판정한다](#피해물리행동표현을-독립적으로-판정한다-impact-control)
    - [브라우저가 바뀌어도 같은 판정을 재현한다](#브라우저가-바뀌어도-같은-판정을-재현한다-deterministic-math)
    - [리플레이 원본과 재생 책임을 구분한다](#리플레이-원본과-재생-책임을-구분한다-replay-ownership)
    - [롤백 스냅샷은 정상 전진에서 만들고 일치하면 승격한다](#롤백-스냅샷은-정상-전진에서-만들고-일치하면-승격한다-confirmed-snapshots)
    - [권위 시뮬레이션은 Worker에서 실행하고 Main은 입력·표현만 맡는다](#권위-시뮬레이션은-worker에서-실행하고-main은-입력표현만-맡는다-simulation-off-main-thread)
- [P1 — 자주 발생하는 개발 작업](#p1--자주-발생하는-개발-작업-p1)
    - [읽기와 쓰기를 분리](#읽기와-쓰기를-분리-cqs)
    - [내부 자료구조를 외부에서 직접 만지지 않기](#내부-자료구조를-외부에서-직접-만지지-않기-encapsulation)
    - [구현 방법이 아니라 의미를 API로 표현](#구현-방법이-아니라-의미를-api로-표현-semantic)
    - [관리·서비스 HTTP API와 비동기 변경](#관리서비스-http-api와-비동기-변경-service-http)
    - [기능 하나의 변경은 가능한 적은 위치에서 끝내기](#기능-하나의-변경은-가능한-적은-위치에서-끝내기-locality)
    - [변경 이유가 다른 코드는 분리](#변경-이유가-다른-코드는-분리-srp)
    - [Behavior는 코드, Parameters는 데이터](#behavior는-코드-parameters는-데이터-data-driven)
    - [생성·활성·종료·정리를 명확히](#생성활성종료정리를-명확히-lifecycle)
    - [예외는 원본 그대로 올린다](#예외는-원본-그대로-올린다-exception)
    - [플레이 중 처음 쓰는 순간에 로드하지 않는다](#플레이-중-처음-쓰는-순간에-로드하지-않는다-preload)
    - [렌더 제출량(드로우콜)을 언제든 읽을 수 있게 한다](#렌더-제출량드로우콜을-언제든-읽을-수-있게-한다-draw-call-visibility)
    - [드로우콜은 개체 수·종류 수가 아니라 렌더 상태 묶음 수로 정한다](#드로우콜은-개체-수종류-수가-아니라-렌더-상태-묶음-수로-정한다-count-independent-draw-calls)
    - [시간은 ms로 적고 틱 수는 한 곳에서만 정한다](#시간은-ms로-적고-틱-수는-한-곳에서만-정한다-time-in-ms)
    - [데이터 보관과 정리의 상위 원칙](#데이터-보관과-정리의-상위-원칙-storage-lifecycle)
    - [세션과 이벤트를 일별 통계로 확정하는 절차](#세션과-이벤트를-일별-통계로-확정하는-절차-verified-daily-rollup)
    - [성능 최적화 루프](#성능-최적화-루프-performance-optimization-loop)
- [P2 — 방치하면 쌓이는 구조 부채](#p2--방치하면-쌓이는-구조-부채-p2)
    - [사용하지 않는 코드·설정·필드 제거](#사용하지-않는-코드설정필드-제거-dead)
    - [이관 완료 후 구 구현을 fallback으로 남기지 않기](#이관-완료-후-구-구현을-fallback으로-남기지-않기-legacy)
    - [코드 모양보다 지식의 중복 제거](#코드-모양보다-지식의-중복-제거-dry)
    - [미래를 예상한 추상화를 먼저 만들지 않기](#미래를-예상한-추상화를-먼저-만들지-않기-yagni)
    - [같은 개념에는 같은 이름](#같은-개념에는-같은-이름-language)
    - [긴 접두어 변수보다 의미 단위 계층으로 상태를 묶는다](#긴-접두어-변수보다-의미-단위-계층으로-상태를-묶는다-hierarchical-naming)
    - [한 함수에서는 같은 추상화 수준 유지](#한-함수에서는-같은-추상화-수준-유지-abstraction)
    - [특수 케이스가 반복되면 구조를 교체](#특수-케이스가-반복되면-구조를-교체-replace)
- [JavaScript Mixin 구현 규약](#javascript-mixin-구현-규약-js-mixin)
    - [별도 Mixin 전용 Base를 만들지 않는다](#별도-mixin-전용-base를-만들지-않는다-mixin-base)
    - [공개 조합 API는 mixin(...) 하나로 통일](#공개-조합-api는-mixin-하나로-통일-mixin-helper)
    - [구현 시 지켜야 할 최소 규칙](#구현-시-지켜야-할-최소-규칙-mixin-requirements)
    - [실제 분리 기준](#실제-분리-기준-mixin-examples)
    - [참고 문서](#참고-문서)
- [코드 포맷팅과 정적 검사](#코드-포맷팅과-정적-검사-code-formatting)
- [빠른 리뷰 순서](#빠른-리뷰-순서-review)
<!-- bloom-toc:end -->

함께 읽기: [AI 개발 규칙 · 의도·검색·동작 확정](ai-development.md) · [공통 UI/UX 레퍼런스](visual-ux.html) · [공통 STAT 사전](stats.html) · [절차적 지형 생성](../algorithms/terrain-generation.html). 이 문서는 구조 원칙을, 각 전문 문서는 정보 우선순위·수치 계약·생성 파이프라인을 소유한다.

> [!NOTE] **정렬 기준**
> “얼마나 멋진 원칙인가”가 아니라 **초기에 방치했을 때 나중에 고치는 비용이 얼마나 커지는가**로 순서를 정한다. 즉, 구조를 뒤엎어야 하는 문제일수록 위에 둔다. 나쁜 예와 좋은 예를 바로 만들 수 없는 원칙은 우선순위를 낮춘다. 적용 장면이 명확하지 않다면 아직 추상적이라는 뜻이다.

| 우선순위 | 뜻 | 방치했을 때 |
| --- | --- | --- |
| P0 — 초기 구조 | 초기에 잡아야 하는 구조 결정 | 데이터 구조·API·의존성 전체를 다시 뜯어야 한다 |
| P1 — 일상 개발 | 기능 추가·수정 때 매우 자주 마주치는 규칙 | 변경 범위가 넓어진다 |
| P2 — 누적 부채 | 즉시 치명적이지 않은 정리 규칙 | 코드베이스가 서서히 굳고 유지보수 비용이 커진다 |

<a name="p0"></a><!-- bloom-anchor -->

## P0 — 초기에 반드시 잡기 {#p0}

초기 설계를 잘못하면 나중에 단순 리팩터링이 아니라 데이터 구조와 호출 관계를 다시 설계해야 하는 항목들이다.

<a name="ownership"></a><!-- bloom-anchor -->

### 하나의 상태에는 하나의 진실과 하나의 소유자 {#ownership}

- [DEV-001][P0] **SSOT · Single Ownership** — 같은 의미의 권위 상태·공식·판정 로직은 한 곳에서만 정의하고, 해당 상태를 생성·수정·삭제하는 책임 주체는 1개만 둔다. 같은 소유자의 여러 유효 전이와 읽기 전용 파생값·스냅샷은 별도 권위 정의가 아니다. 위반 판별: 서로 다른 책임 주체가 같은 권위 상태를 독립 수정하거나 같은 공식이 2개 이상 모듈에 정의된다.

태그: #SSOT #SingleOwnership #SingleWriter

빈도: 매우 높음 · 나중 수정비용: 매우 큼

mutable state의 생성·수정·삭제 책임을 하나로 정한다. 예를 들어 Unit의 피해·회복 메서드가 각각 HP를 갱신해도 Unit의 불변식 아래 같은 소유자가 수행하면 정상이다. HUD·네트워크가 원본을 읽거나 전달용 파생 표현을 가지는 것도 정상이며, 독자적으로 전투 판정을 바꾸거나 권위 상태를 수정하면 위반이다. 동일한 공식·판정 지식도 이 절이 중복 금지의 원본이다. 공통화할 지식의 동일성은 [DEV-017](#dry)에서 판별한다.

**나쁜 예**

```js
unit.hp -= damage;
hud.hp = unit.hp;
network.hp = unit.hp;

// 다른 곳에서도 각각 hp 수정
hud.hp -= 10;
```

**좋은 예**

```js
unit.applyDamage(damage);

// HUD/Network는 unit의 결과를 읽거나
// unit이 발행한 상태 변화만 구독
```

<a name="state-machine"></a><!-- bloom-anchor -->

### 가능한 상태와 전이로 불변식을 지킨다 {#state-machine}

- [DEV-002][P0] **Make Illegal States Unrepresentable · State Machine** — 동시에 성립할 수 있는 독립 상태는 boolean으로, 상호배타 상태는 하나의 상태명과 상태별 유효 데이터로 표현한다. 요구사항을 탐색하는 동안에는 확정한 동작에 필요한 최소 상태와 전이를 둔다. 상태를 다루는 리팩토링은 가능한 상태·허용 전이·불변식부터 점검하고, 상태 소유자가 허용 조건을 만족한 전이만 적용하도록 한다. 위반 판별: 배타 상태를 여러 boolean으로 표현하거나, 상태에 맞지 않는 데이터나 허용되지 않은 전이가 실행·복원·재시도 중 생길 수 있다.

태그: #StateMachine #MakeIllegalStatesUnrepresentable

빈도: 높음 · 나중 수정비용: 매우 큼

요구사항을 탐색하는 초기에는 확정한 동작에 필요한 최소 상태와 전이부터 구현한다. 선택됨과 중독됨은 서로 독립인 boolean으로 둘 수 있고, 한 번에 한 단계만 진행하는 행동은 하나의 상태명을 갖는다.

상태를 다루는 리팩토링은 실제 실행 경로에서 가능한 상태, 상태마다 유효한 데이터, 전이를 일으키는 사건과 허용 조건, 어느 전이 뒤에도 유지해야 할 불변식부터 확인한다. 정상 진행과 함께 취소·실패·중복 요청·재시도·저장 복원 중 해당하는 경로를 확인한다.

상태 소유자가 현재 상태와 전이 조건을 확인한 뒤 다음 상태와 그 상태에 필요한 데이터를 함께 적용한다. 저장값과 외부 입력도 같은 상태·데이터 계약으로 검증한다. 전이가 실패하거나 같은 요청을 다시 받아도 상태와 관련 자원은 기존 불변식을 지켜야 한다.

**쌀콩팡! 검은콩 탑승 사례**

검은콩은 행군·복귀·탑승·대기 중 하나의 상태를 가진다. 탑승은 포구가 비어 있을 때만 할 수 있고, 발사 시각은 탑승 상태에만 있다. 탑승과 대기는 같은 포구 점유를 이어받으며, 한 포구를 동시에 점유하는 검은콩은 최대 한 마리다. 복원할 때도 한 포구에 두 마리가 들어 있는 저장값을 거부한다. [검은콩 포구 점유 수정 PR](https://github.com/byh-playground/rally-frontier/pull/447)

<a name="composition"></a><!-- bloom-anchor -->

### 관계의 종류에 따라 구현 방식을 구분한다 {#composition}

- [DEV-003][P0] **Class-First · IS-A / HAS-A / CAN-BE · Composition over Inheritance** — 도메인 행동은 책임별 class에 둔다. 상태 변경은 소유 객체의 instance method, 무상태 순수 계산·판정도 해당 도메인 class의 static method로 구현한다. IS-A는 class 상속, HAS-A는 객체 composition, CAN-BE는 class mixin이다. Mixin은 자기 상태·행동을 소유하고 Host 소유 객체를 중복 생성하지 않는다. DTO·스냅샷, 언어·플랫폼 계약 또는 근거 있는 데이터 지향 예외를 허용한다. 상태형 객체 리터럴·팩터리 클로저로 소유권을 감추지 않고, 일반 메서드는 prototype에서 공유한다. 위반 판별: 독립 도메인 함수, 외부 상태 변경, 능력의 상속 계층·registry 우회, 의미 없는 class 분할·포장 또는 정당화되지 않은 예외. diff에서 위반하면 검수 실패다.

**필수 구현 계약 (MUST)**

- 상태가 있는 도메인은 Class instance가 상태·행동·불변식을 소유한다. 다른 객체나 외부 함수가 직접 상태를 수정하지 않는다.
- 상태 없는 순수 계산·변환·판정도 도메인 책임이 있다면 의미 있는 Class의 static method로 구현한다. 호출부에서 `HitRules.calculateDamage(...)`, `HitRules.canHit(...)`처럼 어떤 도메인이 판정을 소유하는지 드러나야 한다. 파일 내부에서만 쓰는 도메인 로직도 같다. 단, 객체의 현재 상태나 다른 instance method를 필요로 하면 static이 아니라 그 객체의 instance method다.
- 책임과 수명이 같은 연산을 응집도 높은 Class에 묶는다. 함수마다 Class를 만들거나 모든 로직을 `Utils`에 몰거나, 실제 로직이 별도 함수에 있는데 static 메서드는 전달만 하는 포장을 만들지 않는다. 기존 GameKit 공통 모듈과 이미 권위를 소유한 Class가 있으면 재사용한다.
- 예외: 행동 없는 DTO·스냅샷·데이터는 그대로 표현할 수 있다. 표준/API가 요구하는 진입점, 콜백, Mixin Subclass Factory, 외부 함수형 인터페이스를 맞추는 얇은 Adapter는 함수 자체가 계약상 필요한 부분만 허용한다. 독립 도메인 로직까지 해당 함수에 밀어 넣지 않는다. TypedArray/SoA/GPU 버퍼 등 데이터 지향 구조 또는 측정으로 입증한 hot path는 실제 성능·플랫폼 근거와 관리 책임 및 범위를 PR에 기록하고 허용할 수 있다. 단순히 기존 함수형 코드이거나 순수하다는 이유만으로는 예외가 아니다.

**상태 소유와 호출 비용**

- 클래스 메서드 안에서 객체마다 변경 가능한 지역 변수를 만들고 이를 조작하는 함수 묶음을 반환해도 상태형 클로저다. 예를 들어 애니메이션 정의는 클립 표를 공유하고 각 SpriteActor 인스턴스가 재생 시각과 정지 상태를 소유한다. 단순 데이터, 호출 중에만 쓰는 지역 변수와 이벤트 콜백은 구분한다.
- 일반 메서드는 prototype에 둔다. 분리 호출, 구독 해제에 같은 함수 참조가 필요한 경우 등 계약상 필요한 지점에만 바인딩한다. 인스턴스를 생성한 뒤 같은 메서드만 복제한 별도 객체를 매번 만들지 않는다. 외부 API가 별도 핸들을 요구하면 수명·해제 책임을 명시한다.
- 자동 검사는 공개 API의 직접 변이와 즉시 실행 함수가 반환한 상태형 클로저 등 판별 가능한 형태를 차단한다. 중첩 팩터리·간접 별칭·콜백은 상태 수명과 소유자를 diff에서 확인한다.

**좋은 예 — 도메인 Class의 정적 계산과 상태 소유자 메서드**

```js
class HitRules {
    static calculateDamage(base, armor) { return Math.max(0, base - armor); }
    static canHit(distance, range) { return distance <= range; }
}

class CombatUnit {
    #hp = 100;
    get hp() { return this.#hp; }
    receiveHit(base, armor) {
        this.#hp = Math.max(0, this.#hp - HitRules.calculateDamage(base, armor));
    }
}

const target = new CombatUnit();
if (HitRules.canHit(4, 5)) target.receiveHit(20, 3);
// target.hp === 83
```

**나쁜 예 — 순수하더라도 책임 스코프 없는 독립 도메인 함수**

```js
export function calculateDamage(base, armor) {
    return Math.max(0, base - armor);
}
export const canHit = (distance, range) => distance <= range;
```

두 계산은 서로 같은 전투 판정 책임이므로 하나의 `HitRules` Class로 묶는다. 기존 권위 구현이 있다면 신규 Class를 추가하지 않고 그 Class 안의 메서드로 정합한다.

**좋은 예 — IS-A / HAS-A / CAN-BE와 상태 소유자 메서드**

```js
class Unit {
    hp = 100;
    velocity = { x: 0, y: 0 };
    damage(amount) { this.hp -= amount; }
    setVerticalVelocity(value) { this.velocity.y = value; }
}
class Weapon {}
const Jumpable = Base => class extends Base {
    jumpPower = 10;
    jump() { this.setVerticalVelocity(this.jumpPower); }
};
// GameKit의 mixin helper 사용
class Warrior extends mixin(Unit, Jumpable) {
    weapon = new Weapon();
}
```

Warrior는 Unit의 한 종류(IS-A), Weapon을 소유(HAS-A), Jumpable 능력을 조합(CAN-BE)한다. 반례: `damage(unit, amount)`가 외부에서 `unit.hp`를 직접 수정하거나, `JumpingWarrior` 같은 능력 조합 전용 상속 계층을 추가하거나, `components.get('jump').execute()`로 단순 능력을 우회하면 실패다. 검수 시 변경된 도메인 행동의 책임 스코프, 상태 소유자, instance/static 구분, 객체 관계, 예외 근거를 diff에서 대조하고 위반을 수정해야 통과시킨다. 정적 검사로 의미 관계를 확정할 수 없는 경우 diff 검수로 판정한다.


태그: #IS_A_HAS_A_CAN_BE #CompositionOverInheritance #Mixin #CapabilityOwnership

빈도: 높음 · 나중 수정비용: 매우 큼

모든 재사용을 composition 하나로 해결하지 않는다. 객체 관계의 의미를 먼저 구분하고, 그 의미에 가장 자연스러운 구현 방식을 사용한다.

| 관계       | 질문                                         | 기본 구현                                   | 대표 예                |
|------------|----------------------------------------------|---------------------------------------------|------------------------|
| **IS-A**   | “이것은 본질적으로 저것의 한 종류인가?”      | Class Inheritance                       | `Dragon IS-A Unit`     |
| **HAS-A**  | “이것이 독립적인 부품/객체를 가지고 있는가?” | Composition                                 | `Unit HAS-A Weapon`    |
| **CAN-BE** | “필요하면 이 능력/성질을 가질 수 있는가?”    | Class Mixin | `Unit CAN-BE Jumpable` |

> **핵심:** Composition은 기본값이 아니라 **HAS-A 관계의 기본값**이다. CAN-BE까지 전부 component 배열로 밀어 넣으면 호출 깊이와 간접성이 커져 코드가 오히려 비직관적일 수 있다.

#### IS-A → 상속

도메인적으로 정말 같은 종류이고, base contract가 작고 안정적일 때만 사용한다.

**나쁜 예 — 기능을 상속 계층으로 표현**

```text
FlyingPoisonEliteRangedUnit
  extends FlyingRangedUnit
    extends RangedUnit
      extends Unit
```

**좋은 예 — 본질적인 타입 관계만 상속**

```js
class Unit {
  update() {}
  destroy() {}
}

class Dragon extends Unit {
  // Dragon도 본질적으로 Unit
}
```

#### HAS-A → Composition

독립적인 상태와 생명주기를 가진 부품, 교체 가능한 객체, 별도 소유권이 필요한 경우 composition을 사용한다.

**나쁜 예 — 부품을 상속으로 표현**

```js
class SwordUnit extends Unit {
  // Sword 때문에 새로운 Unit 타입 생성
}
```

**좋은 예 — 부품을 소유**

```js
class Unit {
  constructor(weapon) {
    this.weapon = weapon;
  }

  attack(target) {
    this.weapon.attack(target);
  }
}
```

#### CAN-BE → Class Mixin

객체의 본질적인 타입도 아니고, 독립 부품을 소유하는 것도 아니지만 선택적으로 “할 수 있는 것”이라면 Class Mixin으로 구현한다. 독립 객체의 소유 관계라면 HAS-A로 다시 분류한다.

**나쁜 예 — 모든 능력을 component 배열 순회로 처리**

```text
unit.components = [
  movement,
  jump,
  shield,
  poison,
  capture
];

for (const c of unit.components) {
  c.update?.(dt);
}

// 실제 jump 호출 위치를 찾으려면
// registry → component → handler를 계속 따라가야 함
```

**좋은 예 — 능력이 객체 API에 직접 드러남**

```js
const Jumpable = Base => class extends Base {
  jumpState = { power: 12 };
  jump() {
    this.setVerticalVelocity(this.jumpState.power);
  }
};

class Unit {
  velocity = { z: 0 };
  setVerticalVelocity(value) { this.velocity.z = value; }
  move() {}
}

class Flea extends mixin(Unit, Jumpable) {}

const flea = new Flea();
flea.jump();
```

이 방식의 장점은 호출부가 `unit.jump()`처럼 평평하고 직관적이라는 것이다. 능력 하나를 실행하기 위해 `components[]`를 찾고 순회하거나 중간 registry를 통과할 필요가 없다.

#### 독립 객체의 HAS-A Composition으로 재분류하는 경우

다음 조건에서 독립 객체의 소유 관계임이 확인되면 HAS-A로 분류하여 Composition을 사용한다. 단순 capability를 우회하기 위한 예외는 아니다.

- 능력 자체가 큰 상태를 가진다.
- 별도의 lifecycle이 있다.
- 런타임에 교체/탈착되어야 한다.
- 동일 capability를 여러 구현으로 갈아끼워야 한다.

**나쁜 예 — Unit이 capability 내부 구조를 직접 소유/중계**

```js
class Unit {
  constructor(jumpAbility) {
    this.jumpAbility = jumpAbility;
  }

  jump() {
    this.jumpAbility.execute(this);
  }
}
```
`Unit`이 Jump의 component 존재와 호출 방법을 알아야 하므로 상태·로직 소유권이 분산된다.

**좋은 예 — 단순 capability는 Mixin이 직접 상태와 로직을 소유**

```js
const Jumpable = Base => class extends Base {
  constructor(...args) {
    super(...args);

    this.jumpState = { power: 12, cooldown: { durationMs: 800, leftMs: 0 } };
  }

  jump() {
    if (this.jumpState.cooldown.leftMs > 0) return false;

    this.setVerticalVelocity(this.jumpState.power);
    this.jumpState.cooldown.leftMs = this.jumpState.cooldown.durationMs;
    return true;
  }

  updateJump(dt) {
    this.jumpState.cooldown.leftMs = Math.max(
      0,
      this.jumpState.cooldown.leftMs - dt
    );
  }
};

class Unit {
  velocity = { z: 0 };
  setVerticalVelocity(value) { this.velocity.z = value; }
  move() {}
}

class Flea extends mixin(Unit, Jumpable) {}

const flea = new Flea();
flea.jump();
```
점프 자체가 하나의 capability이므로 별도 `JumpAbility` component를 만들지 않는다. 점프 전용 상태와 로직은 `Jumpable` 안에 바로 둔다.

**규칙:** CAN-BE capability는 가능한 한 **자기 상태와 로직을 Class Mixin 자체에 직접 가진다.** 단순 capability 안에 또 capability용 component를 만들어 한 단계 더 감싸지 않는다.

```text
Jumpable Mixin
 ├─ jump.power
 ├─ jump.cooldown.durationMs
 ├─ jump()
 └─ updateJump()

// Jumpable 안에 JumpAbility를 또 넣지 않음
```
Mixin이 커져서 내부를 다시 component로 쪼개고 싶어질 정도라면, 우선 그 Mixin 자체가 여러 capability를 떠안고 있는지 본다. 그렇다면 **하위 composition을 추가하기보다 capability를 더 작은 Class Mixin으로 분리**한다.

**나쁜 예 — 비대해진 Mixin 안에 다시 내부 component 계층 생성**

```text
Jumpable
 ├─ JumpPhysics
 ├─ JumpCooldown
 ├─ JumpLanding
 └─ JumpEffects
```

**좋은 방향 — 독립 capability로 분리**

```text
Unit
 ├─ Jumpable
 ├─ Landable
 └─ AirControl
```
각 capability가 자기 상태와 로직을 직접 소유한다.

```text
Unit
 ├─ weapon               ← Unit이 정당하게 소유하는 HAS-A composition
 │    └─ Sword
 │
 └─ SwordTechnique Mixin ← sword 전용 CAN-BE capability
      └─ base.weapon 참조
```
이미 Host가 정당하게 소유하는 composition이 있다면 Mixin이 그것을 참조해 특수 기능을 정의할 수 있다. 이 경우 Mixin이 `weapon` 자체를 다시 소유하거나 중복 생성하지 않는다.

**나쁜 예 — 같은 하위 상태를 이중 소유**

```js
class Unit {
  constructor() {
    this.weapon = new Sword();
  }
}

const SwordTechnique = Base => class extends Base {
  constructor(...args) {
    super(...args);
    this.sword = new Sword(); // 중복 소유
  }

  parry() {
    this.sword.parry();
  }
};
```

**좋은 예 — 기존 HAS-A를 이용해 새로운 capability를 추가**

```js
class Unit {
  constructor(weapon) {
    this.weapon = weapon;
  }
}

const SwordMastery = Base => class extends Base {
  constructor(...args) {
    super(...args);
    this.swordComboStep = 0;
  }

  iaiSlash(target) {
    if (!(this.weapon instanceof Sword)) {
      throw new Error("Sword required");
    }

    const damage =
      this.weapon.getBaseDamage() * 2.5;

    this.weapon.consumeDurability(1);
    target.takeDamage(damage);

    this.swordComboStep = 0;
  }

  advanceSwordCombo() {
    this.swordComboStep =
      (this.swordComboStep + 1) % 3;
  }
};

class SwordMaster extends mixin(Unit, SwordMastery) {}

const unit = new SwordMaster(new Sword());
unit.iaiSlash(enemy);
```
`SwordMastery`는 `weapon.attack()`을 다시 감싸지 않는다. 기존 `weapon`을 재료로 사용해 **발도베기·콤보처럼 Unit에 원래 없던 capability**를 추가하고, 그 capability 전용 상태도 Mixin이 소유한다.

즉 **HAS-A의 소유권은 그대로 유지**하고, **CAN-BE는 그 소유 객체를 재료로 사용해 기존 객체에는 없던 새로운 능력·규칙·상태를 추가**한다. 단순 forwarding/wrapping만 하는 Mixin은 만들지 않는다.

**Flat API**와 함께 중요한 것은 **Single Ownership**이다. Mixin은 자신이 추가한 capability의 상태와 로직을 직접 소유한다. 기존 HAS-A 객체를 활용할 수는 있지만 그 객체의 소유권을 복제하지 않는다. Mixin이 비대해져 내부 계층이 필요해지면 먼저 capability 분리를 검토한다.

#### 결정 순서

```text
1. 본질적으로 같은 종류인가?
   → YES: IS-A → 작은 base type / 상속

2. 독립적인 객체·상태·생명주기를 소유하는가?
   → YES: HAS-A → Composition

3. 선택적으로 가질 수 있는 능력/성질인가?
   → YES: CAN-BE → Class Mixin

4. CAN-BE 자체가 단순한 capability인가?
   → YES: Class Mixin이 상태와 로직을 직접 소유
   → 내부에 같은 의미의 Ability component를 또 만들지 않음

5. Mixin이 너무 커져 내부 하위 계층이 필요해졌는가?
   → YES: 먼저 capability 자체를 더 작은 Class Mixin으로 분리
   → 내부 component nesting은 최후 수단

6. CAN-BE가 기존 HAS-A 객체를 이용하는가?
   → YES: 기존 owner의 객체를 참조해 새 capability를 정의
   → 객체 소유권은 기존 owner에 그대로 유지

7. 외부 호출은?
   → 의미 있는 Flat API로 노출
   → 같은 상태/객체의 owner는 끝까지 하나만 유지
```

<a name="capability"></a><!-- bloom-anchor -->

### 이름이 아니라 능력으로 분기 {#capability}

- [DEV-004][P0] **Capability-based Design** — 로직 분기는 유닛명·타입명·ID·맵 이름이 아니라 capability 보유 여부와 데이터로 한다. 위반 판별: `type === "..."` 또는 맵 이름 비교로 행동이 갈린다.

태그: #CapabilityBasedDesign

빈도: 매우 높음 · 나중 수정비용: 큼

특정 유닛명·타입명·ID가 로직 분기의 핵심이 되지 않게 한다.

보스·맵도 같다. 돌진·소환·단계 전환은 각각 재사용 가능한 capability로 구현하고, 보스별 구성은 능력 조합과 설정으로 표현한다. 맵 이름을 검사해 충돌·스폰을 갈라 놓지 말고 지형 데이터와 이동·스폰 규약을 사용한다. 단, 실제로 행동이 다른 경우에는 새 capability가 필요하며 모든 차이를 거대한 설정 분기로 숨기지 않는다.

**나쁜 예**

```js
if (unit.type === "shadowFlea") {
    jump();
}
```

**좋은 예**

```js
if (unit.hasCapability("jump")) {
    unit.jump();
}
```

<a name="instance"></a><!-- bloom-anchor -->

### 같은 기능도 인스턴스마다 다른 값을 가질 수 있게 {#instance}

- [DEV-005][P0] **Instance Configuration** — 같은 behavior를 쓰는 인스턴스마다 독립된 parameter를 가질 수 있어야 한다. 위반 판별: 정적 필드나 공유 객체 하나로 모든 인스턴스의 값이 강제된다.

태그: #InstanceConfiguration #ConfigOverride

빈도: 높음 · 나중 수정비용: 큼

코드 재사용이 값 공유를 의미하지 않게 한다. 같은 behavior를 사용하더라도 각 인스턴스가 독립적인 parameter를 가질 수 있어야 한다.

**나쁜 예**

```js
PoisonAttack.damage = 10;

// 모든 독 공격 유닛이
// 같은 damage를 강제로 공유
```

**좋은 예**

```js
new PoisonAttack({
  damage: 25,
  duration: 8
});
```

```text
Default Configuration
        ↓
Type Configuration
        ↓
Instance Configuration
```

<a name="dependency"></a><!-- bloom-anchor -->

### Core가 구체 기술을 직접 알지 않게 {#dependency}

- [DEV-006][P0] **Dependency Inversion** — 도메인/게임 로직은 네트워크·렌더러·저장소·프레임워크 API를 직접 호출하지 않고 교체 가능한 경계(transport 등)를 거친다. 위반 판별: 게임 로직 파일이 peer/renderer/storage API를 직접 import하거나 호출한다.

태그: #DependencyInversion #SeparationOfConcerns

빈도: 중간 · 나중 수정비용: 매우 큼

도메인/게임 로직이 특정 네트워크, 렌더러, 저장소, 프레임워크 API에 직접 종속되지 않게 한다.

**나쁜 예**

```js
game.attack(() => {
  peer.send(packet);
});
```

**좋은 예**

```js
game.attack(command);
transport.send(command);
```
`transport` 뒤 구현은 교체 가능하다.

<a name="signal"></a><!-- bloom-anchor -->

### Signal은 사건을 발생시키는 당사자가 소유 {#signal}

- [DEV-007][P0] **Signal Ownership · Observer** — "내게 이런 일이 일어났다"는 통지는 발생 주체가 소유한 public Signal로 노출하고, 발신자는 구독자를 모른다. 위반 판별: 전역 이벤트 버스에 문자열 이벤트명으로 emit하거나, 발생 주체가 점수·VFX·UI 시스템을 직접 호출한다.

태그: #SignalPattern #SignalOwnership

빈도: 높음 · 나중 수정비용: 큼

“내게 이런 일이 일어났다”는 통지는 발생 주체의 public signal로 노출한다. 발신자는 subscriber를 알지 않는다.

**나쁜 예**

```js
globalSignals.emit("unitDied", unit);

// 또는
unit.die() {
  scoreSystem.addKill(this);
  vfxSystem.spawn(this);
  ui.remove(this);
}
```

**좋은 예**

```js
class Unit {
  constructor() {
    this.onDied = new Signal();
  }

  die() {
    this.onDied.emit({
      unitId: this.id,
      position: this.position
    });
  }
}

unit.onDied.on(scoreSystem.handle);
unit.onDied.on(vfxSystem.handle);
```

| 의도                    | 방식                      |
|-------------------------|---------------------------|
| 무언가 해줘             | 직접 호출 / Command       |
| 값을 알려줘             | Query                     |
| 내게 이런 일이 일어났다 | 그 당사자가 소유한 Signal |

<a name="impact-control"></a><!-- bloom-anchor -->

### 피해·물리·행동·표현을 독립적으로 판정한다 {#impact-control}

- [DEV-036][P0] **Damage–Impulse–Action Control–Hit Reaction Separation · Poise · Super Armor** — 전투·피격·공격을 설계하거나 변경할 때 피해·물리 충격·행동 제어·피격 표현을 독립 판정하고 타격감 가이드의 공통 피격 계약을 적용한다. 작은 충격·단순 피격 연출만으로 공격을 취소하거나 무한 경직을 만들지 않으며, 강인함·행동 단계·중단 조건·재경직 보호를 병종/행동 설정으로 정의한다. 위반 판별: HP 피해나 시각 흔들림이 곧 행동 취소이고, 물리 충격 크기·행동 단계와 무관하게 공격을 중단하거나 재경직 상한이 없다.

태그: #Poise #SuperArmor #Hitstun #Interruptibility #DiminishingReturns #AdditiveAnimation

빈도: 전투·캐릭터 피격을 만드는 모든 작업 · 나중 수정비용: 매우 큼

- 구체 용어, 4개 책임의 데이터 흐름, 행동 단계, 무한 경직 방지, 멀티/롤백 및 검수 기준의 원본은 [타격감 종합 가이드 · 공통 피격 계약](impact-feel.html#impact-control)이다. 수치와 면역 범위는 게임별로 정하되 네 책임을 합치지 않는다.
- 물리적 충격을 받는 몸이 곧 행동 불능인 것은 아니다. 약한 충격은 밀리면서 공격을 계속할 수 있고, 실제 사거리·표적·시야 조건이 깨진 경우는 정상적인 공격 실패로 구분한다.
- HP/방어, 질량/넉백 저항, 강인함/슈퍼아머/CC 저항, 표현 시계는 각각 하나의 상태 소유자를 갖는다. 권위 판정은 정수 tick·고정 소수점 등의 결정론적 규칙을 쓰며, 국소 연출은 별도의 표현 시계에서 실행한다.

<a name="deterministic-math"></a><!-- bloom-anchor -->

### 브라우저가 바뀌어도 같은 판정을 재현한다 {#deterministic-math}

- [DEV-041][P0] **Deterministic Simulation · Reproducible Builds** — 권위 상태와 입력을 만드는 수치 연산은 구현과 버전을 고정한다. 브라우저마다 결과가 달라질 수 있는 함수는 GameKit 결정론 모듈을 쓴다. 위반 판별: 같은 환경의 반복 성공만으로 재현성을 판단하거나, 호스트 Math를 다시 부르는 래퍼로 끝내거나, 다른 엔진에서 실패한 검증을 생략한다.

**왜 직접 계산 구현을 관리하는가**

같은 기기와 브라우저에서 같은 입력을 반복하면 일치해도, 사용자의 브라우저 종류·버전과 자동 업데이트 시점은 게임이 통제할 수 없다. 초월 함수는 구현별로 마지막 비트가 달라질 수 있다. 그 차이가 관절 목표, 충돌 순서와 다음 틱의 판정을 바꾸며 롤백과 과거 경기 재생에서 누적된다. 함수 이름만 바꿔 내부에서 호스트 `Math.tanh`를 호출하면 원인은 그대로 남는다.

발배구 0.31.23 실경기 표본은 Chromium 156에서 일치하고 Chrome 159에서 달랐다. 진단 환경에서 같은 입력에 156의 `tanh` 반환값만 적용하자 최종 상태가 다시 일치했다. 별도 합성 경기에서는 발차기 동작의 계산 차이가 51틱째 물리 상태에 전파됐다. 이 사례의 결과표를 다른 경기에서 재사용하지 않는다.

**적용 경계와 검증**

- 초기 상태, 입력 변환, AI, 신경망 활성화, 물리 엔진에 넘기는 힘·회전, 공통 라이브러리의 간접 호출까지 추적한다. 삼각·역삼각·쌍곡·지수·로그·비정수 거듭제곱 등 구현에 따라 달라지는 연산은 고정된 알고리즘과 상수로 계산한다. 전역 Math를 교체하지 않는다. 표시 전용 카메라·효과나 명세상 결과가 고정된 기본 연산까지 일괄 치환하지 않는다.
- 물리 엔진은 배포 변형, 버전, 바이너리와 기능 플래그를 고정하고 해당 조합의 결정론 보장 범위를 확인한다. [Rapier JS/WASM](https://rapier.rs/docs/user_guides/javascript/determinism/)은 동일한 초기 조건과 생성 순서가 필요하다. [배포 설정](https://github.com/dimforge/rapier/blob/b716d375efc0201003f0cd9ef7168eee0b62c177/bindings/typescript/rapier-compat/build-rust.sh)에서 `compat`은 WASM 포함 방식을 가리킨다. 예를 들어 0.21.0의 `@dimforge/rapier3d-compat`과 `@dimforge/rapier3d-deterministic-compat`은 별개의 바이너리다. 전자의 이름만 보고 결정론을 가정하지 않는다. 엔진을 교체할 때에는 새 호환 버전을 발급하고 과거 재생에는 원래 바이너리를 사용한다. 입력, 난수 시드, 고정 틱, 순회 순서와 직렬화가 일치하는지 함께 확인한다.
- 동일한 경기의 초기 상태와 확정 입력을 다른 브라우저 종류 또는 버전에서 실행하고 중간 틱과 최종 해시를 비교한다. 특수값과 경계값, 해시가 처음 달라진 틱, 재실행한 엔진 버전을 기록한다. 수치 구현 변경은 시뮬레이션 호환성 변경으로 판정하고 과거 빌드는 당시 계약으로만 읽는다.

<a name="replay-ownership"></a><!-- bloom-anchor -->

### 리플레이 원본과 재생 책임을 구분한다 {#replay-ownership}

- [DEV-042][P0] **Single Source of Truth · Replay · Idempotency** — 리플레이 지원 게임은 GameKit 재생 규격으로 빌드별 모듈을 게시한다. 경기별 원본은 한 곳에서만 확정하고 검색 색인은 원본에서 재구성할 수 있게 한다. 결제수단 등록이나 종량제 구독이 필요한 저장소를 기본으로 사용하지 않는다. 위반 판별: 월드가 게임별 판독이나 물리 빌드를 소유하거나, 원본을 두 곳에서 독립 수정하거나, 검증되지 않은 장면을 재생한다.

- 게임은 고유한 제품 빌드, 시뮬레이션과 연산 버전, 초기 상태와 확정 입력, 명령, 검증값을 연결한다. 같은 온라인 경기는 하나의 경기 ID를 쓴다. 중도 종료와 잘린 기록을 구분한다. 테스트와 쇼케이스는 운영 수집에서 격리한다.
- 월드 재생 규격(`bloom-world/management/replay.md`)에 따라 게임은 과거 규칙과 입력 해석, 결과 검증과 그리기를 소유한다. 월드는 인증과 선택, 격리된 실행과 공통 제어를 맡는다. 원본·개인정보·운영 키를 공개 배포물에 넣지 않는다.
- 기존 무료 D1에 경기 ID, 제품 빌드와 규칙 버전, 시간, 모드, 세션 참조를 원본과 함께 관리한다. 중복 업로드가 원본을 덮어쓰지 않게 한다. 용량 제한 시에도 게임 진행과 일반 통계를 보호하고, 월드 지표의 리플레이 본문은 서버 수신 시각 기준 최대 30일까지 유지하고 [용량 정책](#storage-lifecycle)을 함께 적용한다. 만료되면 본문만 비우고 경기 결과와 세션 및 일반 통계는 유지한다. 같은 경기의 재전송으로 보존 기간을 연장하지 않는다.
- 저장 방식을 변경하기 전 무료 사용량과 별도로 구독·결제수단 등록·초과 과금 조건을 확인한다. 분리 저장을 도입하면 원본만 기록된 경우, 고아 색인, 중복과 충돌, 재시도 및 복원을 검증한다. 이관 전후 건수와 내용이 일치하는지 확인한 뒤 읽기 경로를 전환한다.

<a name="confirmed-snapshots"></a><!-- bloom-anchor -->

### 롤백 스냅샷은 정상 전진에서 만들고 일치하면 승격한다 {#confirmed-snapshots}

- [DEV-038][P0] **Rollback Netcode · B-2** — GameKit 롤백은 정상 전진에서만 절대 틱 간격으로 임시본을 만들고, 입력이 맞으면 복사·재실행 없이 확정한다. 첫 불일치 입력 직전 경계까지 보존하고 이후 임시본을 폐기한다. 실제 보정 한 번에 확정본만 최대 한 번 보충한다. 위반 판별: 저장을 위해 되감거나, 재실행 중 임시본을 만들거나, 합류용 저장을 따로 돌리거나, 과거 저장 경로를 옵션·폴백으로 되살린다.

GameKit v0.67.75부터 [중앙 확정형](#star-confirmed-snapshots)과 [P2P 롤백](#p2p-confirmed-snapshots)은 모두 B-2를 쓴다. 간격 N은 저장 위치를 정한다. 옵션을 생략해도 같은 알고리즘이 작동한다. 예측 재실행마다 저장하던 경로와 저장 주기만 맞추려고 되감던 경로는 다시 선택할 수 있게 만들지 않는다. `lockstep`은 별도 계약을 유지한다.

**경계 T는 T번 입력을 적용하기 직전의 상태다.** 시뮬레이션이 다음에 실행할 틱이 T라면 T−1번 입력까지 처리했다. 정상 전진, 승격, 실제 보정을 구분한다.

| 상황 | 처리 | 금지할 동작 |
| --- | --- | --- |
| 시작·정상 전진 | 시작 상태를 확보한다. 이후 절대 경계 `T % N === 0`에서 한 번 캡처한다. 이미 확정됐으면 확정본, 예측 중이면 임시본으로 둔다. | 방에 늦게 들어온 시점이나 저장 호출 횟수부터 주기를 다시 세지 않는다. |
| 예측과 실제 입력이 일치 | 확정 범위에 들어온 유효한 임시본을 그대로 승격한다. | 승격하려고 상태를 복사·복원·재실행하지 않는다. 비어 있는 저장 지점을 채우려고 되감지 않는다. |
| 첫 불일치 입력 D | `T > D`인 임시본만 폐기한다. `T === D`는 아직 유효하다. D 이하의 가장 가까운 유효 상태에서 다시 계산한다. | 임시본을 합류자에게 보내거나 합의된 상태 해시로 사용하지 않는다. |
| 실제 롤백 재실행 | 예측 구간에서 임시 저장 0회. 재실행이 더 새로운 유효 확정 지점을 지나면 체크섬에 필요한 지점을 우선하고, 없으면 최신 N틱 지점 하나만 보충한다. 후보가 없으면 0회다. | 여러 저장 지점을 지나도 순서대로 전부 저장하지 않는다. |
| 합류·복구 | 보관한 확정본과 그 경계부터의 입력·멤버십을 재사용한다. | 합류 전용 타이머나 두 번째 스냅샷 이력을 두지 않는다. |

**회귀 판정.** 정상 전진 중 예측과 재실행 중 예측은 모두 `predicted`일 수 있다. 첫 경우에는 정해진 경계에서 임시 캡처가 필요하다. 두 번째는 임시 캡처가 없어야 한다. 어댑터의 실제 캡처·복원 호출, 승격 경계, 최초 불일치 틱과 재실행 범위를 한 줄씩 대조한다. 손상된 임시본을 폐기하고 같은 틱에서 올바른 확정본을 보충할 수 있으므로 틱 번호만으로 중복을 판정하지 않는다. 속도·부하 비교는 [최적화 절차](#snapshot-interval-study)에 따라 별도로 실행한다.

<a name="star-confirmed-snapshots"></a><!-- bloom-anchor -->

#### 중앙 확정형 · 로컬 복원과 합류의 확정 기준 공유 {#star-confirmed-snapshots}

GameKit `multiplayer`의 `StarRollbackReplica`에서 바이트와 그래프 모두 `rollback.confirmedSnapshotIntervalTicks`를 생략하면 `min(3, inputLimits.maxBufferedTicks)`다. 선택 사항인 `rollback.checksumIntervalTicks`는 N의 양의 정수배여야 한다. `windowTicks`는 예측 거리이고 N은 정상 전진에서 캡처할 절대 경계의 간격이다. 확정본과 예측 창에 남아 있는 임시본의 메모리를 함께 계산한다.

`world.saveConfirmed()`가 돌려주는 `tick`은 `world.rollbackBaseTick`이다. 이 경계부터 명령과 입퇴장 이벤트를 재생한다. 이벤트는 `tick < world.rollbackBaseTick`일 때만 버린다. 보정으로 임시본이 폐기되면 최신 확정 경계와 저장본 사이의 차이가 N−1틱보다 클 수 있다. 간격 1에서도 실제로 반환된 틱과 서버 저널 범위를 확인한다. 같은 저장본을 다시 인코딩하는 시간은 캡처와 따로 센다.

**고정 시나리오.** 바이트·재사용 바이트·그래프 각각에서 시작 경계 7, N=3, 예측 도달 경계 16으로 시작한다. 아래 각 행은 독립된 실행이다.

| 입력과 확정 순서 | 기대 결과 |
| --- | --- |
| 정상 전진 후 예측이 모두 일치하고 16까지 확정된다. | 캡처 목록은 `[7, 9, 12, 15]`다. 15를 승격한다. 승격을 위한 복원·재실행은 0회다. |
| 12번 입장 이벤트가 먼저 바뀌고, 보정 후 16까지 일치한다. | 12는 유지하고 15는 폐기한다. 재예측에서 15를 저장하지 않는다. 합류자에게 12와 그 이후 기록을 보내고 16의 상태 해시를 비교한다. |
| 실제 보정이 9·12·15를 모두 지나 16까지 확정된다. 유효한 이전 기준은 7이다. | 체크섬 간격 6이면 12만, 설정하지 않았으면 15만 확정본으로 보충한다. 그 뒤의 예측은 저장하지 않는다. |
| 7번 입력이 바뀌어 임시본이 전부 무효가 되고, 재예측 뒤 16까지 입력이 일치한다. | 7이 여전히 합류 기준이다. 빈 지점을 채우기 위한 재실행은 0회다. 다음 정상 전진에서 새 임시본을 확보한다. |

[멀티플레이 계약](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/multiplayer/README.md) · [구현](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/multiplayer/star-rollback.js) · [고정 시나리오](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/multiplayer/tests/star-rollback.e2e.mjs)

<a name="p2p-confirmed-snapshots"></a><!-- bloom-anchor -->

#### P2P 롤백 · 확정된 공통 보관점에서 검증과 복구 {#p2p-confirmed-snapshots}

`rollback` 모듈의 `createSession`·`createRoomSession`에서 `profile.mode === 'rollback'`이면 B-2를 쓴다. `profile.confirmedSnapshotIntervalTicks`의 기본값은 `min(3, stateHistorySize)` 이하에서 `checksumInterval`을 나누어떨어지게 하는 가장 큰 양의 정수다. 예를 들어 이력 크기가 충분하고 체크섬 간격이 8이면 기본값은 2다. 1부터 `stateHistorySize`까지 직접 지정할 수 있다. 모든 피어가 SDK 버전과 두 간격을 맞춘다. `lockstep`에는 이 옵션을 넣지 않는다.

- **절대 경계.** 방 세대의 시작 오프셋을 포함해 `(세대 내 틱 + 시작 오프셋) % N === 0`에서 정상 전진 중 저장한다. 체크섬 주기마다 별도로 캡처하지 않는다. 실제 보정에서는 최신 확정 체크섬 경계 이하의 N틱 지점을 우선해 최대 한 번 보충한다. 더 새로운 유효 후보가 없으면 최신 확정 N틱 지점을 검토한다.
- **체크섬과 복구.** 임시본은 제외한다. 피어가 함께 보관한 확정 지점을 확인하고 필요하면 보관 목록을 비트맵으로 교환해 공통 경계를 찾는다. 공통점이 없으면 검증을 보류하고 `checkpoint-deferred`를 진단한다. 합류·재동기화는 유효한 이전 확정본과 그 뒤의 입력으로 목표 상태를 재현한다.
- **게임과 표시.** `restoredFrom`은 실제로 불러온 경계이고 `from`은 결과가 달라질 수 있는 첫 틱이다. 예컨대 45에서 복원해 47번 입력을 정정하면 45·46번도 다시 계산하되 이미 소비한 효과·통계·보상은 유지한다. `maintenance`로 표시된 앞부분도 게임 규칙은 실행한다. 저장만을 위한 롤백을 허용하는 플래그가 아니다.
- **명시적 작업.** 과거 해시 조회, 내보내기, 복구 전 백업과 후보 검증, 리플레이 절단점의 상태 구성은 자동 저장과 분리해 계측한다. 이 작업을 매 프레임 호출하지 않는다. 실패한 복구 후 기존 상태와 이력이 유지되는지도 확인한다.

[GameKit P2P 사용 예제](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/README.md) · [복구 계약](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/CONTRACT.md) · [저장·복구 고정 시나리오](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/tests/confirmed-interval.e2e.mjs)

<a name="simulation-off-main-thread"></a><!-- bloom-anchor -->

### 권위 시뮬레이션은 Worker에서 실행하고 Main은 입력·표현만 맡는다 {#simulation-off-main-thread}

- [DEV-039][P0] **Simulation Off Main Thread · Load Isolation** — GameKit으로 개발하는 게임의 권위 시뮬레이션(게임 규칙·물리·AI·롤백·상태 갱신)은 싱글/멀티와 무관하게 Worker에서 실행하고, Main은 입력·렌더·UI·오디오·보간만 담당해 시뮬레이션 부하가 렌더링과 입력 반응성에 전파되지 않게 한다. 게임 규칙은 싱글과 멀티에서 동일한 원본(SSOT)을 쓰고, 전송 어댑터는 SAB → Transferable → inline 순서로 선택하며 inline은 실행 환경 폴백이지 동등한 선택지가 아니고 강등 사실은 진단에 기록하며, 진단 기록이 있는 환경 폴백은 예외 절차 대상이 아니다. GameKit을 쓰지 않는 목업·장난감 단계에서는 이 규칙을 요구하지 않으며, GameKit 기반 개발로 넘어가는 시점부터 적용한다. 예외는 기본 허용하지 않으며, 의도적으로 Main 실행을 선택하려면 왜 Worker가 불가하거나 과한지·측정된 시뮬레이션 부하·규칙 SSOT와 Worker 전환 가능 경계 유지 여부·전환 조건과 시점을 선제 보고해 사용자 허용을 받고, 허용 기록은 해당 PR이나 게임 아키텍처 문서에 남긴다. 위반 판별: GameKit 기반 게임의 권위 시뮬레이션을 의도적으로 Main에서 실행하는데 사용자 허용 기록이 없거나, 측정 기록만으로 예외를 자동 허용했거나, 싱글 전용 규칙 복사본이나 멀티 전용 판정이 있거나, 쓸 수 있는 상위 어댑터를 건너뛰고 하위 어댑터를 명시 선택했거나, inline 강등이 진단 기록 없이 일어났다.

태그: #LoadIsolation #WorkerSimulation #SharedArrayBuffer #Transferable

빈도: GameKit 기반 게임을 만들거나 시뮬레이션 실행 장소를 정하는 모든 작업 · 나중 수정비용: 매우 큼

**목적은 Worker 자체가 아니라 부하 비전파다.** 시뮬레이션 틱이 무거워지는 순간 렌더 프레임과 입력 반응이 함께 무너지면, 콘텐츠가 늘수록 체감 품질이 구조적으로 나빠진다. 실행 장소를 처음부터 분리하면 틱 부하가 커져도 Main의 프레임·입력 경로는 그 영향을 받지 않는다. 실행 장소는 나중에 바꾸려면 상태 소유권·직렬화 경계·입력 경로를 다시 설계해야 하므로 P0다.

| 장소 | 담당 |
| --- | --- |
| Worker | 게임 규칙·물리·AI·롤백·권위 상태 갱신 |
| Main | 입력 수집·렌더·UI·오디오·보간 |

- **적용 시점.** GameKit을 이용해 개발할 때의 필수 조건이다. GameKit을 쓰지 않는 목업·장난감 단계에서는 요구하지 않는다. 그 단계에서 요구하면 바로 붙일 수 없는 구조를 먼저 만들게 되어 오버헤드가 커진다. GameKit 기반 개발로 넘어가는 시점부터 적용하며, 그 시점에 실행 장소를 이 규칙대로 잡는다.
- **싱글/멀티 동일 원본.** 싱글플레이도 같은 규칙 원본을 Worker에서 실행한다. 싱글 전용 규칙 복사본이나 멀티 전용 판정을 만들지 않는다. AI 상대·리플레이·검증도 같은 규칙을 쓴다.
- **어댑터 순서와 inline의 지위.** 전송 어댑터는 SAB(SharedArrayBuffer) → Transferable → inline 순서로 선택한다. inline은 Worker를 쓸 수 없는 실행 환경의 폴백이지 동등한 선택지가 아니다. 같은 규칙 원본을 Main에서 실행하는 것이며, 별도 규칙을 만들지 않는다. 강등이 일어나면 실행 모드를 진단 화면·로그 등에서 확인할 수 있게 기록한다. 조용한 강등은 위반이며, 진단 기록이 있는 환경 폴백은 예외 절차(선제 보고·사용자 허용) 대상이 아니다.
- **예외는 선제 보고와 사용자 허용이 필요하다.** 측정 기록만으로 자동 허용되는 opt-out은 없다. 의도적으로 Main 실행을 선택하려면 구현 전에 다음을 보고해 사용자 허용을 받고, 허용 기록은 해당 PR이나 게임 아키텍처 문서에 남긴다: 왜 Worker가 불가하거나 과한지, 측정된 시뮬레이션 부하, 규칙 SSOT와 Worker로 옮길 수 있는 경계(DOM·렌더러 직접 참조 없음 등) 유지 여부, 전환 조건과 시점. 허용 기록이 없는 의도적 Main 실행은 위반이다.
- **관계.** [DEV-006](#dependency)은 의존 방향, AI-012는 틱 주기 소유, [DEV-038](#confirmed-snapshots)은 롤백 스냅샷 정책을 정하고, 이 규칙은 실행 장소와 부하 비전파를 정한다. 알고리즘 레퍼런스 A049(작업을 메인에서 쪼개기)는 스냅샷 같은 일회성 큰 작업의 분할 기법이며 권위 시뮬레이션을 Main에 두는 근거가 되지 않는다. A032의 한 스레드 운용 기록은 당시 측정 증거이며 현재 실행 장소 기준은 이 규칙이다.

대표 사례: [장기모리 architecture.md](https://github.com/byh-playground/bloom-janggimori/blob/main/docs/architecture.md) (소유권·어댑터·메인 책임 선언) · [곡갱이.io simulation-runtime.js](https://github.com/byh-playground/bloom-pickaxe/blob/main/src/online/simulation-runtime.js) (싱글/멀티 같은 규칙 원본) · [GameKit simulation-host](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/simulation-host/README.md) (SAB → Transferable → inline 자동 선택)

<a name="p1"></a><!-- bloom-anchor -->

## P1 — 자주 발생하는 개발 작업 {#p1}

기능을 추가하거나 버그를 고칠 때 반복적으로 마주치는 규칙들이다. 구조 전체를 뒤엎을 정도는 아니어도, 지키지 않으면 매 수정의 비용이 커진다.

<a name="cqs"></a><!-- bloom-anchor -->

### 읽기와 쓰기를 분리 {#cqs}

- [DEV-008][P1] **CQS (Command-Query Separation)** — 값을 읽는 함수는 상태를 바꾸지 않는다. 위반 판별: get*/is* 함수 안에 대입이나 재계산 호출이 있다.

태그: #CommandQuerySeparation

빈도: 매우 높음 · 나중 수정비용: 중간

**나쁜 예**

```js
getHp() {
  this.recalculateBuffs();
  return this.hp;
}
```

**좋은 예**

```js
getHp() {
  return this.hp;
}

refreshBuffs() {
  ...
}
```

<a name="encapsulation"></a><!-- bloom-anchor -->

### 내부 자료구조를 외부에서 직접 만지지 않기 {#encapsulation}

- [DEV-009][P1] **Encapsulation** — 외부에서 다른 객체의 내부 자료구조를 직접 조작하지 않고 의미 있는 메서드를 거친다. 위반 판별: 다른 객체의 Map/Array 필드를 외부에서 직접 add/delete한다.

태그: #Encapsulation

빈도: 매우 높음 · 나중 수정비용: 중간

**나쁜 예**

```js
combat.units.delete(id);
```

**좋은 예**

```js
combat.removeUnit(id);
```

<a name="semantic"></a><!-- bloom-anchor -->

### 구현 방법이 아니라 의미를 API로 표현 {#semantic}

- [DEV-010][P1] **Semantic API · Intention-Revealing Name** — API 이름은 구현 방법이 아니라 도메인 의미를 나타낸다. 위반 판별: 함수 이름에 자료구조나 알고리즘 단계(updateArrayAndCalculate…)가 들어 있다.

태그: #SemanticAPI

빈도: 매우 높음 · 나중 수정비용: 중간

**나쁜 예**

```text
updateArrayAndCalculateValue(...)
```

**좋은 예**

```text
applyDamage(target, payload)
```

<a name="service-http"></a><!-- bloom-anchor -->

### 관리·서비스 HTTP API와 비동기 변경 {#service-http}

- [DEV-040][P1] **REST · Safe Methods · Idempotency** — 관리·서비스 HTTP API는 리소스와 메서드로 설계한다. 비동기 변경은 상태 조회 주소를 반환하고, 웹훅이 있는 서비스는 이를 검증해 변경을 확정한다. 조회는 읽기 전용이다. 위반 판별: 상태 조회가 병합을 실행하거나, 중복 이벤트가 변경을 반복하거나, 브라우저를 닫으면 처리가 멈춘다.

게임의 실시간 입력·동기화·롤백 프로토콜은 적용 범위에서 제외한다. OAuth 로그인과 콜백은 인증 프로토콜이 정한 경로를 따른다.

1. **리소스와 메서드.** URL에는 도메인 명사를 사용한다. 목록·상세·상태 조회는 `GET`, 새 요청은 컬렉션에 `POST`, 세션 종료는 `DELETE /api/session`으로 표현한다. 클라이언트와 서버를 함께 이관하고 이전 동작형 경로·별칭·폴백을 제거한다.
2. **비동기 변경.** 요청을 수락하면 `202 Accepted`와 `Location`에 상태 리소스 주소를 반환한다. 응답 본문에는 요청 ID와 상태를 담는다. 요청자·작업·내용을 구분하는 멱등성 기준으로 재전송과 동시 요청이 같은 변경을 두 번 만들지 않게 한다. 수락한 요청의 식별자와 같은 상태 조회 주소를 다시 돌려준다. 같은 식별자로 다른 내용을 제출하면 충돌로 거부한다.
3. **읽기 전용 조회.** `GET`은 조회 권한으로 현재 상태만 읽는다. 변경 요청 생성·재처리·웹훅 재전송·병합을 실행하지 않는다. 화면이 보일 때만 대기 간격을 늘리며 한 번에 하나씩 조회한다. 화면 복귀 시 즉시 재확인하고 완료·실패·충돌·종료·취소 또는 횟수·시간 상한에 도달하면 멈춘다.
4. **웹훅 전담.** 웹훅을 지원하는 서비스에서는 서명과 발신 대상·이벤트 종류·작업 식별자를 검증한다. 병합은 웹훅 처리 경로에서만 수행한다. 병합 직전 원본 저장소에서 권한·변경 파일·기준 커밋·대상 커밋과 필수 검사 결과를 다시 확인한다. 중복·역순·지연 이벤트가 완료 상태를 되돌리거나 다른 커밋을 병합하지 못하게 한다.
5. **누락 복구.** 브라우저가 닫혀도 서버가 누락·전송 실패를 탐지하고, 재전송이나 신뢰한 원본 이벤트 재조회로 동일한 검증 경로에 다시 전달한다. 복구 작업이 직접 병합하거나 외부에서 인증되지 않은 이벤트를 받아들이지 않는다. 재시도에는 간격과 상한을 두고 복구되지 않은 건을 운영자에게 드러낸다.
6. **오류 계약.** 실패 원인에 맞는 HTTP 상태와 [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)의 `application/problem+json` 형식을 사용한다. `type`, `title`, `status`를 일관되게 반환하고 필요한 경우 `detail`에 안전한 조치를 적는다. 토큰·개인키·내부 스택을 노출하지 않는다. 상태 조회가 성공하면 요청한 작업이 실패한 경우에도 조회 응답과 작업 상태를 구분한다.

**적용 예시**

월드에서 `POST /api/lifecycle-changes`로 등급 변경을 접수하면 `Location: /api/lifecycle-changes/32`를 반환한다. 관리 화면은 그 주소를 `GET`으로 조회한다. 관리자가 탭을 닫아도 웹훅이 검사를 확인하고 한 번만 병합한다. 이력 복원은 과거 요청을 삭제하지 않고 별도의 변경 요청으로 접수한다.

**검증 기준**

조회 반복 중 쓰기 0건, 동일 요청·웹훅 재전송 시 변경 1건, 서명 오류·검사 실패·기준 변경 시 병합 0건, 웹훅 누락 후 복구·탭 종료 시 서버 처리, 숨김·복귀·종료 시 조회 제어를 각각 확인한다.

참고 문서 · [HTTP 메서드와 응답 의미](https://www.rfc-editor.org/rfc/rfc9110.html) · [GitHub 웹훅 검증](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) · [웹훅 전송 실패 처리](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/handling-failed-webhook-deliveries)

<a name="locality"></a><!-- bloom-anchor -->

### 기능 하나의 변경은 가능한 적은 위치에서 끝내기 {#locality}

- [DEV-011][P1] **Locality of Change · Open-Closed** — 기능 하나를 추가·변경할 때 수정 위치를 최소로 하고, 새 capability는 구현 + 등록으로 끝낸다. 위반 판별: 기능 하나를 추가하려고 3개 이상 파일의 switch/if 분기를 고친다.

태그: #LocalityOfChange

빈도: 높음 · 나중 수정비용: 중간~큼

**나쁜 예**

```text
// 새 능력 추가 시
Unit.js
Combat.js
UI.js
AI.js
Renderer.js
Network.js

// 6곳 switch 수정
```

**좋은 예**

```js
// 새 capability 구현 + 등록
abilities.register(
  "burrow",
  new BurrowAbility(...)
);
```

<a name="srp"></a><!-- bloom-anchor -->

### 변경 이유가 다른 코드는 분리 {#srp}

- [DEV-012][P1] **SRP · High Cohesion / Low Coupling** — 변경 이유가 다른 코드(판정·VFX·사운드·네트워크)는 한 함수에 섞지 않고 각자 책임에서 반응한다. 위반 판별: 한 함수가 게임 판정과 표현·전송 호출을 함께 가진다.

태그: #SingleResponsibilityPrinciple #HighCohesionLowCoupling

빈도: 높음 · 나중 수정비용: 중간

**나쁜 예**

```js
attack() {
  calculateDamage();
  drawMuzzleFlash();
  playSound();
  sendNetworkPacket();
}
```

**좋은 예**

```js
attack() {
  return combat.resolveAttack(...);
}

// VFX/Sound/Network는
// 각자 자기 책임에서 반응
```

<a name="data-driven"></a><!-- bloom-anchor -->

### Behavior는 코드, Parameters는 데이터 {#data-driven}

- [DEV-013][P1] **Data-Driven Design** — behavior는 코드로, 그 behavior의 수치(시간·거리·개수)는 설정 데이터로 둔다. 설정에 없는 독립 행동을 임의 플래그로 흉내 내지 않는다. 위반 판별: 타입별 if문 안에 수치 상수가 박혀 있다.

태그: #DataDrivenDesign

같은 돌진 행동의 경고 시간·거리, 같은 지형 생성기의 주파수·통로 폭처럼 **값이 다른 부분**은 설정으로 둔다. 설정에 없는 독립 행동까지 임의 플래그로 흉내 내지는 않는다.

```js
// 개념 예시. 특정 런타임 API나 공통 기본값을 강제하지 않는다.
const encounter = {
  boss: {
    capabilities: ["charge", "summon"],
    charge: { warning: { duration: 0.8 }, travel: { distance: 12 } },
    summon: { capacity: 3 }
  },
  map: {
    generator: { id: "island", version: "1" },
    terrain: { noise: { frequency: 0.03 } },
    traversal: { minimumWidth: 3 },
    spawn: { safeRadius: 5 }
  }
};
```
예시 단위는 시간=초, 거리=프로젝트 월드 단위다. 보스의 능력 상태와 지형 생성 결과는 각 owner가 소유한다. 실제 STAT은 [STAT 사전과 활성 게임 프로필](stats.html), 지형 설정·결정론은 [지형 생성 규약](../algorithms/terrain-generation.html)을 따른다.

빈도: 높음 · 나중 수정비용: 중간

**나쁜 예**

```js
if (type === "A") damage = 10;
if (type === "B") damage = 25;
```

**좋은 예**

```js
const config = {
  A: { damage: 10 },
  B: { damage: 25 }
};
```

<a name="lifecycle"></a><!-- bloom-anchor -->

### 생성·활성·종료·정리를 명확히 {#lifecycle}

- [DEV-014][P1] **Lifecycle · Dispose Pattern** — 객체·효과는 생성·활성·종료·정리 단계를 명시하고, dispose에서 타이머·구독·registry 참조를 모두 해제한다. 위반 판별: active=false만 바꾸고 구독·타이머가 남아 있다.

태그: #Lifecycle

빈도: 중간 · 나중 수정비용: 중간

**나쁜 예**

```js
effect.active = false;
// 구독/타이머/참조는 남아 있음
```

**좋은 예**

```js
effect.dispose();
// timer 해제
// signal unsubscribe
// registry 제거
```

<a name="exception"></a><!-- bloom-anchor -->

### 예외는 원본 그대로 올린다 {#exception}

- [DEV-027][P1] **Fail Fast · Preserve the Original Exception** — 발생한 예외는 원본 그대로 호출 스택 위로 올리고, 새 Error로 감싸 던지거나 이벤트·콜백에 문자열로 바꿔 알리거나 삼키지 않는다. 새 예외는 내 로직이 직접 오류 조건을 판정한 경우에만 던지고, catch는 그 자리에서 실제로 복구할 수 있을 때만 쓴다. 위반 판별: catch나 이벤트 처리에서 원본 예외 대신 `new Error(...)`를 만들어 올렸거나, 원본의 이름·메시지·스택이 최상위 로그에 남지 않는다.

태그: #FailFast #ExceptionTransparency #PreserveStackTrace

빈도: 높음 · 나중 수정비용: 중간

예외의 이름·메시지·스택은 원인을 찾는 유일한 단서다. 호출 스택 중간에서 새 `Error`로 감싸면 스택이 감싼 지점의 것으로 바뀌어 "어디서 잡았는지"만 남고 "무엇이 던졌는지"는 사라진다. 로그에는 감싼 메시지(`fatal` 같은 이름)만 보이고, 그 뒤에 원본이 다시 올라와도 이미 실패 처리가 끝나 있으면 조용히 버려진다.

| 상황 | 하는 일 |
| --- | --- |
| 호출한 코드가 예외를 던졌고 그 자리에서 복구할 수 없다 | 잡지 않는다. 그대로 올라가게 둔다(정리는 `finally`) |
| 그 자리에서 실제로 복구할 수 있다 | 잡아서 복구한다. 복구했으면 예외는 끝난 것이다 |
| 내 로직이 오류 조건을 직접 판정했다(잘못된 입력·깨진 불변식) | 새 오류를 던진다. 이때만 새 `Error`를 만든다 |
| 이벤트·콜백으로 실패를 알려야 한다 | 원본 예외 객체를 그대로 넘기고, 받는 쪽이 문자열로 바꿔 새 오류를 만들지 않는다 |

**나쁜 예**

```js
// 단계가 던진 예외를 다시 던지기 전에 이벤트로 알린다
catch (error) {
  this.onEvent({ type: 'fatal', error });
  throw error;
}
// 받는 쪽: 이벤트를 받자마자 문자열로 바꿔 먼저 실패 처리한다 → 뒤따라 올라온 원본은 `if (failed) return`에서 버려진다
onEvent(event) {
  if (event.type === 'fatal') fail(new Error(event.reason || event.type)); // 로그에는 "Error: fatal"만 남는다
}
```

**좋은 예**

```js
// 받는 쪽은 감싸지 않는다. 원본이 던져지는 경로가 있으면 그 예외가 최상위 로그에 이름·메시지·스택 그대로 남는다.
onEvent(event) {
  if (event.type === 'desync-unrecoverable') fail(new Error(event.reason)); // 던져진 예외가 없어 내 로직이 직접 만든 오류
}
```

`cause`로 원본을 붙여 감싸는 것도 같은 규칙으로 막는다. 감싼 스택이 로그의 맨 앞에 오기 때문이다. 사례: 도장깨기 경기 중 단계 예외가 `Error: fatal`로 감싸져 원인을 알 수 없었다(bloom-takraw v0.15.9에서 감싸기를 제거).

<a name="preload"></a><!-- bloom-anchor -->

### 플레이 중 처음 쓰는 순간에 로드하지 않는다 {#preload}

- [DEV-032][P1] **Preload Before Play · No In-game First-use Load** — 플레이 중 처음 쓰이는 순간에 셰이더 프로그램 컴파일·링크, 텍스처 GPU 업로드, 오디오 디코딩, GPU 자원(렌더 타깃·복사 텍스처) 할당이 일어나지 않게 한다. 플레이에 쓰이는 것은 로딩 단계에서 실제 사용 상태(조명·그림자·안개·톤 매핑 등 변종 키가 같은 조건)로 미리 컴파일·업로드·할당하고, 플레이 중 재질의 define을 바꿔 재컴파일이 일어나게 하지 않고 uniform으로 바꾼다. 화면 크기 변경 같은 플레이 밖 동작의 재할당은 예외다. 변경이 경기 중 컴파일·업로드를 만들 수 있으면 왜 만들지 않는지(예: 새 재질이 미리 준비 목록에 들어가는 위치)를 코드로 PR에 적고, 게임에 이미 있는 진단 수단으로 한 번 읽을 수 있을 때만 실제 횟수를 덧붙인다. 반복 측정은 요청받았을 때만 한다. 위반 판별: 로딩 완료 이후 플레이 중에 새 셰이더 프로그램이 컴파일되거나(렌더러의 프로그램 목록이 늘거나 `linkProgram` 호출이 생긴다), 새 이펙트의 첫 사용 프레임이 이후 프레임보다 눈에 띄게 길다.

태그: #PreloadBeforePlay #NoInGameLoad #ShaderWarmup #FirstUseHitch

빈도: 높음 · 나중 수정비용: 중간

셰이더 컴파일·링크, 텍스처 GPU 업로드, 오디오 디코딩, 렌더 타깃 할당은 한 번 일어나는 큰 동기 작업이다. 플레이 중 처음 쓰이는 순간에 일어나면 그 프레임 하나가 길어지고, 이후 프레임은 정상이라 평균 프레임 시간에는 거의 드러나지 않는다. 성능을 평균으로만 재면 통과하고, 기기에서 첫 사용 때만 끊기는 문제는 놓친다.

| 자원 | 로딩 단계에서 하는 일 |
| --- | --- |
| 셰이더 프로그램 | 실제 사용 상태(조명 수·그림자·안개·톤 매핑·클리핑 등 프로그램 변종 키가 같은 조건)의 장면·카메라로 컴파일한다. 변종 키가 다르면 같은 재질이어도 다시 컴파일된다 |
| 후처리 패스 | 패스의 재질과 렌더 타깃을 로딩 때 만들고, 처음 켜지는 때에 새로 만들지 않는다 |
| 텍스처·오디오 | GPU 업로드와 디코딩을 로딩 때 끝낸다 |
| 복사 텍스처·렌더 타깃 | 로딩 때 생성하고 플레이 중에는 재사용한다 |
| 재질 define | 플레이 중 바꾸면 재컴파일된다. 켜고 끄는 값은 uniform으로 둔다 |

예외는 화면 크기 변경처럼 플레이 밖에서 사용자가 일으키는 동작의 재할당이다.

**나쁜 예**

```js
// 쇼크웨이브 패스의 셰이더가 경기 중 첫 접촉 때 renderer.render 안에서 처음 컴파일된다
onFirstContact() {
  this.shockwavePass.enabled = true; // 다음 render에서 컴파일·링크 + 복사 텍스처 할당
}
```

**좋은 예**

```js
// 로딩 단계: 패스를 켠 상태로 미리 컴파일하고 복사 텍스처도 미리 만든다
async load() {
  this.shockwavePass.enabled = true;
  await renderer.compileAsync(scene, camera); // 실제 조명·그림자·안개 조건 그대로
  this.shockwavePass.enabled = false;
  this.copyTexture = new THREE.WebGLRenderTarget(width, height); // 플레이 중에는 재사용
}
onFirstContact() {
  this.shockwavePass.enabled = true; // 켜는 값만 바꾼다. 새 컴파일 없음
  this.shockwavePass.uniforms.strength.value = 1; // define이 아니라 uniform
}
```

확인 방법은 새 재질·후처리·입자를 넣는 PR마다 아래 두 가지를 먼저 코드로 따져 PR 본문에 적는 것이다. 새 재질이 미리 준비 목록에 들어가는 위치, 플레이 중 define이 바뀌지 않는다는 점, 복사 텍스처·렌더 타깃이 로딩 때 만들어진다는 점을 코드 줄로 가리킨다. 아래 값을 게임의 진단 수단으로 한 번 읽을 수 있으면 실제 횟수로 덧붙이고(의무 아님), 첫 사용 프레임 시간 비교 같은 반복 측정은 요청받았을 때만 한다. 코드로 판단이 안 되면 먼저 그렇게 말하고 동의를 받는다. 보고에는 "코드로 판단, 미측정"과 "측정함"을 구분한다.

- **로딩 완료 이후 플레이 중 새 프로그램 컴파일 0회.** 읽을 수 있을 때 렌더러의 프로그램 목록(three.js의 `renderer.info.programs.length`)이 로딩 완료 시점과 플레이 중 이펙트를 모두 한 번씩 쓴 뒤에 같은지, 또는 `linkProgram` 호출 횟수가 늘지 않는지 본다.
- **첫 사용 프레임 시간.** 요청받았을 때 이펙트를 처음 쓰는 프레임과 이후 프레임의 시간을 비교한다. 평균 프레임 시간만으로 통과시키지 않는다. 평균은 첫 사용 프레임 하나를 가린다.

이 확인은 영구 성능 시험으로 넣지 않는다. 게임의 영구 회귀 시험은 고정 시나리오 E2E만 두고([PM-009](project-management.md#verification-policy)), 성능·프레임 시간을 재는 로직은 머지 전 검사에 넣지 않는다([PM-014](project-management.md#verification-policy)). 기능 검증과 성능 검증을 구분하는 이유는 [AI-012](ai-development.md#simulation-cadence)와 같다.

사례: bloom-takraw 0.17.4에서 화면 왜곡 쇼크웨이브 후처리 패스를 넣으면서 그 셰이더가 경기 중 첫 접촉 때 처음 컴파일되게 두었고, 성능은 평균 프레임 시간만 재서 첫 사용 프레임은 보지 않은 채 통과시켰다. 이후 휴대폰에서 렉이 제보됐다. 원인은 조사 중이며 이 컴파일이 주원인인지는 아직 확정되지 않았다.

<a name="draw-call-visibility"></a><!-- bloom-anchor -->

### 렌더 제출량(드로우콜)을 언제든 읽을 수 있게 한다 {#draw-call-visibility}

- [DEV-033][P1] **Draw Call Visibility · Submission Count First** — 실행 중인 게임에서 프레임당 렌더 제출량(드로우콜 수, 가능하면 셰이더 프로그램 수·텍스처 수·삼각형 수)을 디버그 수단으로 언제든 읽을 수 있게 유지한다. 새 재질·메시·입자·후처리·UI 레이어나 배칭 조건처럼 렌더 경로에 영향을 주는 변경은 새 물체가 어느 묶음(인스턴스·병합·배치)에 들어가고 왜 드로우콜이 늘지 않는지(또는 얼마나 느는지)를 코드로 PR 본문에 적는다. 같은 진단 수단으로 대표 장면의 전후 값을 한 번 읽을 수 있을 때만 덧붙이고 의무는 아니며, 반복 측정·분포·프레임 시간·전용 하네스는 요청받았을 때만 한다. 정적 분석으로 판단이 안 되면 먼저 그렇게 말하고 동의를 받는다. 보고에는 "코드로 판단, 미측정"과 "측정함"을 구분해 적는다. 성능 문제를 조사할 때는 원인을 추측하기 전에 제출량을 먼저 읽고 개편 전 값과 비교한다. 드로우콜을 줄이는 구현은 공통 모듈(bloom-gamekit)의 수단을 쓰고 게임마다 새로 만들지 않는다. 위반 판별: 실행 중인 게임에서 드로우콜 수를 읽을 방법이 없거나, 렌더 변경 PR에 묶음 위치·증감의 코드 근거가 없거나, 성능 문제 보고에 제출량 수치 없이 원인이 단정돼 있다.

태그: #DrawCallVisibility #SubmissionCountFirst #RenderStats #PerfTriage

빈도: 높음 · 나중 수정비용: 중간

드로우콜을 줄이는 기법(배칭·인스턴싱·텍스처 아틀라스)은 공통 모듈에 이미 있다. 이 규칙은 그 기법을 다시 쓰라는 것이 아니라, **렌더가 느려졌을 때 제출량부터 읽어 원인 범위를 좁힐 수 있게** 하는 규칙이다. 제출량을 읽을 수 없으면 "후처리 때문일 것이다", "그림자 때문일 것이다" 같은 추측으로 조사가 시작되고, 틀린 쪽을 먼저 고친다. 렌더 제출량은 프레임 시간과 달리 같은 장면이면 기기와 무관하게 거의 같게 재현되는 숫자라서 개발 PC에서 읽은 값을 제보 기기의 증상과 맞대 볼 수 있다.

| 읽을 값 | three.js | bloom-gamekit |
| --- | --- | --- |
| 드로우콜 수 | `renderer.info.render.calls` | `WebGLDevice.stats.drawCalls`(프레임 값, `beginFrame()`에서 초기화), 메시 경로는 `context.stats().mesh.draws` |
| 삼각형 수 | `renderer.info.render.triangles` | `WebGLDevice.stats.vertices`(인스턴스를 포함한 제출 정점 수) |
| 셰이더 프로그램 수 | `renderer.info.programs.length` | `WebGLDevice.stats.pipelineCount` |
| 텍스처 수 | `renderer.info.memory.textures` | `WebGLDevice.stats.textureCount` |
| 배칭이 끊긴 이유 | 없음. 재질·텍스처·블렌딩 상태가 다른 경계를 직접 센다 | `context.stats().mesh.flushReasons`, `drawDispatchReasons` |

- three.js의 `renderer.info.render`는 `render()` 호출마다 초기화된다. 후처리처럼 한 프레임에 `render()`를 여러 번 부르면 마지막 패스만 남으므로, `renderer.info.autoReset = false`로 두고 프레임 시작에서 `renderer.info.reset()`을 직접 부른다.
- 자체 2D 렌더러라면 `draw` 호출 한 곳에 제출 횟수 카운터를 두고 프레임 시작에 0으로 만든다. 게임마다 새 렌더러를 만들기 전에 공통 모듈의 장치·컨텍스트 통계를 쓴다([AI-021](ai-development.md#module-first)).
- 같은 프레임의 CPU 단계 시간과 함께 보관하려면 debug-tools의 `FrameMetrics` 카운터에 등록한다. 오류 진단 복사(`DiagnosticRing`·`copyDiagnostic`)에 이 숫자를 한 줄 넣어 두면 제보 기기에서도 읽을 수 있다.
- 이 숫자는 제출 횟수이지 GPU 시간이 아니다. 드로우콜 수만으로 GPU 비용을 판정하지 않는다([A064](../algorithms/index.html) Render Batching의 주의).

**대표 장면.** 아래 세 가지를 고정된 장면(`?debug=1&scene=…` 같은 주소 장면이 있으면 그것)으로 읽는다.

1. 가장 무거운 장면(유닛·이펙트·UI가 최대로 겹치는 때).
2. 가장 흔한 장면(평소 플레이 화면).
3. 이번에 바꾼 요소가 화면에 처음 나오는 장면.

**수치가 늘었을 때 보는 순서.**

1. 배치가 깨졌는가. 재질·텍스처·셰이더·블렌딩 상태가 객체마다 달라졌는지, 같은 재질을 인스턴스 하나로 묶지 못했는지 본다(gamekit이면 `flushReasons`).
2. 투명·정렬 때문에 끊겼는가. 반투명 객체의 그리기 순서가 서로 다른 재질을 번갈아 오가는지 본다.
3. 패스가 늘었는가. 후처리 패스, 그림자 맵, 렌더 타깃 전환, 화면 복사가 프레임마다 몇 번인지 센다. 패스 하나는 화면 크기만큼의 픽셀 비용을 더하므로 드로우콜이 거의 그대로여도 느려질 수 있다.

제출량이 그대로인데 느리면 정점·픽셀(fill) 비용이나 처음 쓰는 순간의 로드([DEV-032](#preload))를 의심한다. 제출량이 같다는 것은 제출 횟수가 원인이 아니라는 뜻이지, 렌더가 원인이 아니라는 뜻이 아니다.

**PR에 적는 모양.** 기본은 코드 근거 한 줄이다. 새 물체가 들어가는 묶음과 드로우콜이 늘지 않는(또는 느는) 이유를 적는다. 예: `새 이펙트 입자는 기존 이펙트 InstancedMesh(effects.js)의 인스턴스로 들어가 드로우콜 변화 없음. 코드로 판단, 미측정`. 위 수단으로 한 번 읽을 수 있으면 읽은 값을 덧붙인다(의무 아님). 예: `측정함: 대표 장면 3곳 드로우콜 41→42, 프로그램 12→13, 삼각형 변화 없음`. 반복 측정·분포·프레임 시간·전용 하네스는 요청받았을 때만 하고, 정적 분석으로 판단이 안 되면 먼저 그렇게 말하고 동의를 받는다.

이 확인에서 드로우콜 수 상한을 영구 시험이나 합격 기준으로 넣지 않는다. 게임의 영구 회귀 시험은 고정 시나리오 E2E만 두고([PM-009](project-management.md#verification-policy)), 성능 수치를 재는 로직은 머지 전 검사에 넣지 않는다([PM-014](project-management.md#verification-policy)). 기능 검증과 성능 검증을 구분하는 이유는 [AI-012](ai-development.md#simulation-cadence)와 같다.

사례: bloom-takraw 0.17.4에서 화면 왜곡 후처리 패스(풀스크린 패스 1회)를 포함한 이펙트 개편을 넣은 뒤 휴대폰에서 렉이 제보됐고, 원인은 조사 중이다. 드로우콜이 원인이라는 근거는 없다. 다만 조사 시점의 main에서 게임 안에서 `renderer.info`를 읽는 화면이 없어, 개편 전후의 제출량을 같은 장면에서 맞대 볼 수 없었다. 제출량을 읽을 수 없으면 이런 제보에서 첫 단계인 범위 좁히기부터 추측에 의존하게 된다.

<a name="count-independent-draw-calls"></a><!-- bloom-anchor -->

### 드로우콜은 개체 수·종류 수가 아니라 렌더 상태 묶음 수로 정한다 {#count-independent-draw-calls}

- [DEV-034][P1] **Count-independent Draw Calls · Batch by Render State** — 수량·종류가 늘어나는 배치 가능한 표현의 드로우콜은 개체 수나 콘텐츠 종류 수가 아니라 실제 렌더 호환 상태 묶음(지오메트리·셰이더·블렌드·레이어·패스 등)과 용량 한계에 따라 정해지게 한다. GameKit의 텍스처 배열 경로 같은 호환 자산은 한 묶음으로 관리하고, 종류의 차이는 레이어·아틀라스 영역·인스턴스 속성 등의 데이터로 표현한다. 기술·하드웨어상 필요한 비호환 상태는 아래 허용 조건으로 판단한다. 위반 판별: 같은 호환 묶음의 개체/종류/이미지가 늘 때 불필요하게 개별 드로우콜이 늘거나 개체마다 고유 재질·텍스처·캔버스를 만들어 그린다.

태그: #CountIndependentDrawCalls #BatchByRenderState #Instancing #TextureArray

빈도: 높음 · 나중 수정비용: 큼

[DEV-033](#draw-call-visibility)은 드로우콜을 **읽을 수 있어야 한다**는 규칙이고, 이 규칙은 드로우콜이 **어떻게 늘어나면 안 되는가**를 정한다. 개체 수는 게임이 진행되면서 늘어나는 값이고 콘텐츠 종류는 개발이 진행되면서 늘어나는 값이다. 드로우콜이 둘 중 하나에 비례하면 지금은 괜찮아도 나중에 반드시 터진다. 렌더 상태 묶음의 수는 설계로 고정할 수 있는 값이다. 개체마다 Mesh·재질·캔버스를 하나씩 두는 구조는 개체 코드 곳곳에 퍼져 있어서 나중에 고치려면 렌더 경로 전체를 다시 짜야 한다.

**판단식.**

```
드로우콜 = 각 패스의 호환 상태 묶음별 제출 횟수 합 + 고정분
```

- 호환 상태 묶음에는 실제로 같은 제출에 배치할 수 있는 지오메트리·셰이더·블렌드·레이어(그리는 순서가 의미를 갖는 단위) 등이 포함된다. 동일 배열에서 레이어만 다른 텍스처는 별도 묶음이 아니다. 패스는 한 번씩만 계산한다.
- 같은 호환 상태와 배치 용량 안에서는 개체 수 N과 종류 수 K에 따른 증가분이 0이어야 한다. 용량을 넘긴 경우나 실제 상태가 달라진 경우는 아래 허용 조건을 따른다.

**호환 텍스처 장수는 드로우콜을 늘리는 이유가 아니다.** GameKit의 WebGL2 배열 지원 경로에서는 이미지가 여러 장이어도 레이어를 데이터로 전달해 한 번 바인딩한 묶음으로 그린다. 배열 상한 안에서 페이지마다 제출하면 위반이며 자산 구성을 먼저 개선한다. 다른 렌더 기술은 동일한 목적을 제공하는 배열·아틀라스·인스턴싱/병합 수단을 사용한다. 실제 포맷·지오메트리·정렬 또는 하드웨어 한계로 호환되지 않는 경우에도 개체별 분기로 바로 전환하지 않고 최소 상태/용량 묶음과 근거를 기록한다.

- bloom-gamekit의 `device.textureAtlas`는 `TEXTURE_2D_ARRAY` 하나(기본 2048×1024, 레이어 2장)이고 영역마다 레이어 번호와 `uvRect`를 가진다. 크기가 다른 이미지도 선반 배치로 한 레이어 안에 담는다. 영역은 한 레이어 안에 들어가야 한다.
- 레이어 수는 `WebGLDevice` 생성 옵션 `textureAtlas: { width, height, layers }`이고 `MAX_ARRAY_TEXTURE_LAYERS` 이하여야 한다. 가득 차면 `allocate()`가 `Texture atlas array is full` 오류를 던진다. 늘어나는 한도는 배칭이 아니라 이 상한이므로, 이미지 총량을 상한 안에 두거나 그 옵션의 레이어 수를 키운다.
- `flushReasons`에는 텍스처 동일성을 이유로 한 항목이 없다. 아틀라스 영역이 달라도 배칭이 끊기지 않는다. 포즈 텍스처가 다르면 `poseBackend`(네이티브 경로)나 `state`(순서 있는 경로)로 끊긴다.
- three.js를 직접 쓰는 게임(bloom-takraw)에도 같은 원칙이 적용된다. 같은 지오메트리는 `InstancedMesh`, 여러 이미지는 `DataArrayTexture`와 인스턴스 속성(레이어 번호)으로 묶는다.

**허용되는 증가.** 애매한 경계는 아래로 정한다.

- 새 렌더 상태가 정말 필요한 경우(새 블렌드 방식, 새 셰이더, 새 패스 또는 해당 경로에서 실제 비호환 지오메트리·텍스처 포맷)는 상태가 늘어난 것이므로 허용한다. 기술적 제약과 공통 처리 가능성을 확인하고 상태 묶음 목록을 한곳에서 관리한다. 단순 콘텐츠 종류 차이는 이유가 아니다.
- 그리는 순서가 의미를 갖는 경우(반투명 정렬, 레이어)는 끊김이 레이어 수에 묶여야 하고 개체 수에 묶이면 위반이다. 순서를 지키면서 묶는 수단(gamekit의 `orderedMeshQuads`)을 쓴다.
- 배치 버퍼 용량(인스턴스 수·정점·command 상한)에 닿아 나뉘는 경우는 허용한다. `flushReasons`의 `capacity`이며 드로우콜이 개체 수가 아니라 `ceil(N / 용량)`으로 늘기 때문이다. 이 증가는 용량 단위(MeshRenderer 기본 `maxInstances` 2048)이고, 용량을 키울 수 있으면 키운다.
- 수가 설계상 고정이고 작은 경우(정해진 인원의 선수, 화면에 하나뿐인 보스·플레이어)는 개체 수가 변수가 아니므로 이 규칙의 대상이 아니다. 다만 "지금은 적다"는 이유로 변하는 수량을 고정이라고 주장하지 않는다. 상한이 규칙·설계로 고정돼 있어야 한다.

**흔한 위반 형태와 고치는 방향.**

| 위반 형태 | 고치는 방향 |
| --- | --- |
| 개체마다 Mesh/Sprite 하나씩 | 인스턴싱·배칭 |
| 종류마다 재질 하나씩 | 공유 재질 + 텍스처 배열 레이어/아틀라스 영역/인스턴스 속성 |
| 이미지(아틀라스 페이지)마다 드로우콜을 따로 냄 | 텍스처 배열 하나에 담고 레이어 번호를 속성으로 전달 |
| 개체마다 체력바·이름표를 따로 그림(캔버스·DOM 포함) | 한 배치로 |
| 개체마다 색만 다른 재질 복제 | 인스턴스 색 |
| 개체별 그림자·외곽선 패스 | 한 패스로 |
| 종류마다 다른 블렌드 | 프리멀티플라이 등으로 통일 |

**확인 방법.** 1회성 관찰이며 영구 시험이 아니다.

1. 기본은 코드 근거다. 개체 수 N이 드로우콜 식에 들어가지 않는 이유(같은 인스턴스·병합 묶음에 들어간다 등)를 코드로 PR에 적는다. 이미 있는 [DEV-033](#draw-call-visibility)의 수단으로 대표 장면에서 개체 수를 두 값(N, N+10 또는 2N)으로 놓고 한 번 읽을 수 있을 때만 덧붙인다(의무 아님). 모양: `N=… → draw …, N+10=… → draw …`.
2. 종류를 추가하는 PR은 새 종류가 어느 상태 묶음의 데이터로 들어가는지 코드로 적고, 읽을 수 있으면 추가 전후 값을 덧붙인다. 늘었으면 어느 상태 묶음이 늘었는지 적는다. gamekit이면 `context.stats().mesh.flushReasons`와 `drawDispatchReasons`의 사유(`mesh`, `clip`, `depthState`, `projection`, `poseBackend`, `capacity` 등)를 본다.
3. 반복 측정·분포·전용 하네스는 요청받았을 때만 한다. 이 확인에 드로우콜 수 상한을 영구 시험이나 합격 기준으로 넣지 않는다([PM-009](project-management.md#verification-policy)·[PM-014](project-management.md#verification-policy)).

구현은 공통 모듈(bloom-gamekit)의 수단을 쓰고 게임마다 새로 만들지 않는다. 배칭·인스턴싱의 기법과 비용은 [A072](../algorithms/index.html) GPU Instancing과 [A064](../algorithms/index.html) Render Batching에 있다. 드로우콜 감소만으로 GPU 비용이 줄었다고 판정하지 않는다(A064의 주의).

사례: budmori-io `docs/performance-diagnostics.md`의 기록에서 `orderedMeshQuads`를 켜기 전후 드로우콜 평균이 밀 882마리 장면에서 1765 → 17, 혼합 1,000마리 장면에서 608 → 18이 됐다. Chromium·SwiftShader(소프트웨어 GPU)의 한 환경에서 잰 값이고, 같은 기록에서 GPU 시간은 이 환경에서 크게 줄지 않았다.

<a name="time-in-ms"></a><!-- bloom-anchor -->

### 시간은 ms로 적고 틱 수는 한 곳에서만 정한다 {#time-in-ms}

- [DEV-035][P1] **Time in Milliseconds · Tick Rate Is One Knob** — 시간의 뜻을 가진 값(지속·주기·지연·창·쿨다운·유지 시간)은 틱·프레임 개수가 아니라 ms로 적고 이름 끝에 `Ms`를 붙인다([DEV-020](#hierarchical-naming)). 시뮬레이션 틱 수는 설정 한 곳에서만 정하고, ms 값을 틱 개수로 반올림하지 않고 경과 시간을 정수 단위로 쌓아 나머지를 이월한다. 이 누적·이월·경계 올림은 계산 자리마다 직접 구현하지 않고 공통 도우미(GameKit `deterministic`의 `tickTime`, GameKit을 쓰지 않는 코드는 같은 규칙의 도우미 하나를 한 곳에 둔다)를 쓴다. `1/60`·`60`·"N틱마다"·"N프레임 동안"처럼 틱 수를 전제한 리터럴을 코드에 쓰지 않고, 스텝마다 곱하는 감쇠·보간 계수는 dt로 계산한다. 틱 번호 자체가 뜻인 값(롤백 틱 인덱스, 리플레이의 틱 위치, 결정론 재현용 장면 파라미터 `tick=`)과 프로토콜이 틱 단위로 정한 필드는 예외다. 위반 판별: 누적·환산 코드를 계산 자리마다 따로 구현한 곳이 있거나, 틱 수 설정 하나만 바꿨을 때 지속·주기·지연의 실제 시간이 달라지는 곳이 있거나, 시간 값을 틱·프레임 개수로 적은 설정이 있거나, ms 값을 틱 개수로 반올림해 쓰는 곳이 있다(경계 예외 제외).

태그: #TimeInMilliseconds #TickRateOneKnob #SSOT #NoMagicNumber

빈도: 높음 · 나중 수정비용: 큼

틱 수(시뮬레이션 주기)는 성능과 정밀도를 맞추려고 바꾸는 값이다. 지속·주기·지연 같은 시간 값이 틱 개수로 적혀 있거나 물리에 `1/60`이 박혀 있으면 틱 수를 바꿀 때 게임의 실제 시간 동작이 함께 바뀌어, 한 줄 변경이어야 할 일이 시간 값 전체를 찾아 고치는 일이 된다. 시간 값은 ms로 적고 경과 시간을 쌓아 판정하면 틱 수는 설정 하나가 된다. ms를 틱 개수로 반올림하면 66ms가 1틱(초당 20번, 32% 빠름)이나 2틱(초당 10번, 34% 느림)이 되어 틱 수에 따라 주기가 어긋나므로, 나머지를 버리지 않고 이월한다. [DEV-001](#ownership)(같은 지식은 한 곳)·[DEV-013](#data-driven)(수치는 설정 데이터)과 같은 뿌리다. 틱·서브스텝·물리 해상도·보간·프레임의 뜻은 [AI-012 용어 표](ai-development.md#simulation-terms)에 한 곳으로 정의한다.

**나쁜 예 · 좋은 예**

```js
// as-is: 설정이 틱 개수이고, 환산은 반올림이라 틱 수가 바뀌면 주기가 어긋난다
ai: { everyTicks: 4 }, rollbackWindowTicks: 24, shortJumpHold: 1 / tickRate
if (tick % Math.round((intervalMs * tickRate) / 1000) === 0) think();
// to-be: 설정은 ms, 틱 반영은 공통 도우미
import { tickTime } from '@bloom-gamekit/deterministic';
const time = tickTime({ tickRate });                                    // 틱 수는 여기 한 곳
state.thinkAcc = time.every(state.thinkAcc, ai.intervalMs, think, bot); // 주기: 나머지 이월
state.dashCooldown = time.advance(state.dashCooldown);                  // 지속·쿨다운: 0이면 끝
if (input.dash && time.done(state.dashCooldown)) { dash(); state.dashCooldown = time.start(dashCooldownMs); }
createSession({ rollbackWindowTicks: time.ceilTicks(profile.rollbackWindowMs) }); // 외부 API 경계만 올림
```

도우미가 안에서 하는 일은 틱마다 정수 `1000`을 누적값에 더하고 `주기ms × 틱 수`를 넘으면 그만큼 빼서 나머지를 남기는 것이다. 이 코드를 계산 자리마다 따로 짜지 않는다(사용법: [bloom-gamekit deterministic README](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/deterministic/README.md)).

- 이름은 `Ms`로 끝난다(`intervalMs`, `holdMs`, `cooldownMs`). 틱 개수는 설정에 두지 않는다.
- **공통 도우미 하나**: 누적·이월·경계 올림은 GameKit `deterministic`의 `tickTime`을 쓰고 계산 자리마다 직접 구현하지 않는다. 같은 규칙을 자리마다 다시 짜면 반올림·0 초기화·부동소수 누적 실수가 자리마다 따로 생긴다([DEV-001](#ownership)). GameKit을 쓰지 않는 코드는 같은 규칙의 도우미 하나를 한 곳에 두고 모든 계산이 그것을 부른다.
- **주기**: 도우미 `every`(콜백 횟수를 줄이려면 `everyOnce`)가 틱마다 누적값에 한 틱의 시간을 더하고, 누적값이 주기 이상이면 실행한 뒤 **주기만큼 빼서 나머지를 남긴다**(0으로 초기화하지 않는다). 20틱(50ms)에서 66ms 주기는 실행 틱이 2, 3, 4, 6, 7, 8…로 흩어지고 평균은 정확히 초당 약 15.15번이다. 반올림은 1틱마다(초당 20번) 또는 2틱마다(초당 10번)가 되어 32~34% 어긋난다.
- **지속·지연·쿨다운**: `start(ms)`로 시작하고 매 틱 `advance`로 남은 시간을 줄이며 `done`(0이면 끝·사용 가능)으로 판정한다. 값이 틱 간격으로 나누어떨어지지 않아도 다음 틱에 끝나며 오차가 쌓이지 않는다.
- **한 틱에 주기가 여러 번 들어갈 때**(주기 < 틱 간격): `every`가 들어간 횟수만큼 실행하거나, 값의 뜻에 따라 `everyOnce`로 한 번만 실행하고 나머지를 유지한다(콜백 없이 횟수만 필요하면 `fires`). 어느 쪽인지는 값의 뜻(발사 횟수처럼 놓치면 안 되는 사건인지, 최신 상태만 필요한 갱신인지)으로 정하고 코드에 적는다.
- **결정론**: 한 틱의 시간(1000 / 틱 수)은 정수가 아닐 수 있으므로 부동소수로 쌓지 않고 정수 단위(ms × 틱 수)로 쌓으며, 도우미가 그렇게 한다. 누적값과 남은 시간은 평범한 정수라 게임 상태에 넣으면 스냅샷·롤백·상태 해시에 그대로 들어간다. 시뮬레이션 상태이므로 스냅샷·롤백·상태 해시에 포함한다. 빠뜨리면 롤백 뒤 실행 시점이 달라진다.
- 스텝마다 곱하는 감쇠·보간 계수(`v *= 0.9`)는 주기를 전제한 값이다. `Math.pow(base, dt)`나 `1 - Math.exp(-k * dt)`처럼 dt로 계산한다.
- **경계 예외**: 외부 API나 프로토콜이 틱 개수를 요구하는 값(롤백 창, 입력 지연 틱 등)은 설정은 ms로 적고 경계에서 `ceilTicks`로 한 번 올림해 넘긴다. 창·지연이 의도보다 짧아지면 안 되므로 반올림이 아니라 올림이다. 이 환산은 경계 한 곳에만 둔다. 화면 표시용 값은 `stepMs`·`remainingMs`로 읽고 판정에 쓰지 않는다.
- 예외: 틱 번호 자체가 뜻인 값(롤백 틱 인덱스, 리플레이의 틱 위치, 결정론 재현용 장면 파라미터 `tick=`)과 프로토콜이 틱 단위로 정한 필드. 이 값은 틱 수를 바꾸면 의미가 바뀌는 것이 맞다.

**확인 방법.** 코드 근거로 한다. 시간 값을 담은 설정 이름이 `Ms`로 끝나는지, `1/60`·`60`·`Ticks`·`Frames` 리터럴이 경계 환산 밖에 없는지, `Math.round`·`Math.floor`로 ms를 틱 개수로 바꾸는 곳이 없는지 검색하고, 누적·환산을 직접 구현한 곳이 없는지(`+= 1000`, `* tickRate`, `% Math.round(`, `Math.ceil(.*tickRate` 검색), 주기 판정의 누적값이 정수이며 스냅샷·상태 해시에 들어 있는지, 틱 수 설정이 한 곳인지 본다. 틱 수를 바꾸는 PR은 바뀐 줄이 설정 한 줄뿐이라는 점을 PR에 적는다. 실제 시간이 유지되는지의 반복 측정은 요청받았을 때만 한다. 논리 틱과 물리 하위 단계의 주기 소유는 [AI-012](ai-development.md#simulation-cadence)를 따른다.

사례: bloom-takraw에서 시뮬레이션 틱을 60에서 20으로 낮추려 했으나 AI 판단 주기(4틱마다)·짧은 점프 유지(1틱)·온라인 롤백 창(24틱)·하이라이트 길이·따라잡기 한도가 틱 개수로 적혀 있고 물리에 `1/60` 리터럴이 있어 설정 한 줄 변경이 되지 않았다.

<a name="storage-lifecycle"></a><!-- bloom-anchor -->

### 데이터 보관과 정리의 상위 원칙 {#storage-lifecycle}

- [DEV-043][P0] **Data Lifecycle Management · High and Low Watermarks** — 데이터 종류별로 책임자, 보관 기한, 정리 조건, 검증 절차를 먼저 정한다. 검증에 실패하면 원본을 유지한다. 위반 판별: 정리 대상과 보호 대상을 섞거나 저장 장애로 플레이를 중단하거나 실측 없이 확보량을 표시한다.

#### 1. 책임과 비용

게임은 기록의 의미를 정의한다. GameKit 수집 서버가 보관·집계·검증·정리를 수행하고 월드는 인증된 읽기만 제공한다. 결제수단 등록과 초과 과금 조건을 먼저 확인한다. 새 데이터도 아래 표의 한 종류로 분류하고 자동 삭제 권한을 확인한다.

#### 2. 보관 대상과 기준

| 종류 | 보관 기준 | 기한 이후 |
| --- | --- | --- |
| 세션 상세와 이벤트 전송 묶음 | 최소 90일, 서버 수신 시각 기준 | [일별 확정 절차](#verified-daily-rollup)를 통과한 범위만 정리 |
| 경기 재생 본문 | 최대 30일 | 수신 기간 또는 용량 기준으로 본문만 비움 |
| 경기 ID·결과·점수 | 기간 정리 대상에서 제외 | 중복 방지와 경기 통계 유지 |
| 검증된 일별 통계와 최소 참조 키 | 장기 보존 | 신규 회선 판정과 중복 방지에 사용 |
| 저장소 운영 기록 | 일별 용량 91일, 정리 이력 90일 | 한도를 넘긴 운영 이력만 정리 |

#### 3. 용량 우선순위와 복구

무료 D1의 1 MB는 1,000,000바이트로 계산한다. 300 MB 이상에서 경고하고 400 MB 이상에서는 만료된 [리플레이](#replay-ownership)부터, 이어서 게임 구분 없이 오래된 재생 본문부터 정리한다. 450 MB 이상에서는 신규 본문 보관을 중단한다. 정리와 저장 중단 상태는 다음 실행까지 유지하고 350 MB 이하에서 해제한다.

묶음마다 실제 크기를 확인한다. 대상이 없거나 크기가 줄지 않으면 반복 삭제를 멈추고 알린다. 용량 부족만으로 세션·이벤트의 90일 기한을 단축하거나 검증을 건너뛰지 않는다.

#### 4. 관측과 검증

관리자는 실제 전체 사용량과 게임별 논리 크기, 처리 시각, 상태, 사유별 처리량을 구분해서 본다. 조회는 정리 동작을 실행하지 않는다. 임계값 경계, 부분 실패, 동시 실행, 재시작과 복구는 격리 환경에서 검증한다.

<a name="verified-daily-rollup"></a><!-- bloom-anchor -->

### 세션과 이벤트를 일별 통계로 확정하는 절차 {#verified-daily-rollup}

- [DEV-044][P0] **Rollup · Atomicity · Idempotency** — 90일이 지난 세션과 이벤트는 기존 지표를 일별로 집계해 원본과 대조한 뒤에만 원본을 정리한다. 위반 판별: 집계 전 삭제, 같은 날짜 중복 합산, 지연 전송으로 확정 기록 부활, 조회 기간의 통계 변경 중 하나라도 발생한다.

1. **대상 선정.** 한국 시간의 세션 시작일과 게임으로 묶는다. 해당 날짜가 끝난 뒤 90일이 지나고 마지막 배치도 90일 이상 지났는지 확인한다. 보관 중인 재생 본문이나 미확정 자료가 있으면 연기한다.
2. **집계.** 기존 지표만 전체 빌드와 개별 빌드, 기존 이용자 분류별로 계산한다. 평균은 합계와 건수로, 중앙값과 고유 회선은 해당 범위의 원본에서 계산한다. 여러 빌드의 중앙값이나 회선 수를 단순 합산하지 않는다.
3. **검증.** 범위, 원본 건수, 플레이 시간, 이벤트 분포, 경기 수와 중복을 제거한 시작 수 등을 대조한다. 집계 도중 입력이 변경되거나 한 항목이라도 맞지 않으면 원본을 남긴다.
4. **확정과 정리.** 일별 결과와 최초 방문·재전송 방지용 최소 키의 보존, 검증된 원본 삭제를 하나의 트랜잭션으로 묶는다. 실패 시 전부 되돌린다. 확정된 기간에는 추가 합산하지 않는다. 재전송은 새 세션을 만들지 않는다.

현재 조회 범위는 한국 시간 기준 오늘을 포함해 최대 90일이다. 이전 일별 결과의 분류는 확정 당시 기준이며 이후 임의 기간의 고유 회선 수나 정확한 중앙값으로 합치지 않는다. 과거 데이터의 새 분석을 위해 원본을 계속 보관하지 않는다.

<a name="performance-optimization-loop"></a><!-- bloom-anchor -->

### 성능 최적화 루프 {#performance-optimization-loop}

- [DEV-037][P1] **Performance Profiling · Performance Budget** — 사용자가 최적화 루프를 요청하면 현재 실행 구조와 설정값을 코드에서 확인해 표로 보여준다. 기존 게임의 주기를 가져올 때는 설계 목적을 달성하는 데 필요한 작업 범위까지 확인한다. 명시된 의도와 참고 구현으로도 입력 반영이나 전송에 영향을 주는 선택을 정할 수 없으면 바꾸기 전에 개발자에게 묻는다. 기준선을 잰 뒤 병목 하나를 개선하고 같은 조건의 성능과 동작을 검증해 채택한 변경을 Git에 반영한다. 위반 판별: 코드 근거 없이 적용값을 적었거나, 목적 달성에 필요한 단계를 빼고 주기만 옮겼거나, 같은 조건의 전후 결과 없이 개선을 주장했다. 밀집 수치 경로는 TypedArray 재사용을 우선하고 정밀도·범위·번들 크기와 할당 비용을 확인한다.

**그래픽 품질 고정 검수**

- 테스트 환경의 성능 한계나 일시적인 프레임 지연을 이유로 본편의 렌더러를 교체하거나 해상도·그림자·효과·프레임 상한을 임의로 낮추지 않는다. 입력 직후 화면 갱신을 생략해 측정값을 줄이는 변경도 포함한다. 사용자가 선택한 품질 설정과 기존 미지원 기기용 대체 경로는 유지한다.
- 동일한 장면과 품질 설정으로 비교하고 실제 렌더러 이름, 화면 크기, 드로잉 버퍼 크기와 그림자 설정을 확인한다. 일시적인 부하 전후에도 설정이 유지되는지 검증한다. 화질이 달라진 결과는 동일 품질의 성능 개선 근거로 쓰지 않는다.
- SwiftShader·llvmpipe 등 소프트웨어 렌더링 결과는 하드웨어 GPU 결과와 구분한다. 입력 지연은 입력 전달, 시뮬레이션 처리, 화면 갱신 중 어디까지 측정했는지 밝힌다. 실기 측정이 없으면 미측정으로 표시한다.

**자료구조와 배포 비용 검수**

- 반복 접근하는 좌표·색인·누적 시간·큐는 원소의 부호, 최댓값, 센티널, 정밀도를 정하고 연속 TypedArray와 활성 길이로 관리한다. 용량 초과 시 확장 또는 명시적 실패를 검증한다. 희소 키·가변 객체 관계는 Map/Set, 직렬화 계약은 기존 DTO를 유지할 수 있다. 배열 뷰가 큰 원본 버퍼를 계속 붙잡는지도 확인한다.
- 정수 오버플로, 소수 경계, 정렬·동률 순서, 스냅샷·롤백 결과가 동일해야 한다. 정밀도 근거 없이 Float32로 낮추지 않는다. 고정 간격은 직접 계산, 정렬된 가변 구간은 이진 탐색 등으로 실제 조회 패턴에 맞춘다.
- 변경 전후 동일 데이터·실행 환경에서 처리 시간과 할당·보유 메모리를 구분해 비교한다. 초기화 전용 데이터는 재시도가 끝나는 시점에 놓고 종료된 핸들이 콜백을 붙잡지 않게 한다. 독립 배포 모듈은 실제 번들에 들어간 경로와 원본·압축 크기를 대조해 쓰지 않는 기능의 유입을 막는다.


“개발 규칙문서 보고 최적화 루프 진행해”라는 요청을 받으면 현재 작업 브랜치와 최신 계측 기록에서 시작한다. 이 요청에는 병목을 확인하는 데 필요한 전후 측정이 포함된다. 성능 측정은 별도 실행으로 관리한다. [기능 검증과 성능 검증](project-management.md#verification-policy)

[B-2 검증과 도입 전 측정](#snapshot-interval-study) · [화면 끊김 진단 순서](#frame-pacing-diagnosis) · [쌀콩팡 1대1의 9회 최적화 기록](#rally-frame-pacing)

#### 실행 순서

1. **실제 실행 구조와 설정값을 코드에서 확인한다.** 아래 표로 현재 적용값과 적용 코드를 먼저 보여준다. 개발자가 설계 기준을 명시했으면 확인한 동작과 대조해 변경 후보를 정한다. 기존 게임에서 가져온 주기는 그 수치가 나온 이유와 어느 작업의 주기인지 확인한다. 후보가 기존 요청과 다르거나 선택에 따라 판정·입력 반영·전송량이 달라지고 기존 결정에서 답을 얻을 수 없으면 구현 전에 개발자에게 묻는다.
2. **기준선을 재현하고 병목을 확인한다.** 같은 기기·브라우저·장면·입력 조건으로 프레임 시간과 느린 프레임을 기록한다. CPU·GPU, 게임 시뮬레이션, 롤백, 렌더링과 GC 시간을 대조한다. 렌더링 부하는 기존 드로우 콜 진단부터 본다. 다수의 작업 구간이 겹치면 포함 관계를 표시하고 같은 시간을 한 번씩 센다. 원인을 확인하지 못한 공백은 관측 시간과 함께 기록한다. [드로우 콜 진단](#draw-call-visibility)
3. **확인한 병목 하나를 개선한다.** 불필요한 틱, 복사, 상태 저장, 렌더링 호출이 반복되면 호출 구조부터 검토한다. GameKit에 해당 계약이 있으면 재사용한다. 여러 게임에 적용할 버퍼·보간·전송 개선은 GameKit에 두고 게임별 전투 규칙과 체크포인트 스키마는 해당 게임에 둔다. 고른 변경이 판정이나 입력 타이밍에 닿으면 그 동작을 검증 항목에 적는다. [공통 모듈 우선](ai-development.md#module-first)
4. **고정 재현과 실시간 전투로 전후를 검증한다.** 고정 재현에서 동일한 초기 상태와 틱별 입력으로 롤백하고 같은 확정 틱의 상태나 해시를 비교한다. 실시간 전투에서 프레임과 네트워크 지표를 다시 잰다. 장면 부하나 측정값의 변동이 크면 기준판과 후보판을 번갈아 실행하고 관측 범위를 남긴다.
5. **채택 여부를 결정한다.** 대상 비용의 감소와 유지해야 할 동작을 확인한다. 실전 지표가 반복해서 악화되면 해당 변경을 제외한다. 고정 시험에서 특정 비용만 개선됐으면 검증된 범위를 명시한다. 채택하지 않은 실험은 측정값과 제외 이유를 기록한다.
6. **Git에 반영하고 다음 병목을 정한다.** 채택한 변경과 전후 수치, 검증 조건을 기존 작업 브랜치에 커밋·푸시한다. 게임에서 변경된 GameKit을 쓰면 공식 배포물의 버전·커밋·해시를 고정한다. 머지와 공개 환경 검수는 요청한 배포 범위와 해당 저장소의 절차를 따른다. 다음 루프는 채택한 커밋을 기준으로 시작한다. 목표에 도달했거나 남은 병목의 원인을 좁힐 근거가 부족하면 결과와 남은 항목을 보고한다. [Git과 PR 절차](project-management.md#git)

#### 현재 설정 파라미터 표

기준선을 재기 전에 코드에서 확인한 적용값과 그 값을 사용하는 경로를 표로 보여준다. 수치는 단위까지 쓰고, 실행 동작은 호출 시점·조건·횟수로 적는다. 코드가 설정을 덮어쓰면 `설정값 → 적용값`과 덮어쓰는 위치를 적는다. 적용값이 실행 환경에 따라 달라지면 코드에서 확인한 분기 조건을 적는다.

| 항목 | 현재 코드 적용값 | 적용 코드 |
| --- | --- | --- |
| 시뮬레이션 TPS | 20 TPS · 1틱 50ms | `src/raid/network-settings.js`의 `RAID_COMBAT_TPS` → `RAID_NETWORK_SETTINGS.tickRate` |
| 렌더 FPS 설정 | 일반 실행 60 FPS 목표 · 온라인 QA 분기는 5Hz | `src/raid/render-presentation.js`의 `RAID_RENDER_MIN_HZ` → `src/raid/mount-raid.js`의 `FramePacer({ minHz })` |
| 입력 샘플링 주기 | 키 상태 변경·조이스틱 이벤트에서 이동 입력을 읽음 | `src/raid/raid-input.js`의 `readHeld()`와 `src/raid/mount-raid.js`의 `raidInput.flush()` |
| 입력 전송 주기 | 온라인 입력이 활성화된 상태에서 이동·해제 값이 바뀌거나 대시 명령이 발생하면 즉시 전송 | `src/raid/raid-input.js`의 `createMultiplayerInputBridge()` → `src/raid/online-client.js`의 `submit()` |
| 서버 확정 배치 주기 | 50ms마다 1틱 마감 · 입력 선행 중계 25ms마다 1회(40Hz) | `server/relay-clock.js`의 `createStarRelayClock({ tickRate: RAID_COMBAT_TPS })` → `server/relay-core.js`와 `server/cloudflare/worker.js` |
| 최대 예측 틱 수 | 8틱 · 시뮬레이션 시간 400ms | `src/raid/network-settings.js`의 `RAID_NETWORK_SETTINGS.rollback.windowTicks` |
| 스냅샷 간격 · 복원 위치 | 100ms에서 계산한 2틱 · 합류용 상태는 반환된 경계부터 입력과 멤버십 재적용 | `src/raid/network-settings.js`의 `RAID_SNAPSHOT_INTERVAL_TICKS` → `src/raid/online-client.js`의 `rollback.confirmedSnapshotIntervalTicks`와 `world.rollbackBaseTick` |

표의 수치는 근거 사례(역사)인 [소울모리 v0.17.0 설정](https://github.com/byh-playground/bloom-soulmori/blob/3c1b138431af3a08c374d5985fb4f023567400d5/src/raid/network-settings.js)과 [중계 시계](https://github.com/byh-playground/bloom-soulmori/blob/3c1b138431af3a08c374d5985fb4f023567400d5/server/relay-clock.js)를 읽은 사례다. 저장 간격의 환산 예이며 해당 버전의 B-2 성능을 뜻하지 않는다. 렌더를 건너뛸 때도 실행하는 작업을 따로 확인한다. [시뮬레이션·렌더·입력 주기 용어](ai-development.md#simulation-terms)

#### 다른 게임의 주기를 적용하기 전 확인

개발자가 설명한 설계 목적은 **서버가 입력의 실행 틱과 순서를 빨리 알려줘, 요청한 틱이 닫히기 전에 입력을 처리할 시간을 확보하는 것**이다. 이 사례에서 확정 입력을 확인하는 주기와 결과를 전송하는 주기의 설계값은 모두 시뮬레이션 1틱 간격의 절반이다. 같은 설계를 다른 게임에 적용할 때는 그 게임의 시뮬레이션 TPS에서 응답 주기를 계산한다.

| 게임 | 시뮬레이션 TPS | 1틱 간격 | 확정 입력 확인 및 결과 전송의 설계 주기 |
| --- | --- | --- | --- |
| 핀모리 | 10 TPS | 100ms | 50ms · 20Hz |
| 소울모리 | 20 TPS | 50ms | 25ms · 40Hz |

확인한 핀모리 `main`의 멀티 원정 서버는 100ms마다 틱을 닫는다. 명령 스트림을 사용하는 경로에서는 마감 전에 입력의 실행 틱과 순서를 정해 별도로 전송한다. 기본 적응형 배치는 저부하에서 즉시 전송하고, 부하가 높을 때는 최대 8ms 또는 안전 마감 중 먼저 오는 시점까지 명령을 묶는다. [핀모리 확정 명령 스트림과 적응형 배치](https://github.com/byh-playground/pinmori/blob/main/docs/multiplayer-deployment.md) (대표 사례·현재 main, 확인 2026-12-19)

소울모리 v0.17.0은 50ms마다 틱을 마감하고 그 사이에 25ms마다 선행 입력을 중계한다. 틱 마감과 선행 중계를 구분해 입력 명령 송신부터 실행 틱과 순서를 담은 첫 응답을 받기까지의 시간, 요청 틱 마감까지 남은 시간, 전송량을 전후로 비교한다.

#### 계측표

전후 비교는 **메트릭 | 측정 조건 | 변경 전 | 변경 후** 순서로 기록한다. 측정 조건이 같으면 표 위에 공통으로 적고 다른 조건은 해당 행에 적는다. 적용하는 테스트에 해당하는 지표를 선택한다.

| 측정 조건 | 기록할 값 |
| --- | --- |
| 장면·부하 | 인원, 보스 또는 장면, 시드, 유닛·투사체 수, 입력 패턴 |
| 롤백 부하 | 롤백 깊이, 실시간 입력 또는 매 프레임 강제 롤백 |
| 실행 설정 | 렌더 FPS 설정, 시뮬레이션 TPS, 입력 샘플링 주기, 입력 전송 주기, 서버 확정 배치 주기, 최대 예측 틱 수 |
| 네트워크 | 지연 주입 방향, 지연 또는 왕복 지연(RTT), 지터, 패킷 손실 조건 |
| 실행 환경 | 커밋, 기기, 브라우저, 해상도, 워밍업·측정 시간 |

**핵심 지표**는 플레이와 서버에서의 차이를 판단하는 데 쓴다.

| 메트릭 | 단위·측정 구간 |
| --- | --- |
| 렌더 프레임 간격 | ms · p95 / 최대. 브라우저에서 렌더를 실행한 콜백 간격을 쟀으면 측정 경계를 명시한다. |
| 입력 반영 지연 | ms · 입력 → 전투 시뮬레이션 반영 |
| 입력 표시 지연 | ms · 입력 → 해당 입력이 반영된 프레임의 첫 화면 표시 |
| 네트워크 트래픽 | KB/s · 클라이언트당 및 서버 채널 전체의 송신·수신. 집계한 계층을 명시한다. |

**파생 지표**는 원본 측정값으로 예산과 처리 한계를 비교할 때 쓴다.

| 메트릭 | 표기·판정 기준 |
| --- | --- |
| 남은 예산 | 프레임 CPU·GPU, 시뮬레이션 틱, 서버 확정 배치별 평균 / p95 처리 시간 기준 |
| 느린 프레임 | 지정 기준 초과 횟수 및 비율. 예: 25ms 초과 |
| 실측 렌더 FPS | 렌더 프레임 수 ÷ 측정 시간 · 프레임/s |
| 실측 시뮬레이션 TPS | 진행한 시뮬레이션 틱 수 ÷ 측정 시간 · 틱/s. 로컬 진행과 서버 확정을 구분하고 재시뮬레이션 틱 수는 별도로 기록 |
| 입력 명령 전송률 | 보낸 입력 명령 수 ÷ 측정 시간 · 명령/s |
| 서버 확정 배치 전송률 | 보낸 확정 배치 수 ÷ 측정 시간 · 배치/s |
| 롤백 빈도 | 실행당 평균 횟수 및 초당 횟수 |
| 인원별 최대 롤백 깊이 | 매 프레임 롤백 시 인원 × 롤백 깊이별 프레임 p95·최대와 남은 예산. 사전에 정한 목표를 충족한 최대 깊이를 틱과 시뮬레이션 시간(ms)으로 표시한다. |
| 검증된 최대 입력 지연 | 요청한 틱에 입력이 확정되고 상태가 일치한 최대 실측 조건. 지연·지터·손실과 늦은 입력 거절률을 함께 적는다. |

**남은 예산**은 `시간 예산 − 처리 시간`이다. 처리 시간은 평균값과 p95 값을 각각 넣는다. 백분율은 `남은 예산 ÷ 시간 예산 × 100`이다. 양수와 음수를 `+8.43ms (+50.6%)`, `-3.73ms (-22.4%)`처럼 적는다. 60 FPS, 30 TPS, 20Hz 배치의 주기 기준 예산은 각각 16.67ms, 33.33ms, 50.00ms다. 같은 메인 스레드에서 실행되는 시뮬레이션과 렌더는 시간을 공유한다. 연속 렌더 프레임 사이에 실행한 메인 스레드 작업을 한 번씩 합산한다. 이때 렌더를 건너뛴 콜백의 작업도 포함한다.

비율은 `%`, 두 백분율의 차이는 `%p`, 기준값 대비 증감률은 `%`로 표시한다. 예를 들어 6.0% → 4.0%의 차이는 -2.0%p이고 기준값 대비 증감률은 -33.3%다. `p95`는 집계 방식이므로 지표의 원래 단위를 유지한다.

**프로파일링 지표**는 병목이 생긴 실행 경로를 찾는 데 쓴다.

| 메트릭 | 단위·집계 |
| --- | --- |
| 메인 스레드 프레임 처리 시간 / GPU 프레임 시간 | 각각 ms · 평균 / p95 / 최대 |
| 시뮬레이션 틱 처리 시간 / 서버 확정 배치 처리 시간 | 각각 ms · 평균 / p95 / 최대 |
| 롤백 깊이 / 재시뮬레이션 시간 | 각각 틱/회, ms/회 · 평균 / p95 / 최대 |
| 프레임당 재시뮬레이션 틱 수 | 틱/프레임 · 한 프레임에서 실행한 전체 재시뮬레이션 틱 |
| 체크포인트 저장·복원 시간 | 각각 ms · 평균 / p95 / 최대 |
| 체크포인트 호출 | 시작·정상 전진(확정본/임시본)·승격·폐기·실제 보정의 확정본 보충·명시적 진단/전송을 구분해 횟수와 경계 번호 기록. 승격을 새 캡처로 세지 않는다. |
| 체크포인트 직렬화 시간 | ms · 평균 / p95 / 최대. 측정 조건 예시로 8인 · 12틱 롤백을 적는다. |
| 드로우 콜 | 회/프레임 · 같은 렌더 설정과 장면으로 비교 |
| 느린 프레임 원인 | 프레임별 게임 작업 시간, GC 일시 정지, 콜백 밖 공백 |

엔진과 네트코드의 통용 용어를 사용한다. 일대일로 대응하는 용어가 없는 파생 수치는 계산 목적에 맞는 원본 지표로 풀어 쓴다. 예측 상한, 시뮬레이션 시간, 네트워크 지연은 각각 측정하거나 설정에서 읽는다. [Unity · Rollback and resimulation](https://docs.unity.cn/Packages/com.unity.netcode@1.0/manual/prediction.html) · [GGPO · Game state save and restore](https://github.com/pond3r/ggpo/blob/master/doc/DeveloperGuide.md) · [NVIDIA Nsight Systems · Frame and latency analysis](https://docs.nvidia.com/nsight-systems/AnalysisGuide/index.html)

**동작 검증**은 통과·실패·미실행으로 기록한다. 롤백 전투의 경우 동일 확정 틱의 상태 일치, 늦은 대시의 요청 틱 처리, 재접속, 로컬 폴백, 보상 1회 저장 중 변경이 닿는 시나리오를 확인한다.

<a name="snapshot-interval-study"></a><!-- bloom-anchor -->

#### 소울모리 v0.16.1 저장 간격 비교 · B-2 도입 전 기록 {#snapshot-interval-study}

**현행 검증.** [DEV-038](#confirmed-snapshots)의 일치·불일치 사례부터 대조한다. 정상 전진에서 임시본을 캡처한 틱과 승격한 틱을 구분한다. 입력이 일치했는데 저장을 위해 되감거나, 실제 보정 때 임시본을 다시 만들거나, 한 번에 확정본을 여러 번 보충하면 회귀다. [알고리즘 A042·A046·A048·A050](../algorithms/index.html#catalog)

**아래는 과거 방식의 측정 기록이다(근거 사례·역사).** [소울모리 v0.16.1과 GameKit v0.67.71](https://github.com/byh-playground/bloom-soulmori/blob/ad2c040246c19431a101e91c2ac102a503c43222/docs/multiplayer-deployment.md#L675)은 당시 30 TPS에서 저장 경계마다 월드를 재구성했다. 수치와 측정 절차는 비교용으로 보존한다. B-2의 기대 저장 횟수·성능·최적 간격으로 인용하거나 이전 방식을 복원하지 않는다.

1. **고정 입력으로 저장과 재실행을 비교한다.** 소울모리는 시드 42, 3단계, 4인·30인의 같은 10초 입력(300틱)을 20Hz 배치 200개로 공급했다. 입력 도착은 목표보다 7틱 앞서도록 고정했다. 가상 60Hz 진행에 HUD와 포즈 수집을 포함하고 그리기는 제외했다. Chrome 159, GTX 1660 Ti, 1280×800에서 두 빌드 각각 1→5틱과 역순으로 실행해 간격별 4회 측정했다. 인원별 예측·확정 해시가 각각 일치했다.
2. **한 번의 복구와 전체 비용을 따로 본다.** 이때의 복원 횟수에는 입력이 맞아도 저장 경계를 갱신하려고 복원한 경우가 포함됐다. 실제 입력 보정은 당시 `reconciled` 완료 시 `maintenance`가 참인 경우를 제외해 셌다. 진행 시간에는 저장·복원·재실행이 이미 포함되므로 더하지 않는다.
3. **실시간 렌더를 별도로 확인한다.** 초기 후보의 로컬 30인 전투에서 보스 체력을 측정용으로 8배 늘리고 2초 예열 후 16초씩 3→1→5→2→4와 역순으로 실행했다. 렌더 콜백 종료 간격의 p99와 50.5ms 초과 횟수를 기록했다. 실시간 입력 시점과 전투 밀도는 실행마다 달랐다. 이 기준을 다른 게임의 통과선으로 쓰지 않는다.

| 확정 간격 | 30인 10초 저장 횟수 / 합계 ms | 복원당 재실행 틱 p95 | 진행 1회 p99 ms (4인 / 30인) | 30인 진행 합계 ms | 실시간 제출 p99 ms | 50.5ms 초과 두 실행 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1틱 | 300 / 123.93 | 12 | 3.06 / 23.39 | 2,427.33 | 62.79 | 9 / 10 |
| 2틱 | 150 / 55.87 | 13 | 1.84 / 19.59 | 1,807.34 | 54.39 | 8 / 7 |
| **3틱** | **100 / 37.85** | **13** | **1.71 / 18.67** | **1,351.00** | **57.31** | **9 / 8** |
| 4틱 | 75 / 27.24 | 15 | 1.73 / 18.93 | 1,142.22 | 55.08 | 8 / 11 |
| 5틱 | 60 / 23.52 | 16 | 1.87 / 19.34 | 1,047.44 | 53.77 | 13 / 8 |

**당시의 채택 이유.** 3틱은 고정 입력에서 두 인원 모두 진행 1회 p99가 가장 낮았고 복구 길이 p95가 2틱과 같았다. 5틱은 누적 진행 시간과 실시간 제출 p99가 가장 낮았다. 2틱은 두 실행의 긴 제출 간격 합계가 가장 적었다. 소울모리는 드물게 몰리는 재실행 부담을 우선했다. 최종 30인 20초 표본에서 200회 저장했고 예측 재실행 2,000틱의 저장은 0회였다. 50.5ms 초과는 18회 남았다. 운영망과 모바일 실기기의 성능은 이 기록으로 판단할 수 없다.

**다른 원인도 분리한다.** 근거 사례(역사)인 [소울모리 v0.15.3의 11초 지연](https://github.com/byh-playground/bloom-soulmori/blob/ad2c040246c19431a101e91c2ac102a503c43222/docs/multiplayer-deployment.md#L625)은 첫 구조 범위 표시의 GPU 래스터 작업과 겹쳤다. 타원을 숨기면 사라졌고 로딩 중 실제 표시를 미리 그린 두 실행에서도 재현되지 않았다. 메인 스레드 GC와 겹친 시간, 렌더 작업, 콜백 외부 공백을 따로 기록한다.

<a name="frame-pacing-diagnosis"></a><!-- bloom-anchor -->

#### 화면이 주기적으로 끊길 때 {#frame-pacing-diagnosis}

전투가 10 TPS면 틱 간격은 100ms다. 60 FPS 화면은 그 사이에 약 여섯 번 갱신해야 한다. 한 스레드에서 10ms짜리 전투 계산과 10ms짜리 그리기가 연달아 실행되면 각각은 짧아도 그 프레임의 16.67ms 예산을 넘는다. 먼저 **어떤 프레임에서 기다렸는지** 구분한다.

1. **실제 설정과 측정 경계를 고정한다.** 시작 옵션, 세션이 합의한 TPS, 카메라 배율, 기기와 동시 실행 부하를 적는다. 모니터의 주사율, rAF 콜백 간격, 렌더 종료 간격, GPU 타이머, 화면 속 물체의 표시 시각은 따로 읽는다. rAF가 계속 호출돼도 표시 시각은 멈출 수 있다.
2. **한 행을 한 프레임으로 기록한다.** 프레임 시각·직전 종료와의 간격·진행 틱 수·전투 계산·화면용 복사·보간 입력·그리기·GC 중첩·제출량을 연결한다. 틱이 겹친 프레임과 일반 프레임을 나눈다. GC가 겹쳤다면 작업 시간에 중복해서 더하지 않는다. 호출 밖 공백은 원인 미확인으로 둔다.
3. **부하를 바꿔 원인을 좁힌다.** 확대와 축소, 소수와 대규모, 고정 장면과 진행 중인 전투를 짝지어 본다. 드로우 콜이 그대로여도 정점·업로드·병력별 준비 시간이 늘 수 있다. FPS 제한은 같은 장면에서 간격 분포와 CPU 사용 시간을 함께 비교한다.
4. **분산한 비용의 행선지를 확인한다.** 동일 시드와 입력에서 기존·후보·후보·기존 순으로 틱마다 전환한 뒤 다음 실행에서 순서를 뒤집는다. 같은 틱까지 두 방식의 전투 상태가 일치할 때만 이 방법을 쓴다. 해당 틱부터 다음 틱 직전까지의 모든 프레임을 포함한다. 이월한 작업이 다음 구간에 영향을 줄 수 있어 독립 실행도 대조한다.
5. **증상별로 판단한다.** 긴 멈춤이 문제라면 50ms 초과율과 함께 25ms 초과율·중앙값·p95·최대값을 본다. 기준은 게임의 목표와 증상에 맞춘다. HUD가 전투 상태를 따라가는지, 입력을 같은 시점에 다루는지, 병력·투사체·효과가 같은 표시 시각을 읽는지 확인한다. 실제 플레이 체감은 어느 쪽 화면에서 관찰했는지 기록한다.

<a name="rally-frame-pacing"></a><!-- bloom-anchor -->

#### 쌀콩팡 1대1 최적화 사례 {#rally-frame-pacing}

근거 사례(역사)인 [쌀콩팡 0.201.0](https://github.com/byh-playground/rally-frontier/tree/80c1706597cb4fd78d40be53868c67a48be0de4f)에서 최대 축소 시 화면이 끊긴다는 제보를 따라갔다. Windows Edge·GTX 1660 Ti·412×915에서 카메라를 60%로 축소했다. 1차 고정 장면은 1280×720이었다. 초반 친구전은 테스트 주소가 20 TPS를 지정했다. 5차부터 [시작 설정](https://github.com/byh-playground/rally-frontier/blob/80c1706597cb4fd78d40be53868c67a48be0de4f/src/main.js#L11226)과 실행 중인 세션에서 확인한 기본 10 TPS를 사용했다. 각 행의 수치는 해당 실험 안에서만 비교한다.

| 회차 | 관찰과 판단 | 같은 조건에서 확인한 변화 |
| --- | --- | --- |
| [1 · 안개](https://github.com/byh-playground/rally-frontier/pull/548) | 장식물 처리에 포함된 안개 갱신을 분리했다. 높이별 결과 배열에 직접 썼다. | 마스크 생성 평균 약 0.80 → 0.04~0.05ms. 전체 프레임 개선은 불확실했다. |
| [2 · 카메라](https://github.com/byh-playground/rally-frontier/pull/549) | 줌을 줄이면 더 많은 지형이 보인다. 마지막 화면의 지형·안개 정점을 재사용했다. | 고정 화면에서 두 구간 합계 p95 1.8~2.5 → 0.5ms. 이동 중 효과는 작았다. |
| [3 · 병력과 효과](https://github.com/byh-playground/rally-frontier/pull/550) | 45기부터 541기까지 장치 제출은 18회였다. 자세 계산과 효과 대상 조회를 줄이고 사각형 정점을 공유했다. | 541기 버퍼 업로드 3.21 → 2.85MB/프레임. 16.67ms 초과 65/360 → 19/360. |
| [4 · 진영 표시](https://github.com/byh-playground/rally-frontier/pull/551) | 마름모의 직선상 중복 정점을 빼고 그리기 상태를 묶었다. | 그림자 구간 CPU 중앙값 1.3 → 0.8ms. 메시만 바꾸면 GPU 중앙값은 양쪽 0.39ms였다. |
| [5 · 타깃 탐색](https://github.com/byh-playground/rally-frontier/pull/552) | 첫 동적 교전에서 25ms 초과 80개가 모두 틱과 겹쳤다. 사거리 밖 지형 검사와 이길 수 없는 추격 후보를 줄였다. | 전투 계산 중앙값 18.6 → 10.6ms. 50ms 초과 틱 처리 프레임 42/116 → 26/116. |
| [6 · 표시 준비](https://github.com/byh-playground/rally-frontier/pull/553) | 상태 복사와 보간 입력을 따로 쟀다. 임시 배열을 줄이고 일반 병력에 없는 특수 동작 필드를 제외했다. | 화면 준비 중앙값 7.0 → 5.3ms. 소규모 친구전의 25ms 초과는 오히려 10/6,007 → 23/5,872였다. |
| 7 · FPS 제한 보류 | 약 120Hz 화면에서 30 FPS 목표를 시험했다. 평균은 30.1 FPS였지만 틱과 그리기가 겹치는 빈도가 달랐다. | 두 실행의 갱신 간격 p95가 36.7ms와 50.8ms였다. 렌더 CPU 사용 시간은 줄었지만 주기적인 끊김은 남았다. |
| [8 · 공통 기능](https://github.com/byh-playground/bloom-gamekit/pull/341) | 준비와 게시를 무조건 미루자 표시 지연이 늘었다. 직전 보간 표본이 유효할 때만 나눴다. | 50ms 초과 22/576 → 3/601. 친구전에서 HUD가 최대 두 틱 늦어져 전체 상태 이월은 보류했다. |
| [9 · 병력만 분산](https://github.com/byh-playground/rally-frontier/pull/554) | HUD와 조작은 먼저 처리하고, 같은 틱의 독립된 병력 사본만 다음 그리기 기회까지 이월했다. | 틱 처리 프레임 간격 중앙값 61.7 → 52.9ms. 전체 간격 중앙값은 29.5 → 34.5ms로 늘었다. |

**9차 채택 근거와 한계.** 다른 앱도 CPU를 사용한 고부하 환경에서 소전장 쌀·콩 300대300, 시드 1, 15~124틱을 교차 비교했다. 두 방식이 각각 같은 110개 틱을 맡았다. 모니터에 표시된 시각은 측정하지 않았다.

| 메트릭 | 측정 조건 | 동기 게시 | 병력만 분산 |
| --- | --- | ---: | ---: |
| 화면 준비 중앙값 | 틱을 처리한 프레임만 | 13.1ms | 5.6ms |
| 렌더 종료 간격 p95 / 최대 | 이월한 프레임 포함 | 85.6 / 108.4ms | 80.6 / 123.4ms |
| 25ms 초과 | 전체 프레임 | 168/265 (63.4%) | 198/283 (70.0%) |
| 50ms 초과 | 전체 프레임 | 81/265 (30.6%) | 68/283 (24.0%) |

긴 멈춤은 줄었지만 중간 길이 지연과 최대 간격은 늘었다. 다음 표본이 이전 표시 이력을 밀어내는 경우, 재기준 직후, 다음 틱이 먼저 오는 경우를 따로 검증했다. 두 실행의 125틱 체크섬은 `7e1e707c`였다. **전투 체크섬만으로는 표시 순서나 시계 차이를 잡지 못한다.** 같은 PC의 두 WebRTC 클라이언트로 쌀 25기씩 출격한 시험에서는 양쪽 합계 3,176프레임에서 HUD 틱과 전투 틱이 일치했고 병력과 투사체의 표시 시각도 일치했다.

공개 매칭 2분 36초 한 경기에서 상대 플레이어는 끊김을 느끼지 못했다고 답했다. 측정한 쪽의 rAF 간격 18,006개는 p95 8.4ms, p99 16.7ms, 최대 116.7ms였다. 상대 화면의 프레임 시간과 모바일 실기기 성능은 미측정이다. 이 수치와 앞 표의 렌더 종료 간격은 직접 비교하지 않는다.

<a name="p2"></a><!-- bloom-anchor -->

## P2 — 방치하면 쌓이는 구조 부채 {#p2}

당장 기능을 막지는 않지만, 계속 누적되면 코드를 읽고 바꾸는 비용이 빠르게 증가한다. 주기적으로 정리한다.

<a name="dead"></a><!-- bloom-anchor -->

### 사용하지 않는 코드·설정·필드 제거 {#dead}

- [DEV-015][P2] **No Dead Code** — consumer가 없는 코드·설정·필드는 삭제하고, 다시 필요해지면 현재 구조로 구현한다. 위반 판별: 참조가 0인 필드·옵션·함수가 남아 있다.

태그: #NoDeadCode

**나쁜 예**

```js
legacySpeed = 2;
oldRecoveryMode = true;
// consumer 없음
```

**좋은 예**

```text
// consumer가 없으면 삭제.
// 다시 필요할 때 현재 구조로 구현.
```

<a name="legacy"></a><!-- bloom-anchor -->

### 이관 완료 후 구 구현을 fallback으로 남기지 않기 {#legacy}

이관 완료 및 구 구현 fallback의 제거 기준은 [PM-004](project-management.md#migration)가 소유한다. 아래는 코드에서 그 정책을 적용하는 예시다.

태그: #NoLegacyFallback

**나쁜 예**

```js
if (!newSystem()) {
  legacySystem();
}
```

**좋은 예**

```js
newSystem();
// 이관 검증 후 legacy 제거
```

<a name="dry"></a><!-- bloom-anchor -->

### 코드 모양보다 지식의 중복 제거 {#dry}

- [DEV-017][P2] **DRY** — 공통화 여부는 코드 모양이 아니라 변경해야 하는 지식의 동일성으로 판단한다. 같은 지식의 중복 금지는 [DEV-001](#ownership)을 따르고, 서로 독립적으로 바뀌는 지식은 코드 모양이 같다는 이유만으로 합치지 않는다. 위반 판별: 서로 다른 규칙을 형태가 같다는 이유만으로 한 구현에 결합했다.

태그: #DRY

아래는 [DEV-001](#ownership)의 동일 지식 중복 금지를 공통 계산으로 해결한 사례다. 서로 다른 게임 규칙이 우연히 같은 수식으로 시작했더라도 독립적으로 변경되어야 한다면 같은 지식이 아니다.

**나쁜 예**

```text
// 세 모듈에 동일한
// 방어력 계산식 복사
```

**좋은 예**

```text
damageResolver.applyArmor(...)
```

<a name="yagni"></a><!-- bloom-anchor -->

### 미래를 예상한 추상화를 먼저 만들지 않기 {#yagni}

- [DEV-018][P2] **YAGNI · Rule of Three · KISS** — 미래에 사용처가 생길 것이라는 이유만으로 추상화·factory·registry를 먼저 만들지 않고, 실제 반복이 생길 때 공통화한다. 현재 필요한 의존성·플랫폼 책임 경계([DEV-006](#dependency))는 구현체 수와 무관하게 유지하되 가장 단순한 계약을 둔다. 위반 판별: 실제 경계·사용처 없이 단일 구현체를 미래 확장용 인터페이스·추상 클래스·전략 어댑터로 감쌌다.

태그: #YAGNI #RuleOfThree #KISS

이미 필요한 도메인과 네트워크/렌더/저장소 경계, Worker와 inline처럼 실제 실행 환경의 경계를 지키는 계약은 미래 기능을 예상한 추상화가 아니다. 그 경계를 지킬 수 있는 최소 함수·객체 계약으로 시작하고, 사용처가 없는 factory나 registry, 범용 전략 계층까지 덧붙이지 않는다.

**나쁜 예**

```text
// 사용처 1개인데
AbstractGenericEffectFactory
EffectProviderRegistry
EffectStrategyAdapter...
```

**좋은 예**

```js
class PoisonEffect {
  ...
}

// 실제 반복이 생길 때 공통화
```

<a name="language"></a><!-- bloom-anchor -->

### 같은 개념에는 같은 이름 {#language}

- [DEV-019][P2] **Ubiquitous Language** — 같은 개념에는 코드 전체에서 같은 이름을 쓴다. 위반 판별: 같은 뜻의 필드가 attackDelay/fireDelay/cooldown처럼 서로 다른 이름으로 존재한다.

태그: #UbiquitousLanguage

코드 식별자의 의미 일치가 이 절의 책임이다. 규칙 문서에서 통용 용어를 선택하는 기준은 [AI-000](ai-development.md#terminology)을 따른다.

**나쁜 예**

```text
attackDelay
fireDelay
attackInterval
cooldown
// 모두 같은 뜻
```

**좋은 예**

```text
attackCooldownMs
```

<a name="hierarchical-naming"></a><!-- bloom-anchor -->

### 긴 접두어 변수보다 의미 단위 계층으로 상태를 묶는다 {#hierarchical-naming}

- [DEV-020][P2] **Hierarchical Naming · Semantic Namespace** — 같은 기능에 속하는 상태는 접두어 반복 대신 기능 단위 namespace 객체로 묶고, 단위는 leaf 이름(Ms, Rad, Px)에 남긴다. 계층은 기능·소유권·하위 개념을 구분하는 데 필요한 만큼만 만든다. 위반 판별: 같은 접두어 필드가 3개 이상 평평하게 나열되거나, 의미 없는 wrapper 계층이 있다.

태그: #HierarchicalNaming #SemanticNamespace #ScopeVisibleNaming

빈도: 매우 높음 · 나중 수정비용: 중간

서로 같은 기능에 속하는 상태를 `jump.cooldown.leftMs`, `jump.power`, `jumpDurationMs`처럼 평평한 이름으로 늘어놓기보다, **기능 단위 namespace 아래에 계층적으로 묶어 스코프와 소유권을 코드 모양 자체로 드러낸다.**

**나쁜 예 — 접두어를 반복하는 Flat Naming**

```js
this.jumpPower = 12;
this.jumpCooldownDurationMs = 800;
this.jumpCooldownLeftMs = 0;
this.jumpDurationMs = 250;
```
`jumpDurationMs`처럼 기능명과 하위 의미를 변수명에 계속 이어 붙이면, 필드가 늘수록 이름이 길어지고 스코프와 계층이 문자열 접두어에만 의존하게 된다.

**좋은 예 — 기능 단위 계층**

```js
this.jump = {
  power: 12,

  cooldown: {
    durationMs: 800,
    leftMs: 0
  },

  durationMs: 250
};
```
`Jump.*`만 봐도 어느 기능의 상태인지 바로 알 수 있고, 하위 상태도 의미 단위로 묶인다.

#### 단위까지 계층 안에서 명확하게

```text
jump.cooldown.durationMs
jump.cooldown.leftMs

linear.velocity.x
linear.velocity.y

angular.velocity
angular.angleRad

rect.width
rect.height
```
단위가 중요한 값은 `Ms`, `Rad`, `Px`처럼 leaf 이름에 단위를 남긴다. 계층을 만든다고 단위 정보를 숨기지 않는다.

#### Mixin 소유권과도 맞춘다

Mixin이 소유하는 상태는 해당 Mixin의 namespace 아래에 둔다. 상태명과 메서드명이 충돌하지 않게 하고, 예시의 Host는 setVerticalVelocity(value) 메서드를 제공한다.

```js
const Jump = Base =>
  class Jump extends Base {
    constructor(...args) {
      super(...args);

      this.jumpState = {
        power: 12,
        cooldown: {
          durationMs: 800,
          leftMs: 0
        }
      };
    }

    jump() {
      if (this.jumpState.cooldown.leftMs > 0) {
        return false;
      }

      this.setVerticalVelocity(this.jumpState.power);
      this.jumpState.cooldown.leftMs =
        this.jumpState.cooldown.durationMs;

      return true;
    }
  };
```
이렇게 하면 상태 이름만 봐도 **어느 capability가 소유하는 상태인지**가 드러난다.

#### 과도한 계층은 피한다

**나쁜 예 — 의미 없이 너무 깊은 계층**

```text
Unit.State.Physics.Linear
  .Movement.Velocity.Current.x
```

**좋은 예 — 실제 의미 경계까지만**

```text
linear.velocity.x
jumpState.cooldown.leftMs
Weapon.reload.leftMs
```

**규칙:** 계층은 기능/소유권/하위 개념을 구분하는 데 필요한 만큼만 만든다. 단순히 “정리돼 보이게” 하기 위한 wrapper 계층은 추가하지 않는다.

> **판단 기준**
> 같은 접두어가 2~3개 이상 반복되기 시작한다 → namespace 후보.
> 같은 기능의 상태가 함께 생성·변경·삭제된다 → 같은 namespace에 묶기.
> 서로 다른 owner의 상태라면 같은 namespace에 억지로 넣지 않기.

<a name="abstraction"></a><!-- bloom-anchor -->

### 한 함수에서는 같은 추상화 수준 유지 {#abstraction}

- [DEV-021][P2] **Single Level of Abstraction** — 한 함수 안에서는 같은 추상화 수준의 호출만 둔다. 위반 판별: 도메인 단계 호출 사이에 저수준 API(gl.bindBuffer 등) 호출이 섞여 있다.

태그: #SingleLevelOfAbstraction #ExplicitOverImplicit

**나쁜 예**

```js
updateCombat() {
  acquireTargets();
  gl.bindBuffer(...);
  resolveDeaths();
}
```

**좋은 예**

```js
updateCombat() {
  acquireTargets();
  executeAttacks();
  resolveDeaths();
}
```

<a name="replace"></a><!-- bloom-anchor -->

### 특수 케이스가 반복되면 구조를 교체 {#replace}

- [DEV-022][P2] **Replace, Don't Layer · Refactor for Changeability** — 특수 케이스 분기가 반복되면 분기를 덧대지 않고 공통 capability/contract로 구조를 교체한다. 위반 판별: 같은 함수에 특수 케이스 else-if가 4개 이상이다.

태그: #ReplaceNotLayer #RefactorForChangeability

**나쁜 예**

```text
if (specialA) ...
else if (specialB) ...
else if (specialC) ...
else if (specialD) ...
```

**좋은 예**

```text
// 반복되는 특수 케이스의
// 공통 capability/contract를 추출
```

<a name="js-mixin"></a><!-- bloom-anchor -->

## JavaScript Mixin 구현 규약 {#js-mixin}

일반 원칙과 달리 이 섹션은 JavaScript에서 실제로 사용할 Mixin 형태를 구체화한다. 구현은 표준 JavaScript의 **Subclass Factory** 패턴을 기반으로 하고, 프로젝트에서는 읽기 쉬운 `mixin(...)` 헬퍼 하나만 공개한다.

> **핵심 공식**
> `Mixin = Base Class → Base를 extends한 Subclass를 반환하는 함수`
> Mixin끼리도 조합할 수 있고, 조합된 결과 역시 다시 Mixin으로 사용한다.

<a name="mixin-base"></a><!-- bloom-anchor -->

### 별도 Mixin 전용 Base를 만들지 않는다 {#mixin-base}

- [DEV-023][-] **Subclass Factory · No Mixin Base** — Mixin은 Base를 받아 `class extends Base`를 반환하는 Subclass Factory로 만들고, Mixin 전용 공통 Base 클래스를 두지 않는다. 위반 판별: MixinBase 같은 클래스를 상속해야만 mixin을 쓸 수 있다.

태그: #SubclassFactory #NoMixinBase

**나쁜 예**

```js
class MixinBase {}
class Unit extends MixinBase {}
```
Mixin 사용을 위해 불필요한 공통 상속축이 생긴다.

**좋은 예 — 공식적인 Subclass Factory 형태**

```js
const Position = Base =>
  class Position extends Base {
    constructor(...args) {
      super(...args);
      this.position = {
        x: 0,
        y: 0
      };
    }
  };
```
Mixin은 어떤 기존 Base Class에도 적용 가능하다.

<a name="mixin-helper"></a><!-- bloom-anchor -->

### 공개 조합 API는 mixin(...) 하나로 통일 {#mixin-helper}

- [DEV-024][-] **Composable Mixins** — 조합 API는 `mixin(Base, ...Mixins)`와 `mixin(...Mixins)` 두 형태만 쓰고, 항상 함께 필요한 Mixin은 상위 Mixin 안에서 조합해 사용처가 선행 Mixin을 반복해서 적지 않게 한다. 위반 판별: 사용처가 Position, LinearPhysics처럼 선행 Mixin을 매번 나열한다.

태그: #mixin #ComposableMixins

외부에서 알아야 할 조합 문법은 두 형태뿐이다.

```text
// Base Class + Mixins → 최종 Class
mixin(BaseClass, MixinA, MixinB)

// Mixins만 → Composite Mixin
mixin(MixinA, MixinB)
```
#### Mixin 자체 정의

```js
const RectSize = Base =>
  class RectSize extends Base {
    constructor(...args) {
      super(...args);
      this.rect = {
        width: 0,
        height: 0
      };
    }
  };
```
#### Mixin이 다른 Mixin을 포함

```js
const LinearPhysics = mixin(
  Position,

  Base => class LinearPhysics extends Base {
    constructor(...args) {
      super(...args);
      this.linear = {
        velocity: {
          x: 0,
          y: 0
        }
      };
    }

    updateLinear(dt) {
      this.position.x +=
        this.linear.velocity.x * dt;

      this.position.y +=
        this.linear.velocity.y * dt;
    }
  }
);
```
의미는 단순하다.

```text
LinearPhysics
=
Position
+
LinearPhysics 자체 기능
```
#### 여러 Mixin을 실제 Class에 적용

```js
class Unit {}

class Projectile extends mixin(
  Unit,
  LinearPhysics
) {}

class Crate extends mixin(
  Unit,
  LinearPhysics,
  AngularPhysics,
  RectSize
) {}
```
`LinearPhysics`가 이미 `Position`을 포함하므로 최종 사용자는 prerequisite를 반복해서 적지 않는다.

<a name="mixin-requirements"></a><!-- bloom-anchor -->

### 구현 시 지켜야 할 최소 규칙 {#mixin-requirements}

- [DEV-025][-] **Mixin Requirements · Dedupe · Super Chain** — Mixin constructor는 `super(...args)`로 인자를 그대로 전달하고, 같은 Mixin은 함수 identity 기준으로 한 번만 적용하며, 조합으로 해결되지 않는 Host 필드·메서드 요구만 Requires.*로 검증하고, 같은 public method를 우연히 덮어쓰지 않는다. 위반 판별: Base constructor 시그니처를 가정하거나, 같은 Mixin이 두 번 적용되거나, super 체인 없이 메서드를 덮어쓴다.

태그: #MixinRequirements #DedupingMixin #SuperChain

| 규칙                     | 내용                                                                                                                       |
|--------------------------|----------------------------------------------------------------------------------------------------------------------------|
| **Base → Subclass**      | Mixin은 Base를 받고 `class extends Base`를 반환한다.                                                                       |
| **super(...args)**       | Mixin constructor를 정의하면 Base의 constructor signature를 가정하지 말고 인자를 그대로 전달한다.                          |
| **Mixin Composition**    | 항상 필요한 다른 capability는 Mixin 내부에서 다른 Mixin을 조합해 표현한다.                                                 |
| **Deduplication**        | 같은 Mixin이 여러 의존 경로에서 들어와도 한 번만 적용한다. 문자열 이름보다 Mixin 함수 identity를 기준으로 처리한다.        |
| **Host Requirement**     | Mixin 조합으로 해결할 수 없는 Host 필드·타입·메서드 요구사항만 별도 `Requires.*` 검증 대상으로 둔다.                       |
| **Silent Override 금지** | 우연히 같은 public method를 덮어쓰는 구조는 피한다. 의도적인 lifecycle/override 조합은 `super` 체인을 명시적으로 사용한다. |

**나쁜 예 — prerequisite를 매번 직접 나열**

```js
class Projectile extends mixin(
  Unit,
  Position,
  LinearPhysics
) {}
```

**좋은 예 — Mixin 조합으로 prerequisite 압축**

```js
const LinearPhysics = mixin(
  Position,
  LinearPhysicsCore
);

class Projectile extends mixin(
  Unit,
  LinearPhysics
) {}
```

<a name="mixin-examples"></a><!-- bloom-anchor -->

### 실제 분리 기준 {#mixin-examples}

- [DEV-026][-] **Mixin Granularity** — Mixin은 실제로 따로 쓰이는 최소 capability 단위로만 나눈다. 위반 판별: 단독 사용처가 없는 Mixin이 있다.

태그: #MixinGranularity #IS_A_HAS_A_CAN_BE

Mixin은 “개념적으로 더 쪼갤 수 있다”는 이유로 나누지 않는다. **실제로 따로 사용하는 경우가 있는 최소 capability**만 분리한다.

```text
Position
RectSize
LinearPhysics
AngularPhysics
```
예를 들면:

```js
// 위치만
class Marker extends mixin(
  Unit,
  Position
) {}

// 위치 + 사각형 크기
class Panel extends mixin(
  Unit,
  Position,
  RectSize
) {}

// 위치 + 선형 물리
class Projectile extends mixin(
  Unit,
  LinearPhysics
) {}

// 위치 + 선형 물리 + 각속도 물리
class Crate extends mixin(
  Unit,
  LinearPhysics,
  AngularPhysics
) {}
```

> **판단 기준**
> 따로 실제 사용된다 → 별도 Mixin 유지.
> 항상 같이 필요하다 → 상위 Mixin이 하위 Mixin을 조합해서 압축.
> Host가 이미 소유한 객체가 필요하다 → 소유권은 Host에 두고 Requirement만 명시.

### 참고 문서

태그: #References

| 문서                                                                                                                                                      | 참고 포인트                                                        |
|-----------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------|
| [MDN — JavaScript Classes / Mix-ins](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes) | Base를 받아 Subclass를 반환하는 JavaScript Class Mixin 기본 패턴   |
| [TypeScript Handbook — Mixins](https://www.typescriptlang.org/docs/handbook/mixins.html)                        | Class expression 기반 Mixin, constrained mixin, Base 타입 요구조건 |
| [Lit — Mixins](https://lit.dev/docs/v2/composition/mixins/)                                                     | Subclass Factory 설명, lifecycle override에서 `super` 호출 관행    |
| [Open Web Components — Dedupe Mixin](https://open-wc.org/docs/development/dedupe-mixin/)                        | Mixin 의존성 중복 적용 문제와 deduplication 필요성                 |

프로젝트의 `mixin(Base, ...Mixins)` 문법은 위 Subclass Factory 패턴을 더 읽기 쉽게 사용하기 위한 얇은 조합 helper이며, JavaScript 자체의 별도 언어 기능은 아니다.

<a name="code-formatting"></a><!-- bloom-anchor -->

## 코드 포맷팅과 정적 검사 {#code-formatting}

이 규약은 모든 BLOOM 게임 저장소에 공통 적용한다. 원본을 정적 검사하고 [PM-016](project-management.md#browser-delivery)에 따라 배포 산출물도 검증한다. 실제 설정의 복사 가능한 기준본은 [code-quality 템플릿](../examples/code-quality/README.md)에 둔다. [공통 BLOOM 린트](../tools/bloom-lint/README.md)는 규칙 ID별 자동 검사·활성 범위·한계의 연결 원본이다. 반복 위반은 정적 판별이 가능한 경우 공통 린트로 자산화하되, 의미·실행 계약의 검수는 대체하지 않는다.

- [DEV-028][-] **Prettier · Single Formatting Authority** — 관리 대상 JS·HTML(인라인 script/style 포함)·CSS·JSON·Markdown은 공통 Prettier 설정(120자·공백 4칸·세미콜론·작은따옴표·trailing comma all·중괄호 공백·화살표 인수 괄호·LF)으로 포맷팅하고, 스타일 검사 규칙을 ESLint에 중복 정의하지 않는다. 위반 판별: 대상 파일에 다른 포맷이 적용됐거나 서로 다른 포맷터가 충돌한다.

- [DEV-029][-] **ESLint Recommended · Inline Script Coverage** — 브라우저 ESM에 ESLint recommended를 적용하고 HTML 안의 일반 JavaScript script도 실제로 검사하며, Node 도구 스코프와 브라우저 전역을 구별한다. 저장 시 가능한 ESLint fix를 적용한다. 위반 판별: HTML 내부 JS의 미정의 변수가 검출되지 않거나 브라우저·Node 전역이 무분별하게 섞인다.

- [DEV-030][-] **Incremental Formatting · Changed Files** — 기존 저장소는 수정한 파일부터 해당 파일 전체를 포맷팅하고, PR CI는 변경된 관리 대상 파일의 Prettier 위반과 ESLint error에서 실패한다. warning은 보고만 하고 CI는 소스를 자동 수정하지 않는다. 공통 BLOOM 린트는 소스의 인라인 ESLint 설정으로 우회하지 않고 사유가 명시된 좁은 공용 설정 예외만 검토한다. 위반 판별: 변경하지 않은 기존 파일 때문에 PR을 차단하거나 CI가 임의 커밋을 만들거나 공통 린트를 소스 주석으로 끈다.

- [DEV-031][-] **Generated Artifact Exclusion · Tooling Isolation** — GLSL·WGSL·자동 생성 파일·외부 소스는 포맷터·린터에서 제외하고, HTML/JS 안의 셰이더 영역은 국소 ignore로 보존한다. 검사 도구는 프로젝트별 devDependencies와 lockfile로 고정하고 게임 실행·배포에 빌드를 추가하지 않는다. 위반 판별: 생성 자산이 재포맷되거나 검사 도구가 게임 런타임에 포함된다.

- 대상: JS·MJS·CJS·HTML·HTM·CSS·JSON·MD·Markdown. ESLint는 JS·MJS·CJS와 HTML 내부 일반 JavaScript를 검사한다.
- 별도 GLSL·WGSL, minified 파일, 자동 생성 자산과 외부 소스는 제외한다. 셰이더가 HTML/JS 안에 있으면 가능한 최소 영역만 ignore한다.
- 변경 파일의 **파일 전체**를 포맷팅한다. 전체 레거시 저장소의 일괄 포맷팅은 별도 작업이다.
- CI는 PR 변경 파일만 검사하며 ESLint warning은 통과한다. 검사 도구는 개발 전용으로만 설치하고 게임 빌드·런타임에 추가하지 않는다.

<a name="review"></a><!-- bloom-anchor -->

## 빠른 리뷰 순서 {#review}

코드 리뷰나 새 기능 설계 때 아래 순서로 본다. 위일수록 늦게 발견했을 때 더 비싸다.

검증 코드의 보존과 3분 실행 상한, 작업 완료 시 문서 동기화는 [공통 프로젝트 관리 규칙의 검증 정책](project-management.md#verification)을 따른다. 개발 규칙에 같은 정책 원문을 중복하지 않는다.

| 순서 | 질문 | 대표 태그 |
| --- | --- | --- |
| 1    | 같은 상태의 진실/소유자가 여러 곳에 퍼져 있나?                                                                    | #SSOT #SingleOwnership                          |
| 2    | 불가능한 상태 조합을 자료구조가 허용하나?                                                                         | #StateMachine #MakeIllegalStatesUnrepresentable |
| 3    | DEV-003: 관계별 Class 구현·상태 소유자 instance method·무상태 도메인 static method·예외 근거를 diff에서 확인했나? CAN-BE를 내부 component로 우회하거나 Host가 중복 소유하지 않나?        | #IS_A_HAS_A_CAN_BE #Mixin #CapabilityOwnership |
| 4    | 객체 이름으로 behavior를 분기하나?                                                                                | #CapabilityBasedDesign                           |
| 5    | 같은 behavior의 인스턴스가 다른 값을 가질 수 있나?                                                                | #InstanceConfiguration                           |
| 6    | Core가 구체 라이브러리를 직접 알고 있나?                                                                          | #DependencyInversion                             |
| 7    | Signal을 사건 당사자가 소유하나?                                                                                  | #SignalPattern #SignalOwnership                 |
| 8 | Mixin이 Host 요구사항(Requires.*)을 명시하고, 같은 public method를 우연히 덮어쓰지 않나? | #MixinRequirements #SuperChain |
| 9 | 항상 필요한 Mixin 의존성을 상위 Mixin 조합(Composite Mixin)으로 압축했나? 반복 조합을 상속 Base로 굳히지 않았나? | #ComposableMixins #NoMixinBase |
| 10 | 기능 하나의 변경이 여러 파일로 퍼지나? | #LocalityOfChange |
| 11 | 읽기/쓰기와 내부/외부 API가 섞여 있나? | #CQS #Encapsulation #SemanticAPI |
| 12 | 같은 접두어의 상태가 평평하게 늘어나고 있나? 기능/소유권 단위 namespace로 묶을 수 있나? | #HierarchicalNaming #SemanticNamespace |
| 13 | 죽은 코드·레거시·중복·과추상화가 쌓이고 있나? | #NoDeadCode #YAGNI #DRY |
| 14 | 예외를 감싸 새로 던지거나 삼켜서 원본의 이름·스택이 로그에서 사라지나? | #FailFast #PreserveStackTrace |
| 15 | 플레이 중 처음 쓰이는 순간에 셰이더 컴파일·텍스처 업로드·오디오 디코딩·GPU 자원 할당이 일어나나? 첫 사용 프레임 시간을 봤나? | #PreloadBeforePlay #NoInGameLoad |
| 16 | 렌더 제출량(드로우콜·프로그램·삼각형)을 실행 중 읽을 수 있나? 렌더 변경 PR에 묶음 위치·증감의 코드 근거가 있나? | #DrawCallVisibility #SubmissionCountFirst |
| 17 | 개체를 10개 늘리거나 종류·텍스처를 하나 추가했을 때 드로우콜이 함께 늘어나나? | #CountIndependentDrawCalls #BatchByRenderState |
| 18 | 틱 수 설정 하나를 바꾸면 지속·주기·지연의 실제 시간이 달라지나? 시간 값이 틱·프레임 개수로 적혀 있나? | #TimeInMilliseconds #TickRateOneKnob |

> **판단 공식:**
> 우선순위 ≈ **나중에 구조를 뜯어고쳐야 하는 비용 × 발생 빈도**.
> 예시가 바로 떠오르지 않는 원칙은 일단 아래로 내리고, 실제 반복 사례가 생겼을 때 승격한다.
