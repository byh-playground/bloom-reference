---
title: BLOOM 전체 규칙 목록
kicker: All Rules
subtitle: 공통 규칙 104개 전체. 분류가 애매할 때의 폴백이자 검색용 목록.
brand_small: 전체 목록
badges: 전체 104개*, 코어 18개, 팩 14개
search_placeholder: 규칙 검색 (예: SSOT, DEV-001)
footer: BLOOM Reference · 전체 규칙 목록. 규칙 원본은 상세 문서, 배치는 tools/rule-packs.md.in.
---

<!-- bloom-toc:begin -->
## 목차

- [공통 필수 코어 (core)](#공통-필수-코어-core-pack-core)
- [작업 설계 (work-design)](#작업-설계-work-design-pack-work-design)
- [명시 호출 루프 (loops)](#명시-호출-루프-loops-pack-loops)
- [개발 필수 코어 (development-core)](#개발-필수-코어-development-core-pack-development-core)
- [코드 구조 (structure)](#코드-구조-structure-pack-structure)
- [리팩토링·Mixin (refactor-mixin)](#리팩토링mixin-refactor-mixin-pack-refactor-mixin)
- [시뮬레이션·전투·롤백 (sim-combat)](#시뮬레이션전투롤백-sim-combat-pack-sim-combat)
- [렌더·그래픽 자산 (render)](#렌더그래픽-자산-render-pack-render)
- [성능·저장 (perf-storage)](#성능저장-perf-storage-pack-perf-storage)
- [검증 정책 (verify)](#검증-정책-verify-pack-verify)
- [문서·버전·릴리스 (docs-release)](#문서버전릴리스-docs-release-pack-docs-release)
- [포맷·정적 검사 (tooling)](#포맷정적-검사-tooling-pack-tooling)
- [퀄리티·시각 (quality-visual)](#퀄리티시각-quality-visual-pack-quality-visual)
- [퀄리티·재미 (quality-fun)](#퀄리티재미-quality-fun-pack-quality-fun)
- [퀄리티·확장 (quality-expansion)](#퀄리티확장-quality-expansion-pack-quality-expansion)
<!-- bloom-toc:end -->

> [!NOTE] **전체 규칙 목록**
> 평소에는 [AGENTS.md](../AGENTS.md) 공통 코어와 해당 팩을 읽고, 모든 코드 변경 전 개발 코어를 읽는다. 분류 불가·전체 검색용 폴백. 생성물.

<a name="pack-core"></a><!-- bloom-anchor -->

## 공통 필수 코어 (`core`) {#pack-core}

모든 작업에서 항상 읽는다. 의도·완료·증거·권한·재사용·문서 동기화처럼 작업 종류와 무관하게 적용되는 규칙만 둔다.

- [AI-000][-] **Ubiquitous Language · Shared Vocabulary** — 규칙·문서를 쓸 때 사용자가 설명한 내용과 같은 뜻을 가진 통용 용어나 해시태그(SSOT, KISS, MECE, YAGNI 등)가 있으면 그 용어를 규칙 줄 앞에 함께 적는다. 용어가 뜻을 전부 덮지 못하면 용어 뒤에 차이를 한 절로 적는다. 위반 판별: 같은 뜻의 통용 용어가 있는데 규칙에 용어가 없거나, 뜻이 다른 용어를 붙였다. [상세](ai-development.md#terminology)
- [AI-001][-] **XY Problem 회피 · Specification by Example** — 작업 순서는 의도 정리 → 최소 한 번 검색·비교 → 구체 동작 확정 → 구현 → 같은 사례로 검증이며, 용어가 맞았다는 이유로 사용자 의도를 이해했다고 간주하지 않는다. 위반 판별: 검색·비교 기록이나 확정한 동작 사례 없이 구현을 시작했다. [상세](ai-development.md#principle)
- [AI-006][-] **One-way / Two-way Door** — 일반 개발의 되돌릴 수 없는 결정(One-way Door)은 선택지와 차이를 붙여 묻는다. [작업 권한·승인 경계](ai-development.md#execution-authority)의 의도 확인·검수·사용자 지정 승인 조건은 별도로 지킨다. 되돌릴 수 있는 결정(Two-way Door)은 해석이 갈리더라도 묻지 않고, 무엇을 어떻게 하기로 했는지 사용자가 바로 알아볼 수 있게 먼저 알린 뒤 진행한다. 이미 정한 내용을 반복 승인받지 않는다. 위반 판별: 별도 승인 조건 없는 일반 개발의 되돌릴 수 있는 결정을 질문으로 멈췄거나, 해석이 갈리는 선택을 알리지 않고 진행했거나, 되돌릴 수 없는 결정을 묻지 않고 정했다. [상세](ai-development.md#two-way-door)
- [AI-007][-] **Known Unknowns · Fail Loudly** — 검색이 막히거나 근거를 확보하지 못하면 검토 완료로 꾸미지 않고 미확인 범위와 영향을 먼저 알린다. 위반 판별: 미확인 범위 없이 "확인됨"으로 보고했다. [상세](ai-development.md#known-unknowns)
- [AI-013][-] **Acceptance Test · Moving the Goalposts 금지** — 구현 전 확정한 정상·반례 시나리오를 그대로 실행해 관찰 결과를 비교하고, 기대 동작·실제 결과·환경·커밋·실패·미실행 범위를 보고하며, 기대 결과를 구현에 맞춰 바꾸지 않는다. 위반 판별: 함수명·수식 확인만으로 검증 완료라고 보고했거나 미실행 범위 기록이 없다. [상세](ai-development.md#verification)
- [AI-014][-] **Definition of Done** — 완료 보고 전에 [PM-012](project-management.md#docs)의 문서 동기화와 계약 기록을 확인하고, [PM-010](project-management.md#verification-evidence)에 따라 검증·병합·공개가 각각 실제로 완료됐는지 확인하여 상태를 구분한다. 위반 판별: 확인하지 않은 완료 단계를 완료로 보고했거나 필수 계약 기록을 확인하지 않았다. [상세](ai-development.md#verification)
- [AI-015][-] **Observable Evidence · Show, Don't Tell** — 완료의 기준은 코드를 쓴 것이 아니라 AI가 실제 실행 결과를 직접 본 것이다. 변경한 장면·파라미터를 실제로 실행해 관찰물(화면·연출은 스크린샷이나 키프레임, 로직·수치는 실행 로그나 출력값)을 얻어 기대 결과와 비교하고, 그 관찰물과 비교 결과를 보고에 첨부한다. 위반 판별: 관찰물 없이 "구현했다"고 보고했거나, 사용자가 직접 실행해야 결과를 알 수 있다. [상세](ai-development.md#verification)
- [AI-018][-] **Cognitive Fit · Media Richness · Executable Specification** — 소통 포맷은 내용 유형에 맞춘다: 느낌·방향처럼 해석이 갈리는 것일수록 풍부한 매체(무드보드·참고 작품·이미지)로, 규칙·계약·설정·API처럼 확정된 것일수록 간결한 매체(코드·스키마·실행 가능한 목업 그대로 + 의도·제약 1~2줄)로 한다. 시각 결과는 이미지, 시간에 따른 변화는 스토리보드·키프레임·영상과 상태 다이어그램, 구조·관계는 코드로 그린 다이어그램, 개별 값 조회는 표, 패턴·추세는 차트, 절차는 번호 목록이다. 한 메시지에 여러 유형이 있으면 유형마다 나눠 쓴다. 위반 판별: 코드로 적을 수 있는 규칙·계약을 산문으로 적었거나, 시각 결과·구조·느낌을 문단으로만 설명했다. [상세](ai-development.md#media)
- [AI-009][-] **Upstream First · Rule of Three** — 공통 모듈의 한계·버그를 만나면 원인과 최소 재현을 확보하고, 재사용성·API 책임 범위·하위 호환·비용을 기준으로 공통 개선 여부를 스스로 판단해 끝까지 반영한다. 공통이면 모듈 수정 → 회귀 검증 → 버전 판정·배포 → 요청 범위의 소비 게임 반영·검증, 게임 고유면 제품 계층에 두고 근거를 기록한다. 위반 판별: 제약만 보고하고 멈췄거나 게임 쪽 임시 우회로 끝냈다. [상세](ai-development.md#shared-modules)
- [AI-021][-] **Reuse Before Build · Don't Reinvent the Wheel** — 기능이나 검증·측정 수단(장면 재현·캡처·리플레이·계측)을 새로 만들기 전에 공통 모듈(bloom-gamekit)의 "하려는 일 → 모듈" 색인에서 같은 일을 하는 모듈을 먼저 찾아 쓰고, 작업 보고에 확인한 모듈을 적는다. 모듈이 모자라면 게임에서 우회하거나 새로 짜지 않고 AI-009로 모듈을 고친다. 같은 일을 하는 모듈이 없을 때만 새로 만들고, 다른 게임에도 쓰일 일이면 AI-009의 Rule of Three로 모듈화를 판단한다. 위반 판별: 공통 모듈에 같은 기능이 있는데 게임 코드나 임시 스크립트에 같은 일을 하는 구현이 새로 생겼거나, 작업 보고에 확인한 모듈이 없다. [상세](ai-development.md#module-first)
- [AI-024][-] **Progressive Disclosure · Table of Contents** — 스킬 메타데이터에는 사용 조건, SKILL.md에는 핵심 절차와 참고 자료 선택 기준을 둔다. 메타데이터·목차 제외 본문 50줄 이상은 목차 필수, 미만은 선택. 목차로 필수 지시를 생략하지 않는다. BLOOM은 공통 코어를 항상 읽고 모든 코드 변경 전 개발 코어를 읽는다. 시작 전 프리셋·표면 팩의 합집합을 읽고 복합·확장·애매한 작업에 관련 팩을 추가한다. 특정 불가 시 전체 규칙, 전체 읽기 명시 문서는 끝까지 읽는다. 위반 판별: 필수 목차·지시·코어·해당 팩·폴백 누락. [상세](ai-development.md#skill-documents)
- [PM-003][-] **SSOT · Baseline** — 작업 시작 시 기준본은 사용자 지정본 → 현재 Stable → 최근 Validated → Candidate 순서로 하나만 확정하고, 기억보다 실제 저장소·커밋 상태를 우선한다. 위반 판별: 기준 커밋·태그를 적지 않고 작업을 시작했다. [상세](project-management.md#ssot)
- [PM-006][-] **Branch-PR Flow · Merge on Verified** — 작업 브랜치에서 `main` 대상 PR을 만들고, 일반 개발은 검증을 마치면 별도 승인을 묻지 않고 머지한다. 사용자가 검토 후 머지를 요구했거나 [작업 권한·승인 경계](ai-development.md#execution-authority)의 별도 승인/검수 조건이 있으면 그 조건을 먼저 충족한다. 작업 전 실제 Git 상태를 확인하고, 병합된 PR·Draft·CI 실패 상태를 Stable로 착각하지 않는다. 위반 판별: 권한과 검증 조건을 충족한 일반 PR 머지를 불필요하게 미뤘거나, 필수 승인·검증 없이 머지했거나, Git 상태 확인 없이 브랜치를 만들었다. [상세](project-management.md#git)
- [PM-010][-] **Evidence-based Verification · Done ≠ Released** — 검증 기록에는 환경(커밋·브라우저/기기·로드한 라이브러리·mock/fallback 여부), 실패 단계, PASS·FAIL·미실행·환경 차단 범위를 적고, mock·소프트웨어 renderer 통과를 실제 경로의 성공으로 보고하지 않는다. 구현 완료·검증 완료·Stable 승격·배포 완료를 같은 것으로 취급하지 않는다. 위반 판별: 미실행 범위 없이 전체 PASS로 보고했다. [상세](project-management.md#verification-evidence)
- [PM-012][-] **Definition of Done · Docs as Code** — 작업 완료에는 변경된 API·사용법·실행 명령·운영 정책의 원본 문서 동기화가 포함된다. 새로 확정된 계약은 해당 기능의 원본 문서와 PR에 남긴다. README는 현재 프로젝트 소개·사용·실행·문서 탐색에 집중하고 기획·변경 이력·검증 기록은 해당 원본에 남긴다. 정책 원문을 여러 문서에 복제하지 않는다. 위반 판별: 해당 원본 문서가 갱신되지 않았거나 새 계약이 PR에 기록되지 않았거나 README에 날짜·버전별 변경 내역, 상세 기획·개발 기록을 누적했다. [상세](project-management.md#docs)
- [PM-013][-] **KISS · Minimal Complexity** — 관리 계층(버전·호환 계층·문서·분기)은 실제 문제를 해결하는 경우에만 추가한다. 위반 판별: 사용처 없는 관리 요소가 추가되었다. [상세](project-management.md#complexity)
- [PM-016][-] **Build Once · 브라우저 공통 빌드와 로딩** — 신규·기존 게임은 GameKit 공통 빌드와 로더를 사용한다. PR과 게시 CI에서 실제 배포 산출물을 검증하고 통과한 파일만 게시한다. 위반 판별: 원본을 그대로 게시하거나 공통 로더·번들·산출물 검사를 생략했다. [상세](project-management.md#browser-delivery)
- [PM-017][-] **Allowlist · 일괄 작업** — 저장소 조사 전과 병합 직전 최신 bloom-world에서 `node management/scripts/status.mjs --targets --operation 작업명`으로 범위를 정한다. 조회 실패 시 중단한다. 위반 판별: 사용자 지정 없이 범위 밖을 작업했다. [상세](project-management.md#lifecycle)

<a name="pack-work-design"></a><!-- bloom-anchor -->

## 작업 설계 (`work-design`) {#pack-work-design}

요구 해석·조사·사례 확정·수치 초안·위임·인터뷰. 새 기능·정책·구조를 정하거나 범위가 큰 작업에서 읽는다.

- [AI-002][-] **Given-When-Then · YAGNI** — 구현 전에 "누가 어떤 상황에서 무엇을 하면 어떤 결과"를 적고, 요청에 없는 동작을 확정 사양으로 추가하지 않는다. 위반 판별: 기대 결과 문장이 없거나 요청에 없는 기능이 사양에 들어 있다. [상세](ai-development.md#given-when-then)
- [AI-003][-] **Prior Art 조사 · Primary Source** — 요청 기능의 일반적 처리 방식과 공식 문서·일차 자료를 최소 한 번 검색해 실제 내용을 읽고, 현재 API·구현과 대조한다. 위반 판별: 검색어나 결과 제목만 보고 검토를 끝냈다. [상세](ai-development.md#prior-art)
- [AI-004][-] **ADR (Decision Record)** — 사용자 요구 / 조사로 확인한 관례·기술 제약 / 이번에 적용할 동작을 나눠 비교하고 출처·조회 기준·가정을 남긴다. 위반 판별: 세 항목 중 하나가 기록에 없다. [상세](ai-development.md#decision-record)
- [AI-005][-] **Happy Path / Edge Case · Example Mapping** — 정상 사례와 해석이 갈리는 반례의 기대 결과를 구현 전에 확정한다. 위반 판별: 반례 사례가 0개다. [상세](ai-development.md#examples)
- [AI-008][-] **No Magic Number · SSOT(기준값)** — 미지정 수치 초안은 사용자 지정값·확정 계약을 우선하고, 새 값은 100·50·25·1·0.5·0.25·0.1처럼 비교하기 쉬운 값을 후보로, 연관 수치는 기준값 하나에서 배율로 파생한다. 이미 합의·구현된 수치는 요청 없이 재정규화하지 않는다. 위반 판별: 서로 독립된 임의 상수가 연관 수치로 추가되었거나, 기존 수치가 요청 없이 바뀌었다. [상세](ai-development.md#numeric-drafts)
- [AI-022][-] **Over-verification Audit · 10-minute Check** — 작업 하나(위임한 하위 작업 포함)가 10분 넘게 걸릴 것으로 예상되거나 실제로 10분을 넘기면 계속하기 전에 과검증 감사를 한다. 감사는 (1) 이 변경이 새로 건드리는 것을 적고, (2) 계획한 검증 항목마다 그것이 그 변경을 확인하는지 본 뒤 건드리지 않았거나 같은 코드 경로로 직전에 이미 확인한 항목을 빼고, (3) 판정을 증명하지 못하는 측정(실제 기기를 대변하지 못하는 에뮬레이션 시간 통계 등)은 빼고 코드 근거(정적 분석)나, 이미 있는 진단 수단으로 한 번 읽은 기기와 무관한 횟수 지표나 실제 환경의 관찰로 바꾸고(요청받지 않은 반복 측정·분포·전용 하네스는 하지 않고, 보고에는 "코드로 판단, 미측정"과 "측정함"을 구분해 적는다), (4) 요구가 중간에 늘어 작업이 커졌으면 작업·PR을 나누고, (5) 뺀 검증은 PR의 미실행 범위에 적는다. 감사를 했다는 사실과 뺀 것·남긴 것을 보고에 한 줄로 남긴다. 위반 판별: 10분을 넘긴 작업의 보고에 감사 기록(새로 건드린 것, 뺀 검증, 남긴 검증)이 없거나, 이전 작업의 검증 묶음을 규모를 다시 따지지 않고 그대로 썼거나, 진행 중인 작업에 요구를 얹으면서 나눌지 판단하지 않았다. [상세](ai-development.md#over-verification)
- [AI-023][-] **Orchestrator Interviews · Delegates by Model Tier** — 인터뷰와 개발을 동시에 진행하고 그래픽 작업처럼 병렬로 할 수 있는 작업의 효율을 높이기 위해, 사용자와 대화하는 상위 모델(오케스트레이터)은 인터뷰(해석·범위 확인, 선택지 제시, 결정 받기), 작업 분해, 지시문 작성, 결과 검증, 머지·보고를 맡고, 구현·조사·캡처·그래픽 제작 같은 실행은 작업 성격에 맞는 등급(경량·중간·상위)의 하위 에이전트에 위임한다. 하위 작업이 도는 동안 상위 모델은 사용자와의 인터뷰를 계속하고, 서로 독립인 작업은 동시에 돌린다. 위반 판별: 상위 모델이 긴 구현을 직접 하느라 사용자 질문에 답하지 못하거나 다음 결정을 받지 못한다, 서로 독립인 작업(그래픽 시안 여러 개, 서로 다른 파일 묶음의 변경, 조사)을 차례로 돌린다, 하위 에이전트의 보고를 직접 확인 없이 사용자에게 전달하거나 머지한다, 모든 작업을 같은 등급 모델에 맡긴다. [상세](ai-development.md#orchestration)
- [AI-028][-] **Intent Interview · Shared Understanding** — 사용자가 인텐트 인터뷰를 요청하거나 스텝백 루프의 의도 정합이 필요하면 한 주제씩 맥락·현재 해석·구체 사례와 선택의 차이를 제시하고 자유 응답을 받아 의도·판단 기준을 다시 설명해 사용자와 확인한다. 위반 판별: 맥락 없는 한 줄 선택지를 강요하거나, 답변의 의도를 확인하지 않고 다음 결정이나 구현으로 넘어갔다. [상세](ai-development.md#intent-interview)

<a name="pack-loops"></a><!-- bloom-anchor -->

## 명시 호출 루프 (`loops`) {#pack-loops}

사용자가 건틀렛/스텝백/검수 루프를 명시한 경우에만 읽고, 해당 상세 문서 전체 읽기 의무를 함께 따른다.

- [AI-025][-] **Independent Critic · Blind A/B** — 사용자가 건틀렛 루프나 실재 경쟁작 기준의 반복 개선을 요청하면 실제 비교 가능한 기준을 고정하고, 구현 담당과 분리된 새 컨텍스트의 평가자가 실제 산출물을 블라인드 비교하도록 하며, 사용자 지정 평가 항목을 모두 통과할 때까지 증거 기반으로 개선한다. 평가자를 호출하지 못했거나 근거가 없으면 미통과·차단으로 기록하고 자체 평가를 독립 심사로 대체하지 않는다. 위반 판별: 개발자가 스스로 A/B 승리를 판정하거나, 실제 비교물·독립 평가·항목별 결과 없이 성공을 보고했다. [상세](gauntlet-loop.md#scope)
- [AI-026][-] **Maker–Checker Review Loop · 완벽한 검증이 아니라 할 수 있는 데까지** — 애니메이션·이펙트·소리·화면처럼 느낌으로 판단하는 개선, 또는 사용자가 "검수 루프"(검수루프)를 돌려 달라고 한 작업은 방향 확인 → 비교 시안 → 사용자 승인 → 적용 → 구현자와 분리된 새 컨텍스트 검수자의 승인 → 머지 → 사용자 확인·다음 후보 순서로 하며, 검수자는 승인한 시안을 품질 기준으로 직접 본 문제만 승인 조건과 함께 반려한다. 독립 검수 자체나 필수 승인 기준을 확인하지 못했다면 완료·머지를 선언하지 않으며, 독립 승인 범위 밖의 미확인 부가 항목은 표시하고 진행을 막지 않는다. 요청이 없으면 버그 수정·리팩터링·수치 변경·한 줄 수정에는 적용하지 않는다. 위반 판별: 승인한 기준 없이 적용했거나, 검수자 승인 없이 머지했거나, 구현자가 스스로 합격을 줬거나, 독립 검수의 승인 범위 밖 미확인 부가 항목만으로 승인된 개선이 머지되지 않았다. [상세](ai-development.md#review-loop)
- [AI-027][-] **Step-Back Loop · First Principles** — 사용자가 스텝백 루프를 명시적으로 요청하면 사용자 원문·교정 이력과 실제 작업을 대조해 의도를 복원하고 사용자와 정합한 뒤, 외부 조사·목표 재검토·To-Be 설계·복잡성 검토·메트릭과 격리 실험으로 근거를 확보해 번호가 붙은 우선순위별 개선안을 제안한다. 개선 결정 및 실제 적용은 사용자에게 맡긴다. 위반 판별: 의도 정합·외부 조사·실증 없이 결론을 단정하거나, 제안의 우선순위·번호가 없거나, 명시적 승인 없이 개선을 적용·머지했다. [상세](step-back-loop.md#scope)

<a name="pack-development-core"></a><!-- bloom-anchor -->

## 개발 필수 코어 (`development-core`) {#pack-development-core}

모든 코드 작성·수정 전 필수. 작업 유형과 무관하게 읽는다.

- [DEV-001][P0] **SSOT · Single Ownership** — 같은 의미의 권위 상태·공식·판정 로직은 한 곳에서만 정의하고, 해당 상태를 생성·수정·삭제하는 책임 주체는 1개만 둔다. 같은 소유자의 여러 유효 전이와 읽기 전용 파생값·스냅샷은 별도 권위 정의가 아니다. 위반 판별: 서로 다른 책임 주체가 같은 권위 상태를 독립 수정하거나 같은 공식이 2개 이상 모듈에 정의된다. [상세](development.md#ownership)
- [DEV-002][P0] **Make Illegal States Unrepresentable · State Machine** — 동시에 성립할 수 있는 독립 상태는 boolean으로, 상호배타 상태는 하나의 상태명과 상태별 유효 데이터로 표현한다. 요구사항을 탐색하는 동안에는 확정한 동작에 필요한 최소 상태와 전이를 둔다. 상태를 다루는 리팩토링은 가능한 상태·허용 전이·불변식부터 점검하고, 상태 소유자가 허용 조건을 만족한 전이만 적용하도록 한다. 위반 판별: 배타 상태를 여러 boolean으로 표현하거나, 상태에 맞지 않는 데이터나 허용되지 않은 전이가 실행·복원·재시도 중 생길 수 있다. [상세](development.md#state-machine)
- [DEV-003][P0] **Class-First · IS-A / HAS-A / CAN-BE · Composition over Inheritance** — 도메인 행동은 책임별 class에 둔다. 상태 변경은 소유 객체의 instance method, 무상태 순수 계산·판정도 해당 도메인 class의 static method로 구현한다. IS-A는 class 상속, HAS-A는 객체 composition, CAN-BE는 class mixin이다. Mixin은 자기 상태·행동을 소유하고 Host 소유 객체를 중복 생성하지 않는다. DTO·스냅샷, 언어·플랫폼 계약 또는 근거 있는 데이터 지향 예외를 허용한다. 상태형 객체 리터럴·팩터리 클로저로 소유권을 감추지 않고, 일반 메서드는 prototype에서 공유한다. 위반 판별: 독립 도메인 함수, 외부 상태 변경, 능력의 상속 계층·registry 우회, 의미 없는 class 분할·포장 또는 정당화되지 않은 예외. diff에서 위반하면 검수 실패다. [상세](development.md#composition)
- [DEV-004][P0] **Capability-based Design** — 로직 분기는 유닛명·타입명·ID·맵 이름이 아니라 capability 보유 여부와 데이터로 한다. 위반 판별: `type === "..."` 또는 맵 이름 비교로 행동이 갈린다. [상세](development.md#capability)
- [DEV-006][P0] **Dependency Inversion** — 도메인/게임 로직은 네트워크·렌더러·저장소·프레임워크 API를 직접 호출하지 않고 교체 가능한 경계(transport 등)를 거친다. 위반 판별: 게임 로직 파일이 peer/renderer/storage API를 직접 import하거나 호출한다. [상세](development.md#dependency)
- [DEV-007][P0] **Signal Ownership · Observer** — "내게 이런 일이 일어났다"는 통지는 발생 주체가 소유한 public Signal로 노출하고, 발신자는 구독자를 모른다. 위반 판별: 전역 이벤트 버스에 문자열 이벤트명으로 emit하거나, 발생 주체가 점수·VFX·UI 시스템을 직접 호출한다. [상세](development.md#signal)
- [DEV-009][P1] **Encapsulation** — 외부에서 다른 객체의 내부 자료구조를 직접 조작하지 않고 의미 있는 메서드를 거친다. 위반 판별: 다른 객체의 Map/Array 필드를 외부에서 직접 add/delete한다. [상세](development.md#encapsulation)

<a name="pack-structure"></a><!-- bloom-anchor -->

## 코드 구조 (`structure`) {#pack-structure}

소유권·상태·경계·API·수명주기 등 나중 수정 비용이 큰 구조 규칙(P0/P1 중심). 코드를 만들거나 고치는 작업에서 읽는다.

- [DEV-005][P0] **Instance Configuration** — 같은 behavior를 쓰는 인스턴스마다 독립된 parameter를 가질 수 있어야 한다. 위반 판별: 정적 필드나 공유 객체 하나로 모든 인스턴스의 값이 강제된다. [상세](development.md#instance)
- [DEV-039][P0] **Simulation Off Main Thread · Load Isolation** — GameKit으로 개발하는 게임의 권위 시뮬레이션(게임 규칙·물리·AI·롤백·상태 갱신)은 싱글/멀티와 무관하게 Worker에서 실행하고, Main은 입력·렌더·UI·오디오·보간만 담당해 시뮬레이션 부하가 렌더링과 입력 반응성에 전파되지 않게 한다. 게임 규칙은 싱글과 멀티에서 동일한 원본(SSOT)을 쓰고, 전송 어댑터는 SAB → Transferable → inline 순서로 선택하며 inline은 실행 환경 폴백이지 동등한 선택지가 아니고 강등 사실은 진단에 기록하며, 진단 기록이 있는 환경 폴백은 예외 절차 대상이 아니다. GameKit을 쓰지 않는 목업·장난감 단계에서는 이 규칙을 요구하지 않으며, GameKit 기반 개발로 넘어가는 시점부터 적용한다. 예외는 기본 허용하지 않으며, 의도적으로 Main 실행을 선택하려면 왜 Worker가 불가하거나 과한지·측정된 시뮬레이션 부하·규칙 SSOT와 Worker 전환 가능 경계 유지 여부·전환 조건과 시점을 선제 보고해 사용자 허용을 받고, 허용 기록은 해당 PR이나 게임 아키텍처 문서에 남긴다. 위반 판별: GameKit 기반 게임의 권위 시뮬레이션을 의도적으로 Main에서 실행하는데 사용자 허용 기록이 없거나, 측정 기록만으로 예외를 자동 허용했거나, 싱글 전용 규칙 복사본이나 멀티 전용 판정이 있거나, 쓸 수 있는 상위 어댑터를 건너뛰고 하위 어댑터를 명시 선택했거나, inline 강등이 진단 기록 없이 일어났다. [상세](development.md#simulation-off-main-thread)
- [DEV-008][P1] **CQS (Command-Query Separation)** — 값을 읽는 함수는 상태를 바꾸지 않는다. 위반 판별: get*/is* 함수 안에 대입이나 재계산 호출이 있다. [상세](development.md#cqs)
- [DEV-010][P1] **Semantic API · Intention-Revealing Name** — API 이름은 구현 방법이 아니라 도메인 의미를 나타낸다. 위반 판별: 함수 이름에 자료구조나 알고리즘 단계(updateArrayAndCalculate…)가 들어 있다. [상세](development.md#semantic)
- [DEV-040][P1] **REST · Safe Methods · Idempotency** — 관리·서비스 HTTP API는 리소스와 메서드로 설계한다. 비동기 변경은 상태 조회 주소를 반환하고, 웹훅이 있는 서비스는 이를 검증해 변경을 확정한다. 조회는 읽기 전용이다. 위반 판별: 상태 조회가 병합을 실행하거나, 중복 이벤트가 변경을 반복하거나, 브라우저를 닫으면 처리가 멈춘다. [상세](development.md#service-http)
- [DEV-011][P1] **Locality of Change · Open-Closed** — 기능 하나를 추가·변경할 때 수정 위치를 최소로 하고, 새 capability는 구현 + 등록으로 끝낸다. 위반 판별: 기능 하나를 추가하려고 3개 이상 파일의 switch/if 분기를 고친다. [상세](development.md#locality)
- [DEV-012][P1] **SRP · High Cohesion / Low Coupling** — 변경 이유가 다른 코드(판정·VFX·사운드·네트워크)는 한 함수에 섞지 않고 각자 책임에서 반응한다. 위반 판별: 한 함수가 게임 판정과 표현·전송 호출을 함께 가진다. [상세](development.md#srp)
- [DEV-013][P1] **Data-Driven Design** — behavior는 코드로, 그 behavior의 수치(시간·거리·개수)는 설정 데이터로 둔다. 설정에 없는 독립 행동을 임의 플래그로 흉내 내지 않는다. 위반 판별: 타입별 if문 안에 수치 상수가 박혀 있다. [상세](development.md#data-driven)
- [DEV-014][P1] **Lifecycle · Dispose Pattern** — 객체·효과는 생성·활성·종료·정리 단계를 명시하고, dispose에서 타이머·구독·registry 참조를 모두 해제한다. 위반 판별: active=false만 바꾸고 구독·타이머가 남아 있다. [상세](development.md#lifecycle)
- [DEV-015][P2] **No Dead Code** — consumer가 없는 코드·설정·필드는 삭제하고, 다시 필요해지면 현재 구조로 구현한다. 위반 판별: 참조가 0인 필드·옵션·함수가 남아 있다. [상세](development.md#dead)
- [DEV-017][P2] **DRY** — 공통화 여부는 코드 모양이 아니라 변경해야 하는 지식의 동일성으로 판단한다. 같은 지식의 중복 금지는 [DEV-001](development.md#ownership)을 따르고, 서로 독립적으로 바뀌는 지식은 코드 모양이 같다는 이유만으로 합치지 않는다. 위반 판별: 서로 다른 규칙을 형태가 같다는 이유만으로 한 구현에 결합했다. [상세](development.md#dry)
- [DEV-018][P2] **YAGNI · Rule of Three · KISS** — 미래에 사용처가 생길 것이라는 이유만으로 추상화·factory·registry를 먼저 만들지 않고, 실제 반복이 생길 때 공통화한다. 현재 필요한 의존성·플랫폼 책임 경계([DEV-006](development.md#dependency))는 구현체 수와 무관하게 유지하되 가장 단순한 계약을 둔다. 위반 판별: 실제 경계·사용처 없이 단일 구현체를 미래 확장용 인터페이스·추상 클래스·전략 어댑터로 감쌌다. [상세](development.md#yagni)
- [DEV-019][P2] **Ubiquitous Language** — 같은 개념에는 코드 전체에서 같은 이름을 쓴다. 위반 판별: 같은 뜻의 필드가 attackDelay/fireDelay/cooldown처럼 서로 다른 이름으로 존재한다. [상세](development.md#language)
- [DEV-020][P2] **Hierarchical Naming · Semantic Namespace** — 같은 기능에 속하는 상태는 접두어 반복 대신 기능 단위 namespace 객체로 묶고, 단위는 leaf 이름(Ms, Rad, Px)에 남긴다. 계층은 기능·소유권·하위 개념을 구분하는 데 필요한 만큼만 만든다. 위반 판별: 같은 접두어 필드가 3개 이상 평평하게 나열되거나, 의미 없는 wrapper 계층이 있다. [상세](development.md#hierarchical-naming)
- [DEV-027][P1] **Fail Fast · Preserve the Original Exception** — 발생한 예외는 원본 그대로 호출 스택 위로 올리고, 새 Error로 감싸 던지거나 이벤트·콜백에 문자열로 바꿔 알리거나 삼키지 않는다. 새 예외는 내 로직이 직접 오류 조건을 판정한 경우에만 던지고, catch는 그 자리에서 실제로 복구할 수 있을 때만 쓴다. 위반 판별: catch나 이벤트 처리에서 원본 예외 대신 `new Error(...)`를 만들어 올렸거나, 원본의 이름·메시지·스택이 최상위 로그에 남지 않는다. [상세](development.md#exception)

<a name="pack-refactor-mixin"></a><!-- bloom-anchor -->

## 리팩토링·Mixin (`refactor-mixin`) {#pack-refactor-mixin}

추상화 수준·구조 교체(P2), Mixin 구현 규약, 마이그레이션 후 구 구조 정리. 리팩토링·이관·공통 도구 작업에서 읽는다.

- [DEV-021][P2] **Single Level of Abstraction** — 한 함수 안에서는 같은 추상화 수준의 호출만 둔다. 위반 판별: 도메인 단계 호출 사이에 저수준 API(gl.bindBuffer 등) 호출이 섞여 있다. [상세](development.md#abstraction)
- [DEV-022][P2] **Replace, Don't Layer · Refactor for Changeability** — 특수 케이스 분기가 반복되면 분기를 덧대지 않고 공통 capability/contract로 구조를 교체한다. 위반 판별: 같은 함수에 특수 케이스 else-if가 4개 이상이다. [상세](development.md#replace)
- [DEV-023][-] **Subclass Factory · No Mixin Base** — Mixin은 Base를 받아 `class extends Base`를 반환하는 Subclass Factory로 만들고, Mixin 전용 공통 Base 클래스를 두지 않는다. 위반 판별: MixinBase 같은 클래스를 상속해야만 mixin을 쓸 수 있다. [상세](development.md#mixin-base)
- [DEV-024][-] **Composable Mixins** — 조합 API는 `mixin(Base, ...Mixins)`와 `mixin(...Mixins)` 두 형태만 쓰고, 항상 함께 필요한 Mixin은 상위 Mixin 안에서 조합해 사용처가 선행 Mixin을 반복해서 적지 않게 한다. 위반 판별: 사용처가 Position, LinearPhysics처럼 선행 Mixin을 매번 나열한다. [상세](development.md#mixin-helper)
- [DEV-025][-] **Mixin Requirements · Dedupe · Super Chain** — Mixin constructor는 `super(...args)`로 인자를 그대로 전달하고, 같은 Mixin은 함수 identity 기준으로 한 번만 적용하며, 조합으로 해결되지 않는 Host 필드·메서드 요구만 Requires.*로 검증하고, 같은 public method를 우연히 덮어쓰지 않는다. 위반 판별: Base constructor 시그니처를 가정하거나, 같은 Mixin이 두 번 적용되거나, super 체인 없이 메서드를 덮어쓴다. [상세](development.md#mixin-requirements)
- [DEV-026][-] **Mixin Granularity** — Mixin은 실제로 따로 쓰이는 최소 capability 단위로만 나눈다. 위반 판별: 단독 사용처가 없는 Mixin이 있다. [상세](development.md#mixin-examples)
- [PM-004][-] **Replace, Then Clean Up · No Legacy Fallback** — 마이그레이션은 구 구조를 새 구조로 교체하고 새 경로의 이관을 검증한 뒤 명시적 예외 외의 구 참조·fallback·호환 계층·Legacy를 정리해 최종 검증해야 완료다. 호환 계층은 대상·Consumer·사유·범위·제거 조건을 적은 명시적 예외만 둔다. 위반 판별: 요청 없는 구 구현 fallback 분기·adapter·alias가 남아 있다. [상세](project-management.md#migration)

<a name="pack-sim-combat"></a><!-- bloom-anchor -->

## 시뮬레이션·전투·롤백 (`sim-combat`) {#pack-sim-combat}

틱·시간·결정론 캡처·피격 판정·롤백 저장. 게임플레이 로직, 전투, 멀티 동기화를 건드릴 때 읽는다.

- [AI-012][-] **Fixed Timestep / Sub-stepping · Functional ≠ Non-functional** — 논리 틱은 총 dt로 1회 갱신하고 이동·충돌처럼 세분화가 필요한 작업만 물리 하위 단계로 반복하며, 빈도 × 대상 수 × 중첩으로 총량을 계산하고 기존 진단으로 실제 호출 횟수를 읽을 수 있으면 확인하며 미측정은 구분한다. 시간·부하 등 성능 측정은 성능 문제 조사나 요청받은 최적화에서 별도로 수행한다([PM-014](project-management.md#verification-policy)). 기능 E2E 통과를 성능 근거로 쓰지 않는다. 위반 판별: AI·생성/소멸·전체 인덱스 재구축이 물리 하위 단계 횟수만큼 반복된다. [상세](ai-development.md#simulation-cadence)
- [AI-017][-] **Deterministic Capture · Parameterized Scene** — 재현 가능한 게임 장면은 고정 dt·시드 난수와 장면 파라미터(seed·설정·tick), 헤드리스 브라우저의 고정 뷰포트로 같은 조건에서 비교하며 사람 손조작으로 재현을 대신하지 않는다. 실제 네트워크·기기 입력·문서 등 장면 캡처가 검증 목적과 맞지 않는 대상은 아래 대상별 증거와 재현 조건을 사용한다. 위반 판별: 게임 장면의 재현 파라미터가 없거나, 비교 조건이 다르거나, 실제 경로가 필요한 검증을 다른 경로로 대체하고 성공으로 보고했다. [상세](ai-development.md#verification)
- [DEV-035][P1] **Time in Milliseconds · Tick Rate Is One Knob** — 시간의 뜻을 가진 값(지속·주기·지연·창·쿨다운·유지 시간)은 틱·프레임 개수가 아니라 ms로 적고 이름 끝에 `Ms`를 붙인다([DEV-020](development.md#hierarchical-naming)). 시뮬레이션 틱 수는 설정 한 곳에서만 정하고, ms 값을 틱 개수로 반올림하지 않고 경과 시간을 정수 단위로 쌓아 나머지를 이월한다. 이 누적·이월·경계 올림은 계산 자리마다 직접 구현하지 않고 공통 도우미(GameKit `deterministic`의 `tickTime`, GameKit을 쓰지 않는 코드는 같은 규칙의 도우미 하나를 한 곳에 둔다)를 쓴다. `1/60`·`60`·"N틱마다"·"N프레임 동안"처럼 틱 수를 전제한 리터럴을 코드에 쓰지 않고, 스텝마다 곱하는 감쇠·보간 계수는 dt로 계산한다. 틱 번호 자체가 뜻인 값(롤백 틱 인덱스, 리플레이의 틱 위치, 결정론 재현용 장면 파라미터 `tick=`)과 프로토콜이 틱 단위로 정한 필드는 예외다. 위반 판별: 누적·환산 코드를 계산 자리마다 따로 구현한 곳이 있거나, 틱 수 설정 하나만 바꿨을 때 지속·주기·지연의 실제 시간이 달라지는 곳이 있거나, 시간 값을 틱·프레임 개수로 적은 설정이 있거나, ms 값을 틱 개수로 반올림해 쓰는 곳이 있다(경계 예외 제외). [상세](development.md#time-in-ms)
- [DEV-036][P0] **Damage–Impulse–Action Control–Hit Reaction Separation · Poise · Super Armor** — 전투·피격·공격을 설계하거나 변경할 때 피해·물리 충격·행동 제어·피격 표현을 독립 판정하고 타격감 가이드의 공통 피격 계약을 적용한다. 작은 충격·단순 피격 연출만으로 공격을 취소하거나 무한 경직을 만들지 않으며, 강인함·행동 단계·중단 조건·재경직 보호를 병종/행동 설정으로 정의한다. 위반 판별: HP 피해나 시각 흔들림이 곧 행동 취소이고, 물리 충격 크기·행동 단계와 무관하게 공격을 중단하거나 재경직 상한이 없다. [상세](development.md#impact-control)
- [DEV-038][P0] **Rollback Netcode · B-2** — GameKit 롤백은 정상 전진에서만 절대 틱 간격으로 임시본을 만들고, 입력이 맞으면 복사·재실행 없이 확정한다. 첫 불일치 입력 직전 경계까지 보존하고 이후 임시본을 폐기한다. 실제 보정 한 번에 확정본만 최대 한 번 보충한다. 위반 판별: 저장을 위해 되감거나, 재실행 중 임시본을 만들거나, 합류용 저장을 따로 돌리거나, 과거 저장 경로를 옵션·폴백으로 되살린다. [상세](development.md#confirmed-snapshots)
- [DEV-041][P0] **Deterministic Simulation · Reproducible Builds** — 권위 상태와 입력을 만드는 수치 연산은 구현과 버전을 고정한다. 브라우저마다 결과가 달라질 수 있는 함수는 GameKit 결정론 모듈을 쓴다. 위반 판별: 같은 환경의 반복 성공만으로 재현성을 판단하거나, 호스트 Math를 다시 부르는 래퍼로 끝내거나, 다른 엔진에서 실패한 검증을 생략한다. [상세](development.md#deterministic-math)
- [DEV-042][P0] **Single Source of Truth · Replay · Idempotency** — 리플레이 지원 게임은 GameKit 재생 규격으로 빌드별 모듈을 게시한다. 경기별 원본은 한 곳에서만 확정하고 검색 색인은 원본에서 재구성할 수 있게 한다. 결제수단 등록이나 종량제 구독이 필요한 저장소를 기본으로 사용하지 않는다. 위반 판별: 월드가 게임별 판독이나 물리 빌드를 소유하거나, 원본을 두 곳에서 독립 수정하거나, 검증되지 않은 장면을 재생한다. [상세](development.md#replay-ownership)

<a name="pack-render"></a><!-- bloom-anchor -->

## 렌더·그래픽 자산 (`render`) {#pack-render}

프리로드·드로우콜·배칭·스프라이트/SVG 자산. 렌더 경로, 그래픽, UI 표현을 건드릴 때 읽는다.

- [AI-010][-] **SSOT(원본) · Derived Artifact 비커밋 · Memoization** — 기하로 렌더하는 SVG 정적 벡터 아트는 원본 SVG만 자산으로 포함하고, 공통 브라우저 로더가 시작 시 1회 컴파일·캐시하며, 생성된 메시를 배포물에 넣지 않고, 원본과 렌더를 나란히 비교한다. 위반 판별: Base64 메시나 generated resources가 번들에 있거나, 프레임마다 SVG를 파싱한다. [상세](ai-development.md#svg-assets)
- [AI-020][-] **Sprite Sheet · SVG 우선 · Onion Skin Review** — 파츠를 조립하는 신규 게임 그래픽은 편집 가능한 SVG 파츠 시트를 기본으로 하고, 원하는 표현이 SVG로 어려우면 투명 PNG 파츠 시트를 사용한다. 작업 중에 분리 파츠·조립 모습·실제 표시 크기를 담은 원격 HTML 목업 링크를 사용자에게 보내고, 받은 피드백을 반영하며 허용된 범위에서 검증과 통합까지 진행한다. 시안을 실제 인게임 애니메이션으로 옮길 때는 머지 전에 확정된 원본 시안과 실제 게임에서 캡처한 대응 프레임을 겹쳐 어니언 스킨 검수를 완료한다. 사용자가 승인을 선행 조건으로 명시한 단계에서는 그 승인을 기다린다. 위반 판별: PNG를 선택한 이유가 없거나, 작업 중 목업 링크를 전달하지 않았거나, 명시된 승인 조건을 어겼거나, 인게임 애니메이션 이관에 어니언 스킨 검수 기록이 없다. [상세](ai-development.md#sprite-production)
- [DEV-032][P1] **Preload Before Play · No In-game First-use Load** — 플레이 중 처음 쓰이는 순간에 셰이더 프로그램 컴파일·링크, 텍스처 GPU 업로드, 오디오 디코딩, GPU 자원(렌더 타깃·복사 텍스처) 할당이 일어나지 않게 한다. 플레이에 쓰이는 것은 로딩 단계에서 실제 사용 상태(조명·그림자·안개·톤 매핑 등 변종 키가 같은 조건)로 미리 컴파일·업로드·할당하고, 플레이 중 재질의 define을 바꿔 재컴파일이 일어나게 하지 않고 uniform으로 바꾼다. 화면 크기 변경 같은 플레이 밖 동작의 재할당은 예외다. 변경이 경기 중 컴파일·업로드를 만들 수 있으면 왜 만들지 않는지(예: 새 재질이 미리 준비 목록에 들어가는 위치)를 코드로 PR에 적고, 게임에 이미 있는 진단 수단으로 한 번 읽을 수 있을 때만 실제 횟수를 덧붙인다. 반복 측정은 요청받았을 때만 한다. 위반 판별: 로딩 완료 이후 플레이 중에 새 셰이더 프로그램이 컴파일되거나(렌더러의 프로그램 목록이 늘거나 `linkProgram` 호출이 생긴다), 새 이펙트의 첫 사용 프레임이 이후 프레임보다 눈에 띄게 길다. [상세](development.md#preload)
- [DEV-033][P1] **Draw Call Visibility · Submission Count First** — 실행 중인 게임에서 프레임당 렌더 제출량(드로우콜 수, 가능하면 셰이더 프로그램 수·텍스처 수·삼각형 수)을 디버그 수단으로 언제든 읽을 수 있게 유지한다. 새 재질·메시·입자·후처리·UI 레이어나 배칭 조건처럼 렌더 경로에 영향을 주는 변경은 새 물체가 어느 묶음(인스턴스·병합·배치)에 들어가고 왜 드로우콜이 늘지 않는지(또는 얼마나 느는지)를 코드로 PR 본문에 적는다. 같은 진단 수단으로 대표 장면의 전후 값을 한 번 읽을 수 있을 때만 덧붙이고 의무는 아니며, 반복 측정·분포·프레임 시간·전용 하네스는 요청받았을 때만 한다. 정적 분석으로 판단이 안 되면 먼저 그렇게 말하고 동의를 받는다. 보고에는 "코드로 판단, 미측정"과 "측정함"을 구분해 적는다. 성능 문제를 조사할 때는 원인을 추측하기 전에 제출량을 먼저 읽고 개편 전 값과 비교한다. 드로우콜을 줄이는 구현은 공통 모듈(bloom-gamekit)의 수단을 쓰고 게임마다 새로 만들지 않는다. 위반 판별: 실행 중인 게임에서 드로우콜 수를 읽을 방법이 없거나, 렌더 변경 PR에 묶음 위치·증감의 코드 근거가 없거나, 성능 문제 보고에 제출량 수치 없이 원인이 단정돼 있다. [상세](development.md#draw-call-visibility)
- [DEV-034][P1] **Count-independent Draw Calls · Batch by Render State** — 수량·종류가 늘어나는 배치 가능한 표현의 드로우콜은 개체 수나 콘텐츠 종류 수가 아니라 실제 렌더 호환 상태 묶음(지오메트리·셰이더·블렌드·레이어·패스 등)과 용량 한계에 따라 정해지게 한다. GameKit의 텍스처 배열 경로 같은 호환 자산은 한 묶음으로 관리하고, 종류의 차이는 레이어·아틀라스 영역·인스턴스 속성 등의 데이터로 표현한다. 기술·하드웨어상 필요한 비호환 상태는 아래 허용 조건으로 판단한다. 위반 판별: 같은 호환 묶음의 개체/종류/이미지가 늘 때 불필요하게 개별 드로우콜이 늘거나 개체마다 고유 재질·텍스처·캔버스를 만들어 그린다. [상세](development.md#count-independent-draw-calls)

<a name="pack-perf-storage"></a><!-- bloom-anchor -->

## 성능·저장 (`perf-storage`) {#pack-perf-storage}

자동 저장, 알고리즘 레퍼런스, 최적화 루프. 성능·저장·부하를 다루거나 측정할 때 읽는다.

- [AI-011][-] **Dirty Flag · Debounce(maxWait) · Profile Before Optimizing** — 자동 저장은 지속 상태의 revision/dirty가 바뀔 때만 묶어서(maxWait 상한 포함) 하고, 직렬화·검증과 전체 복원을 분리하며, 큰 직렬화와 동기 I/O를 렌더 경로에서 호출하지 않는다. 저장 병목 조사·최적화에서는 비용을 별도 실측한다([PM-014](project-management.md#verification-policy)). 위반 판별: 프레임 함수에서 변경 확인 없이 전체 스냅샷 직렬화나 localStorage.setItem을 호출한다. [상세](ai-development.md#autosave)
- [AI-019][-] **Prior Art(내부) · Algorithm Reference First · Write Back** — 성능·최적화 작업(공간 인덱스·충돌·렌더 제출·캐시·스냅샷·스케줄링)을 시작하기 전에 알고리즘 레퍼런스(`algorithms/index.html`)에서 같은 문제의 항목·적용 상태·비교 기록과 그 저장소의 성능 기록 문서를 먼저 읽고 PR에 항목 ID로 인용한다. 기록된 결론과 반대 방향으로 구조를 바꿀 때는 같은 조건에서 후보 수·틱 시간·결과 동등성을 전후 비교해 이기는 근거를 남기고, 채택·기각과 수치를 레퍼런스 항목에 되돌려 적는다. 위반 판별: 최적화 PR에 레퍼런스 항목 인용이 없거나, 레퍼런스 결론과 반대로 구조를 바꾸면서 같은 조건 비교가 없거나, 결과가 레퍼런스에 반영되지 않았다. [상세](ai-development.md#algorithm-reference)
- [DEV-037][P1] **Performance Profiling · Performance Budget** — 사용자가 최적화 루프를 요청하면 현재 실행 구조와 설정값을 코드에서 확인해 표로 보여준다. 기존 게임의 주기를 가져올 때는 설계 목적을 달성하는 데 필요한 작업 범위까지 확인한다. 명시된 의도와 참고 구현으로도 입력 반영이나 전송에 영향을 주는 선택을 정할 수 없으면 바꾸기 전에 개발자에게 묻는다. 기준선을 잰 뒤 병목 하나를 개선하고 같은 조건의 성능과 동작을 검증해 채택한 변경을 Git에 반영한다. 위반 판별: 코드 근거 없이 적용값을 적었거나, 목적 달성에 필요한 단계를 빼고 주기만 옮겼거나, 같은 조건의 전후 결과 없이 개선을 주장했다. 밀집 수치 경로는 TypedArray 재사용을 우선하고 정밀도·범위·번들 크기와 할당 비용을 확인한다. [상세](development.md#performance-optimization-loop)
- [DEV-043][P0] **Data Lifecycle Management · High and Low Watermarks** — 데이터 종류별로 책임자, 보관 기한, 정리 조건, 검증 절차를 먼저 정한다. 검증에 실패하면 원본을 유지한다. 위반 판별: 정리 대상과 보호 대상을 섞거나 저장 장애로 플레이를 중단하거나 실측 없이 확보량을 표시한다. [상세](development.md#storage-lifecycle)
- [DEV-044][P0] **Rollup · Atomicity · Idempotency** — 90일이 지난 세션과 이벤트는 기존 지표를 일별로 집계해 원본과 대조한 뒤에만 원본을 정리한다. 위반 판별: 집계 전 삭제, 같은 날짜 중복 합산, 지연 전송으로 확정 기록 부활, 조회 기간의 통계 변경 중 하나라도 발생한다. [상세](development.md#verified-daily-rollup)

<a name="pack-verify"></a><!-- bloom-anchor -->

## 검증 정책 (`verify`) {#pack-verify}

증거 보존, 전달물, 시나리오 E2E, 머지 전 검사 범위. 검증·테스트·전달 방식을 정하거나 바꿀 때 읽는다.

- [AI-016][-] **Ephemeral Evidence · Keep Only Reusable** — 작업 중 1회용 스크린샷·키프레임·로그·검증용 임시 코드는 보고에 첨부한 뒤 폐기한다. 영구 검증 코드의 보존은 [PM-009](project-management.md#verification-policy)를 따르고, 공통 문서의 실제 적용 사례나 제품 소개에 계속 재사용하는 관찰물은 출처와 재현 범위를 밝혀 보존한다. 위반 판별: PR에 1회용 관찰물·임시 검증 코드가 들어 있거나 재사용 목적과 정책에 맞지 않는 테스트를 남겼다. [상세](ai-development.md#verification)
- [PM-008][-] **Verified Deliverable** — 최종본으로 전달하는 파일은 검증이 끝난 것이어야 하고, Nightly·중간본은 미검증 상태를 명시할 때만 공개한다. 위반 판별: 검증 기록 없는 파일을 최종본으로 전달했다. [상세](project-management.md#delivery)
- [PM-009][-] **Scenario E2E · Time Box 180s** — 게임의 영구 회귀 검증은 고정 사용자 시나리오 E2E만 유지하고 단위 테스트는 개발 중 임시 검증에만 쓴다. 반복 사용하는 공통 검사 도구(린트·변환기·빌드 검사)의 고정 입출력 계약 검증은 도구 자체의 검증으로 유지한다. 이외 별도 테스트는 사용자 요청 범위만 허용한다. 한 번의 버그 검증 실행 전체는 180초를 넘기지 않고 벤치마크는 별도 명령으로 분리한다. 위반 판별: 버그마다 회귀 테스트가 누적되거나, 게임 단위 테스트를 공통 검사 도구의 예외로 남기거나, 버그 검증 실행이 180초를 넘는다. [상세](project-management.md#verification-policy)
- [PM-014][-] **Correctness Gate · Fast Feedback** — 머지 전 검사(PR 체크·CI·로컬 사전 검증)는 로직 정합성(기대 동작과 실제 동작의 일치)만 확인하는 과정이다. 부하·성능·할당·프레임 시간을 측정하는 로직은 머지 전 검사에 절대 넣지 않고, 별도 명령·별도 실행으로 분리한다. 위반 판별: PR 체크나 사전 검증 실행 목록에 반복 부하·타이밍 측정·벤치마크가 들어 있거나, 성능 수치로 머지를 막는다. [상세](project-management.md#verification-policy)

<a name="pack-docs-release"></a><!-- bloom-anchor -->

## 문서·버전·릴리스 (`docs-release`) {#pack-docs-release}

버전 판정, 태그, 커밋, 핸드오프, GameKit 버전 고정. 문서·릴리스·배포 작업에서 읽는다.

- [PM-001][-] **SemVer (제품 세대 기준 MAJOR)** — 버전 판정은 제품 세대 변경 → MAJOR, 비호환 변경 → MINOR, 호환되는 의미 있는 변경 → PATCH, 외부 동작·계약이 같은 내부 정리 → 버전 유지 순서로 한다. 위반 판별: 순수 리팩터링·문서 수정에 PATCH를 올렸거나, 비호환 변경에 PATCH만 올렸다. [상세](project-management.md#version-decision)
- [PM-002][-] **Single Version · KISS** — 기능·모듈별 별도 버전을 만들지 않고 메인 버전 하나만 둔다. 런타임 호환성 판정에 반드시 필요한 기술 식별자만 메인 버전과 분리해 둔다. 위반 판별: Consumer가 없는 `*_VERSION` 상수가 있다. [상세](project-management.md#version-split)
- [PM-005][-] **Immutable Tags · Release Channels** — 릴리즈 프리뷰는 해당 Git 태그에 고정한 스냅샷을 사용한다. Nightly는 `main` 푸시마다 자동 태그이고, Stable은 커밋 SHA·제품 버전·검증 승인을 명시할 때만 만들며, 과거 태그를 재지정·삭제하지 않는다. 위반 판별: 태그를 다른 커밋으로 옮겼거나 Nightly를 Stable로 표시했다. [상세](project-management.md#tag-preview)
- [PM-007][-] **Conventional Commits (한국어·대괄호 prefix)** — 커밋 메시지는 한국어로 쓰고, 첫 줄에 `[bug-fix]`·`[feature]`·`[refactor]`·`[performance]`·`[docs]`·`[test]`·`[build]` prefix와 변경 목적을 적는다. 위반 판별: prefix가 없거나 첫 줄에 목적이 없다. [상세](project-management.md#commit)
- [PM-011][-] **Handoff Document** — 작업 공간을 옮길 때는 기준본·메인 버전·커밋·완료/진행/남은 작업·중요 결정·폐기 방향·검증 결과·다음 작업 순서를 담은 핸드오프를 쓴다. 위반 판별: 요약만 있고 다음 작업 순서나 기준 커밋이 없다. [상세](project-management.md#handoff)
- [PM-015][-] **GameKit Immutable Version Pin** — 게임의 GameKit 배포 모듈은 [GameKit 배포 계약](https://github.com/byh-playground/bloom-gamekit/blob/main/README.md)에 따라 v 없는 불변 버전 태그로 고정한다. 커밋 해시·브랜치로 대체하지 않고 importmap과 lock은 GameKit `project/gamekit-pin.mjs` 생성 도구를 사용한다. 재현 증거인 커밋·파일 해시 기록은 유지한다. 위반 판별: GameKit 모듈 URL이 해시·브랜치로 고정됐거나 수동 생성으로 공식 계약과 어긋났다. [상세](project-management.md#gamekit-pin)

<a name="pack-tooling"></a><!-- bloom-anchor -->

## 포맷·정적 검사 (`tooling`) {#pack-tooling}

Prettier·ESLint·생성물 제외 규약. 코드 파일을 만들거나 고치거나 검사 도구를 바꿀 때 읽는다.

- [DEV-028][-] **Prettier · Single Formatting Authority** — 관리 대상 JS·HTML(인라인 script/style 포함)·CSS·JSON·Markdown은 공통 Prettier 설정(120자·공백 4칸·세미콜론·작은따옴표·trailing comma all·중괄호 공백·화살표 인수 괄호·LF)으로 포맷팅하고, 스타일 검사 규칙을 ESLint에 중복 정의하지 않는다. 위반 판별: 대상 파일에 다른 포맷이 적용됐거나 서로 다른 포맷터가 충돌한다. [상세](development.md#code-formatting)
- [DEV-029][-] **ESLint Recommended · Inline Script Coverage** — 브라우저 ESM에 ESLint recommended를 적용하고 HTML 안의 일반 JavaScript script도 실제로 검사하며, Node 도구 스코프와 브라우저 전역을 구별한다. 저장 시 가능한 ESLint fix를 적용한다. 위반 판별: HTML 내부 JS의 미정의 변수가 검출되지 않거나 브라우저·Node 전역이 무분별하게 섞인다. [상세](development.md#code-formatting)
- [DEV-030][-] **Incremental Formatting · Changed Files** — 기존 저장소는 수정한 파일부터 해당 파일 전체를 포맷팅하고, PR CI는 변경된 관리 대상 파일의 Prettier 위반과 ESLint error에서 실패한다. warning은 보고만 하고 CI는 소스를 자동 수정하지 않는다. 공통 BLOOM 린트는 소스의 인라인 ESLint 설정으로 우회하지 않고 사유가 명시된 좁은 공용 설정 예외만 검토한다. 위반 판별: 변경하지 않은 기존 파일 때문에 PR을 차단하거나 CI가 임의 커밋을 만들거나 공통 린트를 소스 주석으로 끈다. [상세](development.md#code-formatting)
- [DEV-031][-] **Generated Artifact Exclusion · Tooling Isolation** — GLSL·WGSL·자동 생성 파일·외부 소스는 포맷터·린터에서 제외하고, HTML/JS 안의 셰이더 영역은 국소 ignore로 보존한다. 검사 도구는 프로젝트별 devDependencies와 lockfile로 고정하고 게임 실행·배포에 빌드를 추가하지 않는다. 위반 판별: 생성 자산이 재포맷되거나 검사 도구가 게임 런타임에 포함된다. [상세](development.md#code-formatting)

<a name="pack-quality-visual"></a><!-- bloom-anchor -->

## 퀄리티·시각 (`quality-visual`) {#pack-quality-visual}

톤 통일·시안 선행·모바일 터치 실측·골든셋. 아트 방향·캐릭터·연출 작업에서 읽는다. 적용 등급은 QLT-001, 근간은 QLT-010(세계관의 확장)을 따른다.

- [QLT-006][P1] **Tone Match · 기존 요소 옆에서 판정** — 새 리소스와 캐릭터는 단독 캡처가 아니라 기존 캐릭터·요소 옆에 놓고 표정·비율·실루엣·팔레트 톤이 통일되는지 판정한다. 보스도 예외가 아니며, 보스라는 이유로 표정 톤만 어둡게 바꾸지 않는다. 위반 판별: 기존 요소와 나란히 놓은 캡처 없이 톤 일치를 보고했거나, 카툰풍이라는 이유만으로 채택했다. [상세](quality.md#visual)
- [QLT-007][P1] **Concept First · 시안 선행** — 캐릭터는 시안 이미지 → 모델링·스프라이트 제작 → 프리뷰를 시안과 비교 → 인게임 순서로 만든다. 시안 없이 코드 프리미티브(구·원통 조합)로 캐릭터 형태를 때우지 않으며, 이미지는 뽑을 때부터 인게임에 쓸 수 있는 형태(캐릭터 시안·파츠 아틀라스)로 뽑는다. 위반 판별: 시안이나 시안 대비 프리뷰 비교 없이 캐릭터를 인게임에 넣었다. [상세](quality.md#visual)
- [QLT-008][P1] **Mobile Touch Evidence · 터치 실측** — 모바일 검수는 해상도 캡처만으로 하지 않는다. 실제 터치 탭과 멀티터치로 버튼 경로까지 눌러 확인하고, 헤드리스 검증과 실기기 체감·프레임 확인을 구분해 보고한다. PC 게임이어도 모바일 버튼·터치 조작을 처음부터 넣는다. 위반 판별: 캡처·데스크톱 클릭만으로 모바일 검수 완료라고 보고했다. [상세](quality.md#visual)
- [QLT-009][P1] **Golden Set · 캡처 상한** — 취향 판정은 추상 설명이 아니라 [quality/golden/manifest.json](../quality/golden/manifest.json)의 통과·탈락 캡처 쌍으로 고정하고, 새 결과물은 골든 항목과 쌍대 비교한다. 골든 항목은 최대 50개, 항목당 통과 1장과 탈락 1장까지만 두며, 캡처는 장변 1280px 이하·파일당 300KB 이하·전체 30MB 이하로 유지한다. 없는 캡처를 있는 것처럼 기록하지 않고 capture_status로 정직하게 표시한다. 통과 골든은 사용자가 렌더 퀄리티 기준 이상으로 판정한 사례만 들어가며, 개선 전후 쌍의 후(後)가 자동으로 통과가 되지 않는다. 개선됐으나 기준 미달인 캡처는 improved-below-bar로 표시해 전후 비교 자료로만 쓴다. 위반 판별: 골든 비교 없이 취향 일치를 주장했거나, 상한을 넘는 캡처를 쌓았거나, 사용자 판정 없이 캡처를 통과로 표시했다. [상세](quality.md#visual)
- [QLT-013][P1] **Physicality & Temporal Coherence · 실제 동작 검증** — 모든 게임의 대표 상호작용을 입력부터 회복까지 실제로 실행한다. G1은 시뮬·표시 관측으로 인과, 공간, 객체 연속성을 검사하고 G3은 같은 실행의 실시간 영상으로 체감을 비교한다. 물리를 표현한 곳에서는 물리 결과로 증명하며, 추상 동작은 의도한 전환을 검증한다. 정지 화면·효과·평균 점수는 실패나 미측정을 상쇄하지 않는다. 위반 판별: [동작 루브릭](../quality/rubric/motion.md)의 해당 축을 관측하지 않고 통과시켰다. [상세](quality.md#visual)

<a name="pack-quality-fun"></a><!-- bloom-anchor -->

## 퀄리티·재미 (`quality-fun`) {#pack-quality-fun}

적용 등급·게이트 스택·재미 게이트·봇 밴드·피드백 환류. 새 메커닉·밸런스 수치·재미 판정 작업에서 읽는다. 근간은 QLT-010(세계관의 확장)이며, 재미 판정 용어 원본은 `quality/fun-terms.md`다.

- [QLT-001][P1] **Applicability Grade · 적용 등급 선언** — 퀄리티 팩을 여는 작업은 시작 전에 적용 등급(미적용·가벼움·표준·출시)을 선언한다. 미적용은 버그 수정·리팩터링·문서·도구·CI·멀티 인프라로 퀄리티 팩을 읽지 않고, 가벼움은 작은 렌더·UI 변경과 수치 미세 조정으로 트리거된 팩 1개의 규칙 줄과 전후 캡처·톤 확인만 하며, 표준은 새 기능·콘텐츠·시스템과 새 게임 토이로 관련 팩과 루브릭 자가 점검을 하고, 출시·명시 루프는 릴리스와 건틀렛·검수 명시로 게이트 전체를 적용한다. 등급을 낮출 때는 이유를 보고에 남기고, 출시 등급 하향은 사용자 허용이 필요하며, 사용자가 보고 판단할 결과물은 최소 표준으로 본다. 위반 판별: 등급 선언 없이 퀄리티 게이트를 적용하거나 생략했거나, 출시 등급을 임의로 낮췄다. [상세](quality.md#grades)
- [QLT-002][P1] **Gate Stack · 머지 게이트와 분리** — 퀄리티 검사는 G0 기본값(템플릿·린트·핀), G1 실행(부팅·모바일 터치·프레임·행동 인과 관측), G2 봇 지표 밴드, G3 시각·동작 루브릭과 골든 비교, G4 사용자 취향 판정의 게이트 스택으로 나눈다. G2와 G3은 [PM-014](project-management.md#verification-policy)에 따라 PR 머지 게이트에 넣지 않고 별도 명령·마일스톤 게이트로 실행하며, 영구 회귀는 [PM-009](project-management.md#verification-policy)의 고정 시나리오 E2E와 180초 상한을 따른다. 전제 조건 위반은 런타임 no-op·경고로 완화하지 말고 린트·CI에서 먼저 잡는다. 위반 판별: 봇 밴드나 시각 루브릭 결과로 머지를 막았거나, 전제 위반을 런타임에서 조용히 넘겼다. [상세](quality.md#grades)
- [QLT-003][P1] **Fun Gate First · 재미 게이트 사전 동결** — 새 게임과 새 시스템은 구조·콘텐츠를 굳히기 전에 그레이박스 토이로 핵심 재미를 먼저 검증하고, 빌드 전에 재미 게이트(첫 보상·첫 전투까지 시간, 의미 있는 결정 간격, 실패 후 복귀)를 수치로 동결한다. 첫 재미까지의 시간은 신규 유저 기준으로 재며, 기준을 만든 뒤 결과물에 맞춰 게이트를 옮기지 않는다. 새 메커닉은 [재미 용어 사전](../quality/fun-terms.md)의 핵심 체험 유도(★F), 자원과 행동의 결합(★H), 핵심 루프 선체험(7번)을 관련 설계의 검수 질문으로 사용한다. 위반 판별: 재미 검증 없이 콘텐츠·구조부터 만들었거나, 동결한 게이트를 결과에 맞춰 바꿨다. [상세](quality.md#fun)
- [QLT-004][P1] **Degenerate Strategy · 봇 밴드** — 밸런스는 퇴화 전략 봇(한 가지만 반복)과 실력 단계 봇(random·reasonable·lookahead)을 같은 시드로 돌려 지배 전략과 죽은 선택지를 찾고, 지표는 [quality/bands.json](../quality/bands.json)의 밴드와 비교한다. 밴드 수치는 시작 가설이며 게임별 오버라이드는 게임 레포 스펙에 기록하고, 밴드를 푸는 변경은 이유를 남긴 결정이 필요하다(래칫). 위반 판별: 지배 전략 검사 없이 밸런스를 확정했거나, 밴드를 조용히 풀었다. [상세](quality.md#fun)
- [QLT-005][P1] **Feedback Conversion · 피드백 환류** — 사용자 피드백은 일회성 수정으로 끝내지 않고 [quality/feedback-inbox.md](../quality/feedback-inbox.md)에 기록한 뒤 분류해 규칙·린트·밴드·골든 항목·체크리스트·접은 방향 중 하나로 변환하고, 변환처 ID를 남긴다. 승인을 물을 때는 이름만 던지지 말고 실제로 적용될 문구·조건·판정 예시를 먼저 보인다. 위반 판별: 같은 피드백이 변환 기록 없이 반복되거나, 문구·예시 없이 승인만 물었다. [상세](quality.md#fun)
- [QLT-014][P1] **External Inspiration · 외부 자극 기반 개선** — 새 게임·주요 재미 개선의 표준 등급 또는 출시·명시 퀄리티 루프에서 조사 담당은 실제 상용작 플레이 또는 실제 플레이 영상에서 어떤 행동과 결과가 재미를 만드는지 관찰하고, 출처·관찰 구간·추출한 원리·현재 게임에 적용할 후보를 제시한다. 독립 조사 역할은 구현의 기존 해법에 갇히지 않도록 새로운 가설을 공급하며 독립 검수와 구분한다. 기존 게임의 문서·이름만 나열하거나 레퍼런스의 표면을 복제하지 않는다. 제작 전에 확인 가능한 방식으로 원리를 시험하며, 실제 플레이를 못 했으면 영상 관찰과 미확인 범위를 구분한다. 위반 판별: 실제 플레이 자료 관찰·새 설계 가설 없이 기존 해법의 반복 수정만 진행했거나, 문서 조사만으로 플레이 관찰을 주장했다. [상세](quality.md#fun)
- [QLT-015][P1] **Design Edge Cases · 기획 엣지케이스 검수** — 새 핵심 규칙·경제·성장·전투 및 명시 재미 루프는 정상 작동뿐 아니라 규칙의 결합, 한계 상태, 회수·복구·반복 행동이 목표 재미를 무력화하는 반례를 찾고 재현한다. 예상 목표·반례의 행동·실제 결과·원인·수정 후 동일 시나리오를 기록한다. 퇴화 전략 분포는 QLT-004, 실제 행동과 효과는 QLT-013을 사용하며, 봇 결과와 유저의 재미 판정을 분리한다. 위반 판별: 기능 정상 동작만으로 재미를 통과시켰거나, 의미 없는 행동으로 본래의 손실·위험·성장 선택을 무한 상쇄할 수 있는 재현 가능한 반례를 그대로 방치하고 완료를 주장했다. [상세](quality.md#fun)

<a name="pack-quality-expansion"></a><!-- bloom-anchor -->

## 퀄리티·확장 (`quality-expansion`) {#pack-quality-expansion}

세계관의 확장·확장 사다리·캡처 정렬. 콘텐츠 확장·새 지역·해금 작업에서 읽는다. 적용 등급은 QLT-001을 따르며, 확장 판정 용어 원본은 `quality/fun-terms.md`다.

- [QLT-010][P1] **Worldview Expansion · 세계관의 확장** — 게임 퀄리티의 근간이다. 콘텐츠를 늘리라는 요청은 분량·개수의 추가가 아니라 플레이어가 세계를 이해하고 경험하는 개념 자체를 넓히는 변화를 계속 추가하라는 뜻으로 해석한다. 새 대상·공간·규칙·관계·행동은 앞선 경험을 재해석하고 새로운 판단이나 경험을 가능하게 해야 한다. 확장은 실제 플레이의 행동·판단·이해 변화와 관찰 가능한 시각적 차별성을 함께 보여야 한다. 공간·규칙(동사)·실루엣/종·빛과 색·밀도와 생활 다섯 축 중 최소 두 축의 변화는 시각적 확장의 기준이며, 그것만으로 세계관 확장을 보증하지 않는다. 팔레트 스왑, 크기·수치·개수만 바뀐 복제품, 동일 규칙의 반복, UI 해금만으로는 세계관이 확장되지 않는다. [결과 차별성(★G)](../quality/fun-terms.md#g-결과-차별성-outcome-differentiation--우선순위-3910번의-확장-검증)은 새 상호작용의 실제 결과와 다음 판단 차이를 검증하는 기준이다. 위반 판별: 이전과 다른 경험·개념을 설명하고 실제 플레이로 보여 주지 못했거나, 분량·복제 개수·시각적 차이만으로 콘텐츠 확장 완료를 주장했다. [상세](quality.md#expansion)
- [QLT-011][P1] **Expansion Ladder · 확장 사다리 사전 표** — 콘텐츠 확장은 코딩 전에 [확장 사다리 양식](../quality/templates/expansion-ladder.md)으로 단계마다 이전 이해 → 새로 이해하는 세계의 개념, 예고(teaser), 해금 동사, 시각 델타, 새 결정, 기존 경험 재해석, 전후 캡처 구도를 적는다. 모든 해금에는 해금 전에 보이는 예고가 있어야 하고, 돌아오는 길에 얻는 것이 있어야 하며, 새 메커닉은 안전하게 소개 → 전개 → 비틀기 → 숙련 시험 순서로 가르친다. 위반 판별: 확장 사다리 표 없이 콘텐츠 확장을 구현했거나, 예고 없는 해금을 넣었다. [상세](quality.md#expansion)
- [QLT-012][P1] **Capture Ordering · 캡처 정렬 테스트** — 표준·출시 등급의 콘텐츠 확장은 진행도 0/25/50/75/100% 캡처를 섞어 진행 순서대로 정렬할 수 있는지 검사한다. 정렬이 안 되는 구간은 세계가 넓어지지 않는 구간으로 보고하고 고치며, 전후 캡처를 3초 안에 "세계가 넓어졌다"고 읽을 수 없으면 확장으로 치지 않는다. 정렬 통과만으로 실제 개념 변화가 입증되지는 않으므로 QLT-010의 전후 행동·판단·이해를 실제 플레이로 확인한다. 위반 판별: 정렬 테스트 또는 실제 개념 변화의 관찰 없이 세계관 확장을 완료로 보고했다. [상세](quality.md#expansion)
