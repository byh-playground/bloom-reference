---
title: BLOOM 에이전트 작업 규칙
kicker: Agent Entry Document
subtitle: 코어 19개와 팩 라우터 (전체 104개).
brand_small: 진입 문서
badges: AGENTS.md*, 코어 19개, 팩 13개
search_placeholder: 코어 검색 (전체는 전체 목록)
footer: BLOOM Reference · 진입 문서
---

> [!NOTE] **이 문서 사용법**
> 코어는 필수다. 시작 전 해당 프리셋·표면 팩의 합집합을 읽고 애매하면 관련 팩, 특정 불가 시 [전체 목록](rules/all.md)을 읽는다. 적용·위반은 ID로 보고한다. 원문은 상세 링크, 배치는 `tools/rule-packs.md.in`에서 고친다. P0~P2는 수정 비용 순이다.

<a name="contents"></a><!-- bloom-anchor -->

## 목차 {#contents}

- [코어](#core) · [라우터](#router) · [표면 트리거](#surface-triggers) · [레퍼런스](#refs)

<a name="core"></a><!-- bloom-anchor -->

## 공통 필수 코어 {#core}

[관찰 절차](rules/ai-development.md#observation-procedure)

- [AI-000][-] **Ubiquitous Language · Shared Vocabulary** — 규칙·문서를 쓸 때 사용자가 설명한 내용과 같은 뜻을 가진 통용 용어나 해시태그(SSOT, KISS, MECE, YAGNI 등)가 있으면 그 용어를 규칙 줄 앞에 함께 적는다. 용어가 뜻을 전부 덮지 못하면 용어 뒤에 차이를 한 절로 적는다. 위반 판별: 같은 뜻의 통용 용어가 있는데 규칙에 용어가 없거나, 뜻이 다른 용어를 붙였다. [상세](rules/ai-development.md#terminology)
- [AI-001][-] **XY Problem 회피 · Specification by Example** — 작업 순서는 의도 정리 → 최소 한 번 검색·비교 → 구체 동작 확정 → 구현 → 같은 사례로 검증이며, 용어가 맞았다는 이유로 사용자 의도를 이해했다고 간주하지 않는다. 위반 판별: 검색·비교 기록이나 확정한 동작 사례 없이 구현을 시작했다. [상세](rules/ai-development.md#principle)
- [AI-006][-] **One-way / Two-way Door** — 일반 개발의 되돌릴 수 없는 결정(One-way Door)은 선택지와 차이를 붙여 묻는다. [작업 권한·승인 경계](rules/ai-development.md#execution-authority)의 의도 확인·검수·사용자 지정 승인 조건은 별도로 지킨다. 되돌릴 수 있는 결정(Two-way Door)은 해석이 갈리더라도 묻지 않고, 무엇을 어떻게 하기로 했는지 사용자가 바로 알아볼 수 있게 먼저 알린 뒤 진행한다. 이미 정한 내용을 반복 승인받지 않는다. 위반 판별: 별도 승인 조건 없는 일반 개발의 되돌릴 수 있는 결정을 질문으로 멈췄거나, 해석이 갈리는 선택을 알리지 않고 진행했거나, 되돌릴 수 없는 결정을 묻지 않고 정했다. [상세](rules/ai-development.md#two-way-door)
- [AI-007][-] **Known Unknowns · Fail Loudly** — 검색이 막히거나 근거를 확보하지 못하면 검토 완료로 꾸미지 않고 미확인 범위와 영향을 먼저 알린다. 위반 판별: 미확인 범위 없이 "확인됨"으로 보고했다. [상세](rules/ai-development.md#known-unknowns)
- [AI-013][-] **Acceptance Test · Moving the Goalposts 금지** — 구현 전 확정한 정상·반례 시나리오를 그대로 실행해 관찰 결과를 비교하고, 기대 동작·실제 결과·환경·커밋·실패·미실행 범위를 보고하며, 기대 결과를 구현에 맞춰 바꾸지 않는다. 위반 판별: 함수명·수식 확인만으로 검증 완료라고 보고했거나 미실행 범위 기록이 없다. [상세](rules/ai-development.md#verification)
- [AI-014][-] **Definition of Done** — 완료 보고 전에 [PM-012](rules/project-management.md#docs)의 문서 동기화와 계약 기록을 확인하고, [PM-010](rules/project-management.md#verification-evidence)에 따라 검증·병합·공개가 각각 실제로 완료됐는지 확인하여 상태를 구분한다. 위반 판별: 확인하지 않은 완료 단계를 완료로 보고했거나 필수 계약 기록을 확인하지 않았다. [상세](rules/ai-development.md#verification)
- [AI-015][-] **Observable Evidence · Show, Don't Tell** — 완료의 기준은 코드를 쓴 것이 아니라 AI가 실제 실행 결과를 직접 본 것이다. 변경한 장면·파라미터를 실제로 실행해 관찰물(화면·연출은 스크린샷이나 키프레임, 로직·수치는 실행 로그나 출력값)을 얻어 기대 결과와 비교하고, 그 관찰물과 비교 결과를 보고에 첨부한다. 위반 판별: 관찰물 없이 "구현했다"고 보고했거나, 사용자가 직접 실행해야 결과를 알 수 있다. [상세](rules/ai-development.md#verification)
- [AI-018][-] **Cognitive Fit · Media Richness · Executable Specification** — 소통 포맷은 내용 유형에 맞춘다: 느낌·방향처럼 해석이 갈리는 것일수록 풍부한 매체(무드보드·참고 작품·이미지)로, 규칙·계약·설정·API처럼 확정된 것일수록 간결한 매체(코드·스키마·실행 가능한 목업 그대로 + 의도·제약 1~2줄)로 한다. 시각 결과는 이미지, 시간에 따른 변화는 스토리보드·키프레임·영상과 상태 다이어그램, 구조·관계는 코드로 그린 다이어그램, 개별 값 조회는 표, 패턴·추세는 차트, 절차는 번호 목록이다. 한 메시지에 여러 유형이 있으면 유형마다 나눠 쓴다. 위반 판별: 코드로 적을 수 있는 규칙·계약을 산문으로 적었거나, 시각 결과·구조·느낌을 문단으로만 설명했다. [상세](rules/ai-development.md#media)
- [AI-009][-] **Upstream First · Rule of Three** — 공통 모듈의 한계·버그를 만나면 원인과 최소 재현을 확보하고, 재사용성·API 책임 범위·하위 호환·비용을 기준으로 공통 개선 여부를 스스로 판단해 끝까지 반영한다. 공통이면 모듈 수정 → 회귀 검증 → 버전 판정·배포 → 요청 범위의 소비 게임 반영·검증, 게임 고유면 제품 계층에 두고 근거를 기록한다. 위반 판별: 제약만 보고하고 멈췄거나 게임 쪽 임시 우회로 끝냈다. [상세](rules/ai-development.md#shared-modules)
- [AI-021][-] **Reuse Before Build · Don't Reinvent the Wheel** — 기능이나 검증·측정 수단(장면 재현·캡처·리플레이·계측)을 새로 만들기 전에 공통 모듈(bloom-gamekit)의 "하려는 일 → 모듈" 색인에서 같은 일을 하는 모듈을 먼저 찾아 쓰고, 작업 보고에 확인한 모듈을 적는다. 모듈이 모자라면 게임에서 우회하거나 새로 짜지 않고 AI-009로 모듈을 고친다. 같은 일을 하는 모듈이 없을 때만 새로 만들고, 다른 게임에도 쓰일 일이면 AI-009의 Rule of Three로 모듈화를 판단한다. 위반 판별: 공통 모듈에 같은 기능이 있는데 게임 코드나 임시 스크립트에 같은 일을 하는 구현이 새로 생겼거나, 작업 보고에 확인한 모듈이 없다. [상세](rules/ai-development.md#module-first)
- [AI-024][-] **Progressive Disclosure · Table of Contents** — 스킬은 메타데이터에 사용 조건을, SKILL.md에 핵심 절차와 직접 연결된 참고 자료의 선택 기준을 둔다. 메타데이터와 목차를 뺀 Markdown 본문이 50줄 이상이면 앞에 목차를 두고, 50줄 미만은 선택으로 둔다. 목차가 있어도 필수 지시는 생략하지 않는다. BLOOM 규칙은 진입 문서의 공통 필수 코어를 항상 적용하고, 작업 시작 전에 작업 유형 프리셋과 표면 트리거에 해당하는 규칙 팩의 합집합을 읽는다. 복합 작업·범위 확장은 팩을 추가하고, 분류가 애매하면 관련 팩을 모두 추가하며, 그래도 특정할 수 없으면 전체 규칙 목록을 읽는다. 명시적으로 전체 읽기를 요구한 문서(건틀렛·스텝백 루프 등)는 끝까지 읽는다. 위반 판별: 긴 참고 문서에 목차가 없거나, 코어만 읽고 해당 팩을 읽지 않았거나, 애매한 분류에서 관련 팩을 추가하지 않았거나, 특정할 수 없는데 전체 목록으로 폴백하지 않았거나, 필수 지시를 건너뛴다. [상세](rules/ai-development.md#skill-documents)
- [PM-003][-] **SSOT · Baseline** — 작업 시작 시 기준본은 사용자 지정본 → 현재 Stable → 최근 Validated → Candidate 순서로 하나만 확정하고, 기억보다 실제 저장소·커밋 상태를 우선한다. 위반 판별: 기준 커밋·태그를 적지 않고 작업을 시작했다. [상세](rules/project-management.md#ssot)
- [PM-006][-] **Branch-PR Flow · Merge on Verified** — 작업 브랜치에서 `main` 대상 PR을 만들고, 일반 개발은 검증을 마치면 별도 승인을 묻지 않고 머지한다. 사용자가 검토 후 머지를 요구했거나 [작업 권한·승인 경계](rules/ai-development.md#execution-authority)의 별도 승인/검수 조건이 있으면 그 조건을 먼저 충족한다. 작업 전 실제 Git 상태를 확인하고, 병합된 PR·Draft·CI 실패 상태를 Stable로 착각하지 않는다. 위반 판별: 권한과 검증 조건을 충족한 일반 PR 머지를 불필요하게 미뤘거나, 필수 승인·검증 없이 머지했거나, Git 상태 확인 없이 브랜치를 만들었다. [상세](rules/project-management.md#git)
- [PM-010][-] **Evidence-based Verification · Done ≠ Released** — 검증 기록에는 환경(커밋·브라우저/기기·로드한 라이브러리·mock/fallback 여부), 실패 단계, PASS·FAIL·미실행·환경 차단 범위를 적고, mock·소프트웨어 renderer 통과를 실제 경로의 성공으로 보고하지 않는다. 구현 완료·검증 완료·Stable 승격·배포 완료를 같은 것으로 취급하지 않는다. 위반 판별: 미실행 범위 없이 전체 PASS로 보고했다. [상세](rules/project-management.md#verification-evidence)
- [PM-012][-] **Definition of Done · Docs as Code** — 작업 완료에는 변경된 API·사용법·실행 명령·운영 정책의 원본 문서 동기화가 포함된다. 새로 확정된 계약은 해당 기능의 원본 문서와 PR에 남긴다. README는 현재 프로젝트 소개·사용·실행·문서 탐색에 집중하고 기획·변경 이력·검증 기록은 해당 원본에 남긴다. 정책 원문을 여러 문서에 복제하지 않는다. 위반 판별: 해당 원본 문서가 갱신되지 않았거나 새 계약이 PR에 기록되지 않았거나 README에 날짜·버전별 변경 내역, 상세 기획·개발 기록을 누적했다. [상세](rules/project-management.md#docs)
- [PM-013][-] **KISS · Minimal Complexity** — 관리 계층(버전·호환 계층·문서·분기)은 실제 문제를 해결하는 경우에만 추가한다. 위반 판별: 사용처 없는 관리 요소가 추가되었다. [상세](rules/project-management.md#complexity)
- [PM-016][-] **Build Once · 브라우저 공통 빌드와 로딩** — 신규·기존 게임은 GameKit 공통 빌드와 로더를 사용한다. PR과 게시 CI에서 실제 배포 산출물을 검증하고 통과한 파일만 게시한다. 위반 판별: 원본을 그대로 게시하거나 공통 로더·번들·산출물 검사를 생략했다. [상세](rules/project-management.md#browser-delivery)
- [PM-017][-] **Allowlist · 일괄 작업** — 저장소 조사 전과 병합 직전 최신 bloom-world에서 `node management/scripts/status.mjs --targets --operation 작업명`으로 범위를 정한다. 조회 실패 시 중단한다. 위반 판별: 사용자 지정 없이 범위 밖을 작업했다. [상세](rules/project-management.md#lifecycle)
- [DEV-003][P0] **Class-First · IS-A / HAS-A / CAN-BE · Composition over Inheritance** — 상태와 행동을 소유하는 도메인 객체는 class로 구현한다. IS-A는 class 상속, HAS-A는 객체 composition, CAN-BE는 class mixin으로 구현한다. Mixin은 자기 상태와 행동을 소유하고 Host 소유 객체를 중복 생성하지 않는다. 순수 함수·데이터 전송 객체·근거 있는 데이터 지향 저장 구조는 허용한다. 위반 판별: 상태 객체를 외부 변경 함수 집합으로 구현하거나, 능력을 상속 계층 또는 component registry로 우회하거나, 관계에 맞지 않는 구현을 사용한다. 변경 diff에서 관계·소유권 위반이 있으면 검수 실패로 처리한다. [상세](rules/development.md#composition)

<a name="router"></a><!-- bloom-anchor -->

## 작업 유형 라우터 {#router}

완료 전 diff 대조. 명시된 루프는 [loops](rules/packs/loops.md)와 상세 전체를 먼저 읽는다.

| 작업 유형 | 추가로 읽을 팩 | 적용 조건 |
| --- | --- | --- |
| 기획·설계 | [work-design](rules/packs/work-design.md) · [structure](rules/packs/structure.md) | 새 기능·시스템 방향·구조 결정 |
| 게임플레이·시뮬레이션 | [work-design](rules/packs/work-design.md) · [structure](rules/packs/structure.md) · [sim-combat](rules/packs/sim-combat.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | 게임 로직·전투·틱 구현/수정 |
| 렌더·그래픽·UI | [structure](rules/packs/structure.md) · [render](rules/packs/render.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | 화면·연출·자산·HUD |
| 멀티·롤백 | [work-design](rules/packs/work-design.md) · [structure](rules/packs/structure.md) · [sim-combat](rules/packs/sim-combat.md) · [verify](rules/packs/verify.md) · [docs-release](rules/packs/docs-release.md) · [tooling](rules/packs/tooling.md) | 온라인·동기화·롤백·재연결 |
| 성능·저장 | [work-design](rules/packs/work-design.md) · [structure](rules/packs/structure.md) · [render](rules/packs/render.md) · [perf-storage](rules/packs/perf-storage.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | 느림·부하·저장·드로우콜 조사/최적화 |
| 버그 수정 | [structure](rules/packs/structure.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | 결함 수정. 표면별 도메인 팩 추가 |
| 리팩토링·마이그레이션 | [work-design](rules/packs/work-design.md) · [structure](rules/packs/structure.md) · [refactor-mixin](rules/packs/refactor-mixin.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | 구조 교체·이관·정리 |
| 문서 | [docs-release](rules/packs/docs-release.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | README·가이드. 정책 문서는 work-design 추가 |
| 릴리스·배포 | [verify](rules/packs/verify.md) · [docs-release](rules/packs/docs-release.md) · [tooling](rules/packs/tooling.md) | 버전·태그·배포·전달 |
| 도구·린트·CI | [work-design](rules/packs/work-design.md) · [structure](rules/packs/structure.md) · [refactor-mixin](rules/packs/refactor-mixin.md) · [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) | 생성기·린트·CI 도구 |
| 명시 호출 루프 | [loops](rules/packs/loops.md) · [work-design](rules/packs/work-design.md) · [verify](rules/packs/verify.md) | 건틀렛/스텝백/검수 명시. 작업 프리셋 병행, 상세 전체 읽기 |
| 퀄리티 검수·콘텐츠 확장 | [quality-visual](rules/packs/quality-visual.md) · [quality-fun](rules/packs/quality-fun.md) · [quality-expansion](rules/packs/quality-expansion.md) | 표준·출시 등급. 작업 프리셋 병행 |

<a name="surface-triggers"></a><!-- bloom-anchor -->

## 표면별 추가 팩 {#surface-triggers}

| 표면 | 추가 팩 |
| --- | --- |
| 새 API·HTTP·웹훅·상태·네이밍·소유권 | [structure](rules/packs/structure.md) |
| 전투·쿨다운·틱·시간·캡처·수학·리플레이 | [sim-combat](rules/packs/sim-combat.md) |
| 시뮬레이션 실행 장소·Worker·어댑터·inline 강등 | [structure](rules/packs/structure.md) · [sim-combat](rules/packs/sim-combat.md) |
| 멀티·롤백·재연결 | [sim-combat](rules/packs/sim-combat.md) · [docs-release](rules/packs/docs-release.md) |
| 커밋·버전·태그·핸드오프·GameKit 고정 | [docs-release](rules/packs/docs-release.md) |
| 렌더·셰이더·자산·드로우콜·오디오 | [render](rules/packs/render.md) |
| 저장·성능·부하·알고리즘 선택 | [perf-storage](rules/packs/perf-storage.md) |
| 공통 모듈·수치·정책·위임·병렬 | [work-design](rules/packs/work-design.md) |
| 구 구조 이관·삭제·Mixin | [refactor-mixin](rules/packs/refactor-mixin.md) |
| 테스트·CI·전달·파일 수정 | [verify](rules/packs/verify.md) · [tooling](rules/packs/tooling.md) |
| 콘텐츠 확장·새 지역·해금 | [quality-expansion](rules/packs/quality-expansion.md) |
| 새 메커닉·재미 판정 | [quality-fun](rules/packs/quality-fun.md) |
| 아트 방향·캐릭터·연출 | [quality-visual](rules/packs/quality-visual.md) |

<a name="refs"></a><!-- bloom-anchor -->

## 상황별 레퍼런스 {#refs}

| 언제 | 문서 |
| --- | --- |
| README·플레이 GIF | [README 작성 가이드](rules/readme-writing.md) |
| 플레이어 UI·HUD | [행동 중심 UX](rules/visual-ux.html#player-action-ux) · [공통 UI/UX](rules/visual-ux.html) |
| 1대1 온라인 대전 | [1대1 대전 계약](rules/visual-ux.html#duel-ux) |
| 공개 IO 방 재연결 | [공개 IO 방 계약](rules/visual-ux.html#io-room-recovery) · [릴레이](rules/project-management.md#online-relay-pages) |
| 파츠·도트 그래픽 | [그래픽 가이드](rules/graphics-production.html) · [도트 개발규칙](rules/pixel-art.md) |
| 기획·스탯·조작 | [기획](rules/game-design.html) · [조작감](rules/game-feel.md) · [STAT 사전](rules/stats.html) |
| 전투·공격·피격·타격감 | [타격감 가이드](rules/impact-feel.html#impact-control) |
| 예약 버그 | [예약 버그 QA](rules/scheduled-bug-qa.html) |
| 기능 제작 전 | [GameKit 모듈 표](https://github.com/byh-playground/bloom-gamekit#readme) |
| 알고리즘 선택 | [알고리즘 레퍼런스](algorithms/index.html) |
| 픽셀 이펙트 | [pixelfx](https://github.com/patch-gg/pixelfx) · [파티클 연구소](labs/particles.html) |
