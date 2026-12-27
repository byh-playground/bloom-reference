# 규칙 팩 · 코드 구조 (`structure`)

소유권·상태·경계·API·수명주기 등 나중 수정 비용이 큰 구조 규칙(P0/P1 중심). 코드를 만들거나 고치는 작업에서 읽는다.

> 생성물 · 코어: [AGENTS.md](../../AGENTS.md)

- [DEV-005][P0] **Instance Configuration** — 같은 behavior를 쓰는 인스턴스마다 독립된 parameter를 가질 수 있어야 한다. 위반 판별: 정적 필드나 공유 객체 하나로 모든 인스턴스의 값이 강제된다. [상세](../development.md#instance)
- [DEV-039][P0] **Simulation Off Main Thread · Load Isolation** — GameKit으로 개발하는 게임의 권위 시뮬레이션(게임 규칙·물리·AI·롤백·상태 갱신)은 싱글/멀티와 무관하게 Worker에서 실행하고, Main은 입력·렌더·UI·오디오·보간만 담당해 시뮬레이션 부하가 렌더링과 입력 반응성에 전파되지 않게 한다. 게임 규칙은 싱글과 멀티에서 동일한 원본(SSOT)을 쓰고, 전송 어댑터는 SAB → Transferable → inline 순서로 선택하며 inline은 실행 환경 폴백이지 동등한 선택지가 아니고 강등 사실은 진단에 기록하며, 진단 기록이 있는 환경 폴백은 예외 절차 대상이 아니다. GameKit을 쓰지 않는 목업·장난감 단계에서는 이 규칙을 요구하지 않으며, GameKit 기반 개발로 넘어가는 시점부터 적용한다. 예외는 기본 허용하지 않으며, 의도적으로 Main 실행을 선택하려면 왜 Worker가 불가하거나 과한지·측정된 시뮬레이션 부하·규칙 SSOT와 Worker 전환 가능 경계 유지 여부·전환 조건과 시점을 선제 보고해 사용자 허용을 받고, 허용 기록은 해당 PR이나 게임 아키텍처 문서에 남긴다. 위반 판별: GameKit 기반 게임의 권위 시뮬레이션을 의도적으로 Main에서 실행하는데 사용자 허용 기록이 없거나, 측정 기록만으로 예외를 자동 허용했거나, 싱글 전용 규칙 복사본이나 멀티 전용 판정이 있거나, 쓸 수 있는 상위 어댑터를 건너뛰고 하위 어댑터를 명시 선택했거나, inline 강등이 진단 기록 없이 일어났다. [상세](../development.md#simulation-off-main-thread)
- [DEV-008][P1] **CQS (Command-Query Separation)** — 값을 읽는 함수는 상태를 바꾸지 않는다. 위반 판별: get*/is* 함수 안에 대입이나 재계산 호출이 있다. [상세](../development.md#cqs)
- [DEV-010][P1] **Semantic API · Intention-Revealing Name** — API 이름은 구현 방법이 아니라 도메인 의미를 나타낸다. 위반 판별: 함수 이름에 자료구조나 알고리즘 단계(updateArrayAndCalculate…)가 들어 있다. [상세](../development.md#semantic)
- [DEV-040][P1] **REST · Safe Methods · Idempotency** — 관리·서비스 HTTP API는 리소스와 메서드로 설계한다. 비동기 변경은 상태 조회 주소를 반환하고, 웹훅이 있는 서비스는 이를 검증해 변경을 확정한다. 조회는 읽기 전용이다. 위반 판별: 상태 조회가 병합을 실행하거나, 중복 이벤트가 변경을 반복하거나, 브라우저를 닫으면 처리가 멈춘다. [상세](../development.md#service-http)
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
