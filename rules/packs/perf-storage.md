# 규칙 팩 · 성능·저장 (`perf-storage`)

자동 저장, 알고리즘 레퍼런스, 최적화 루프. 성능·저장·부하를 다루거나 측정할 때 읽는다.

> 생성물 · 코어: [AGENTS.md](../../AGENTS.md)

- [AI-011][-] **Dirty Flag · Debounce(maxWait) · Profile Before Optimizing** — 자동 저장은 지속 상태의 revision/dirty가 바뀔 때만 묶어서(maxWait 상한 포함) 하고, 직렬화·검증과 전체 복원을 분리하며, 큰 직렬화와 동기 I/O를 렌더 경로에서 호출하지 않는다. 저장 병목 조사·최적화에서는 비용을 별도 실측한다([PM-014](../project-management.md#verification-policy)). 위반 판별: 프레임 함수에서 변경 확인 없이 전체 스냅샷 직렬화나 localStorage.setItem을 호출한다. [상세](../ai-development.md#autosave)
- [AI-019][-] **Prior Art(내부) · Algorithm Reference First · Write Back** — 성능·최적화 작업(공간 인덱스·충돌·렌더 제출·캐시·스냅샷·스케줄링)을 시작하기 전에 알고리즘 레퍼런스(`algorithms/index.html`)에서 같은 문제의 항목·적용 상태·비교 기록과 그 저장소의 성능 기록 문서를 먼저 읽고 PR에 항목 ID로 인용한다. 기록된 결론과 반대 방향으로 구조를 바꿀 때는 같은 조건에서 후보 수·틱 시간·결과 동등성을 전후 비교해 이기는 근거를 남기고, 채택·기각과 수치를 레퍼런스 항목에 되돌려 적는다. 위반 판별: 최적화 PR에 레퍼런스 항목 인용이 없거나, 레퍼런스 결론과 반대로 구조를 바꾸면서 같은 조건 비교가 없거나, 결과가 레퍼런스에 반영되지 않았다. [상세](../ai-development.md#algorithm-reference)
- [DEV-037][P1] **Performance Profiling · Performance Budget** — 사용자가 최적화 루프를 요청하면 현재 실행 구조와 설정값을 코드에서 확인해 표로 보여준다. 기존 게임의 주기를 가져올 때는 설계 목적을 달성하는 데 필요한 작업 범위까지 확인한다. 명시된 의도와 참고 구현으로도 입력 반영이나 전송에 영향을 주는 선택을 정할 수 없으면 바꾸기 전에 개발자에게 묻는다. 기준선을 잰 뒤 병목 하나를 개선하고 같은 조건의 성능과 동작을 검증해 채택한 변경을 Git에 반영한다. 위반 판별: 코드 근거 없이 적용값을 적었거나, 목적 달성에 필요한 단계를 빼고 주기만 옮겼거나, 같은 조건의 전후 결과 없이 개선을 주장했다. 밀집 수치 경로는 TypedArray 재사용을 우선하고 정밀도·범위·번들 크기와 할당 비용을 확인한다. [상세](../development.md#performance-optimization-loop)
- [DEV-043][P0] **Data Lifecycle Management · High and Low Watermarks** — 데이터 종류별로 책임자, 보관 기한, 정리 조건, 검증 절차를 먼저 정한다. 검증에 실패하면 원본을 유지한다. 위반 판별: 정리 대상과 보호 대상을 섞거나 저장 장애로 플레이를 중단하거나 실측 없이 확보량을 표시한다. [상세](../development.md#storage-lifecycle)
- [DEV-044][P0] **Rollup · Atomicity · Idempotency** — 90일이 지난 세션과 이벤트는 기존 지표를 일별로 집계해 원본과 대조한 뒤에만 원본을 정리한다. 위반 판별: 집계 전 삭제, 같은 날짜 중복 합산, 지연 전송으로 확정 기록 부활, 조회 기간의 통계 변경 중 하나라도 발생한다. [상세](../development.md#verified-daily-rollup)
