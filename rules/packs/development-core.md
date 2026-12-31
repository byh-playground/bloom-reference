# 규칙 팩 · 개발 필수 코어 (`development-core`)

모든 코드 작성·수정 전 필수. 작업 유형과 무관하게 읽는다. 새 온라인 멀티 게임을 만들거나 싱글 게임에 멀티플레이를 추가할 때는 별도 요청이 없어도 친구 초대 링크를 기본으로 제공한다. [신규 게임 템플릿](https://github.com/byh-playground/bloom-reference/tree/main/examples/game-template)의 `mountMultiplayerLobby`를 사용하고, 친구가 링크만 열어 같은 경기에 들어오는지 두 브라우저에서 확인한다.

> 생성물 · 코어: [AGENTS.md](../../AGENTS.md)

- [DEV-001][P0] **SSOT · Single Ownership** — 같은 의미의 권위 상태·공식·판정 로직은 한 곳에서만 정의하고, 해당 상태를 생성·수정·삭제하는 책임 주체는 1개만 둔다. 같은 소유자의 여러 유효 전이와 읽기 전용 파생값·스냅샷은 별도 권위 정의가 아니다. 위반 판별: 서로 다른 책임 주체가 같은 권위 상태를 독립 수정하거나 같은 공식이 2개 이상 모듈에 정의된다. [상세](../development.md#ownership)
- [DEV-002][P0] **Make Illegal States Unrepresentable · State Machine** — 동시에 성립할 수 있는 독립 상태는 boolean으로, 상호배타 상태는 하나의 상태명과 상태별 유효 데이터로 표현한다. 요구사항을 탐색하는 동안에는 확정한 동작에 필요한 최소 상태와 전이를 둔다. 상태를 다루는 리팩토링은 가능한 상태·허용 전이·불변식부터 점검하고, 상태 소유자가 허용 조건을 만족한 전이만 적용하도록 한다. 위반 판별: 배타 상태를 여러 boolean으로 표현하거나, 상태에 맞지 않는 데이터나 허용되지 않은 전이가 실행·복원·재시도 중 생길 수 있다. [상세](../development.md#state-machine)
- [DEV-003][P0] **Class-First · IS-A / HAS-A / CAN-BE · Composition over Inheritance** — 도메인 행동은 책임별 class에 둔다. 상태 변경은 소유 객체의 instance method, 무상태 순수 계산·판정도 해당 도메인 class의 static method로 구현한다. IS-A는 class 상속, HAS-A는 객체 composition, CAN-BE는 class mixin이다. Mixin은 자기 상태·행동을 소유하고 Host 소유 객체를 중복 생성하지 않는다. DTO·스냅샷, 언어·플랫폼 계약 또는 근거 있는 데이터 지향 예외를 허용한다. 상태형 객체 리터럴·팩터리 클로저로 소유권을 감추지 않고, 일반 메서드는 prototype에서 공유한다. 위반 판별: 독립 도메인 함수, 외부 상태 변경, 능력의 상속 계층·registry 우회, 의미 없는 class 분할·포장 또는 정당화되지 않은 예외. diff에서 위반하면 검수 실패다. [상세](../development.md#composition)
- [DEV-004][P0] **Capability-based Design** — 로직 분기는 유닛명·타입명·ID·맵 이름이 아니라 capability 보유 여부와 데이터로 한다. 위반 판별: `type === "..."` 또는 맵 이름 비교로 행동이 갈린다. [상세](../development.md#capability)
- [DEV-006][P0] **Dependency Inversion** — 도메인/게임 로직은 네트워크·렌더러·저장소·프레임워크 API를 직접 호출하지 않고 교체 가능한 경계(transport 등)를 거친다. 위반 판별: 게임 로직 파일이 peer/renderer/storage API를 직접 import하거나 호출한다. [상세](../development.md#dependency)
- [DEV-007][P0] **Signal Ownership · Observer** — "내게 이런 일이 일어났다"는 통지는 발생 주체가 소유한 public Signal로 노출하고, 발신자는 구독자를 모른다. 위반 판별: 전역 이벤트 버스에 문자열 이벤트명으로 emit하거나, 발생 주체가 점수·VFX·UI 시스템을 직접 호출한다. [상세](../development.md#signal)
- [DEV-009][P1] **Encapsulation** — 외부에서 다른 객체의 내부 자료구조를 직접 조작하지 않고 의미 있는 메서드를 거친다. 위반 판별: 다른 객체의 Map/Array 필드를 외부에서 직접 add/delete한다. [상세](../development.md#encapsulation)
