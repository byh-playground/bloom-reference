# 게임 재미 공통 용어 — 우선순위 순

<!-- bloom-toc:begin -->
## 목차

- [핵심 답 (한 문단)](#핵심-답-한-문단)
- [사용법](#사용법)
- [우선순위 지도](#우선순위-지도)
- [용어 항목 (우선순위 순, 고정 형식)](#용어-항목-우선순위-순-고정-형식)
    - [1. Core Loop + 핵심 동사 (Core Loop / Verb) — 핵심 루프](#1-core-loop--핵심-동사-core-loop--verb--핵심-루프)
    - [2. Game Feel + Juice — 조작감과 과장 피드백](#2-game-feel--juice--조작감과-과장-피드백)
    - [3. 가독성 (Affordance / Signposting / Telegraphing)](#3-가독성-affordance--signposting--telegraphing)
    - [4. Meaningful Choice + Agency + Risk/Reward — 의미 있는 선택](#4-meaningful-choice--agency--riskreward--의미-있는-선택)
    - [5. Flow + Difficulty Curve — 몰입과 난이도 곡선](#5-flow--difficulty-curve--몰입과-난이도-곡선)
    - [6. Mastery (Skill Floor / Ceiling) — 숙련](#6-mastery-skill-floor--ceiling--숙련)
    - [7. FTUE / Onboarding / Tutorialization — 첫 세션](#7-ftue--onboarding--tutorialization--첫-세션)
    - [8. Curiosity Gap + 잠금 먼저 보여주기 (Information Gap / Show the Lock)](#8-curiosity-gap--잠금-먼저-보여주기-information-gap--show-the-lock)
    - [9. 동사 해금 (Ability Gating / Tech Tree / Content Drip / Unlock Ladder)](#9-동사-해금-ability-gating--tech-tree--content-drip--unlock-ladder)
    - [10. ★보이는 확장 (Visible Expansion) — 사용자 규칙 승격](#10-보이는-확장-visible-expansion--사용자-규칙-승격)
    - [11. 재해석 (Backtracking & Recontextualization / Knowledge Gating)](#11-재해석-backtracking--recontextualization--knowledge-gating)
    - [12. Synergy + Build Diversity + Evolution — 시너지와 빌드](#12-synergy--build-diversity--evolution--시너지와-빌드)
    - [13. Emergence + Emergent Narrative — 창발](#13-emergence--emergent-narrative--창발)
    - [14. Run Structure + Permadeath + Meta-Progression — 런과 메타](#14-run-structure--permadeath--meta-progression--런과-메타)
    - [15. Procedural Generation — 절차적 생성](#15-procedural-generation--절차적-생성)
    - [16. Dual Loop + Seasonal Progression — 이중 루프와 계절](#16-dual-loop--seasonal-progression--이중-루프와-계절)
    - [17. Power Fantasy — 파워 판타지](#17-power-fantasy--파워-판타지)
    - [18. Prestige + Ascension — 프레스티지와 선택형 난이도](#18-prestige--ascension--프레스티지와-선택형-난이도)
    - [19. Sandbox · Modding · Speedrun · Daily · Community — 수명 연장](#19-sandbox--modding--speedrun--daily--community--수명-연장)
    - [20. 동기 진단 (SDT / Social Proof / Endowment) — 왜 돌아오는가](#20-동기-진단-sdt--social-proof--endowment--왜-돌아오는가)
- [★ 사용자 규칙 승격 용어 (기존 용어로 안 잡혀 새로 만든 것)](#-사용자-규칙-승격-용어-기존-용어로-안-잡혀-새로-만든-것)
    - [★A. 조작 대행 자동화 (Agency-Preserving Automation) — 우선순위 4번과 같은 층](#a-조작-대행-자동화-agency-preserving-automation--우선순위-4번과-같은-층)
    - [★B. 신호 읽기 타이밍 (Signal-Reading Timing) — 우선순위 4번의 하위 규칙](#b-신호-읽기-타이밍-signal-reading-timing--우선순위-4번의-하위-규칙)
    - [★C. 기획 개연성 (Thematic Coherence) — 우선순위 1번의 전제](#c-기획-개연성-thematic-coherence--우선순위-1번의-전제)
    - [★D. 퇴화 전략 검사 (Degenerate Strategy Test) — 우선순위 4·12번의 검증법](#d-퇴화-전략-검사-degenerate-strategy-test--우선순위-412번의-검증법)
    - [★E. 감각 우선 튜닝 (Feel-First Tuning) — 전 층위 운용 규칙](#e-감각-우선-튜닝-feel-first-tuning--전-층위-운용-규칙)
    - [★F. 핵심 체험 유도 (Experience-Driven Design) — 우선순위 1번의 설계 원칙](#f-핵심-체험-유도-experience-driven-design--우선순위-1번의-설계-원칙)
    - [★G. 결과 차별성 (Outcome Differentiation) — 우선순위 3·9·10번의 확장 검증](#g-결과-차별성-outcome-differentiation--우선순위-3910번의-확장-검증)
    - [★H. 자원과 행동의 결합 (Embodied Resources) — 우선순위 1·4·12번의 설계 원칙](#h-자원과-행동의-결합-embodied-resources--우선순위-1412번의-설계-원칙)
- [⚠ 다크 패턴 — 복귀만 만들고 재미는 안 만드는 장치 (우선순위 최하단)](#-다크-패턴--복귀만-만들고-재미는-안-만드는-장치-우선순위-최하단)
- [용어 간 전제·충돌 관계](#용어-간-전제충돌-관계)
- [사용자 규칙 연결 (QUALITY-RULES.md → 이 문서)](#사용자-규칙-연결-quality-rulesmd--이-문서)
- [에이전트용 체크리스트 — 새 게임을 만들 때 우선순위 순](#에이전트용-체크리스트--새-게임을-만들-때-우선순위-순)
- [출처](#출처)
    - [세계 확장 조사 출처](#세계-확장-조사-출처)
    - [재미·재플레이성 조사 출처](#재미재플레이성-조사-출처)
<!-- bloom-toc:end -->

> 목적: 사람도 에이전트도 처음 읽고 "무엇부터, 어떤 용어로, 어떻게 판정하는가"를
> 같은 방식으로 이해하게 하는 문서다. 여러 에이전트가 같은 용어를 쓰면
> 같은 판정에 도달해야 한다.

## 핵심 답 (한 문단)

재미란 **읽을 수 있는 규칙을, 내 선택으로, 점점 잘하게 되는 경험**이다.
패턴을 배우는 보상이 재미의 엔진이고(Koster), 도전과 실력이 맞을 때 몰입이
생기며(flow), 자율성·유능감·관계성이 동기를 유지한다(SDT). 사람들이 다시
하게 되는 이유는 그 경험이 **매번 다른 문제**로 다시 제시되기 때문이다:
새 동사, 새 장소, 새 조합, 새 결정. 세계 확장이란 콘텐츠 양이 아니라
플레이어의 동사·장소·결정·기억이 늘어나는 사건이며, 숫자만 오르는 확장은
같은 행동을 더 세게 하게 할 뿐이다. 이 문서는 그 전부를 **의존성 순서**
(먼저 없으면 뒤가 무의미한 것부터)로 배열한다. 에이전트는 위에서부터
설계하고, 위에서부터 자기검사한다. 위쪽이 무너지면 아래쪽을 아무리
잘 만들어도 재미가 안 난다.

## 사용법

- **설계 순서**: 우선순위 1번부터 확정한다. 1~7번(기초)이 서기 전에는
  8번 이후(확장·재플레이)를 논의하지 않는다.
- **자기검사**: 각 용어의 "자기검사" 질문에 예/아니오로 답한다.
  아니오가 나오면 그 용어의 안티패턴을 확인하고 고친 뒤 다음으로 간다.
- **판정 언어**: 피드백은 이 문서의 용어로 한다. "재미없다"가 아니라
  "meaningful choice가 없다: 지배 전략이 존재한다"처럼 말한다.
- **수치 표기**: (사실)은 출처 있는 주장, (제안)은 에이전트 운용 기준으로
  제안하는 수치다. 제안 수치를 사실처럼 인용하지 않는다.

## 우선순위 지도

| 순위 | 용어 | 왜 이 자리인가 (의존성 근거) |
|---|---|---|
| 1 | Core loop + 핵심 동사 | 반복 단위가 없으면 나머지 전부 무의미 |
| 2 | Game feel + juice | 같은 루프도 피드백 없으면 죽은 느낌. 가장 싸게 재미를 올리는 층 |
| 3 | 가독성 (affordance·signposting·telegraphing) | 못 읽으면 선택도 학습도 불가능. 공정성의 전제 |
| 4 | Meaningful choice + agency + risk/reward | 게임 = 흥미로운 결정의 연속 (Meier). 매력적인 선택만 제공 — 답 정해진 선택지는 제거·자동화 |
| 5 | Flow + difficulty curve | 도전-실력 불일치는 이탈의 직접 원인 |
| 6 | Mastery (skill floor/ceiling) | 패턴을 다 배우면 지루해진다. 수명을 결정 |
| 7 | FTUE / onboarding | 1~6이 있어도 첫 세션에 못 닿으면 이탈 |
| 8 | Curiosity gap + 잠금 먼저 보여주기 | 다음 목표를 스스로 만들게 하는 동기. 확장의 예고 |
| 9 | 동사 해금 (ability gating·tech tree·content drip) | 해금이 숫자가 아닌 동사일 때 세계가 넓어진다 |
| 10 | 보이는 확장 (visible expansion) ★사용자 규칙 | 보이지 않는 확장은 없는 확장 |
| 11 | 재해석 (backtracking·knowledge gating) | 옛 공간이 다시 읽히면 체감 크기가 배가 |
| 12 | Synergy + build diversity + evolution | 조합이 곱으로 커지면 콘텐츠 1개가 전체를 넓힌다 |
| 13 | Emergence + emergent narrative | 각본 없는 상황이 기억과 공유를 만든다 |
| 14 | Run structure + permadeath + meta-progression | 실패를 다음 판으로 바꾸는 재플레이 엔진 |
| 15 | Procedural generation | 매번 다른 문제. 단, 조각 다양성과 결합할 때만 |
| 16 | Dual loop + seasonal progression | 두 세계가 서로의 확장을 예고 |
| 17 | Power fantasy | 쓸어버리는 쾌감. 형태 변화와 결합해야 함 |
| 18 | Prestige + ascension | 클리어 후의 깊이 확장 |
| 19 | Sandbox·modding·speedrun·daily·community | 개발자 콘텐츠 소진 후의 수명 |
| 20 | SDT·social proof·endowment (동기 진단) | 왜 돌아오는가의 진단 틀 |
| ⚠ | 다크 패턴 (variable-ratio·near-miss·FOMO 등) | 복귀는 만들지만 재미는 안 만든다. 하단 경고 참조 |

★ = 사용자 규칙에서 승격한 용어 (아래 "사용자 규칙 연결" 참조).

---

## 용어 항목 (우선순위 순, 고정 형식)

### 1. Core Loop + 핵심 동사 (Core Loop / Verb) — 핵심 루프

- **정의**: 수초~수분 단위로 반복되는 행동→피드백→보상→다음 행동의 최소 순환. 핵심 동사는 플레이어가 가장 자주 하는 행동 하나다.
- **메커니즘**: 반복 자체가 학습과 보상의 단위다. 중첩 루프(micro/mid/meta)로 확장되며, 모든 시스템은 핵심 동사를 변주할 때만 의미가 있다.
- **사례**: Vampire Survivors — 이동→자동공격→젬 수집→레벨업 선택. Celeste의 동사는 대시 하나.
- **자기검사**: 진행·서사를 다 걷어내도 60초가 재미있는가? 핵심 동사를 한 단어로 말할 수 있는가? 루프 1회전 시간을 숫자로 적을 수 있는가?
- **안티패턴**: 루프 없이 콘텐츠·보상표만 있음. 노가다(grinding)는 루프가 지루한데 보상만 남은 상태.
- **출처**: [CL]

### 2. Game Feel + Juice — 조작감과 과장 피드백

- **정의**: game feel은 조작의 순간적 감각(실시간 제어+시뮬레이션 공간+polish, Swink). juice는 게임플레이 결과를 바꾸지 않는 과장된 피드백 층이다.
- **메커니즘**: 입력-반응의 즉각성과 예측가능성이 "내 몸"이라는 감각을 만들고, 최소 입력에 최대 출력(hitstop·shake·파티클·사운드 겹침)이 행동의 가치를 증폭한다. 물리 기반 이동·넉백에서 질량 차이가 체감되는 것도 이 층이다(사용자 규칙 9).
- **사례**: Celeste의 coyote time·입력 버퍼(관용). Balatro의 점수 카운트업. Nuclear Throne의 screenshake.
- **자기검사**: 입력→화면 반응이 즉각적인가? 행동마다 시각+청각 피드백이 2채널 이상인가(제안)? 실패 원인을 플레이어가 자기 탓으로 돌리는가?
- **안티패턴**: floaty한 점프, 입력 씹힘 — juice로 못 덮는다. 과잉 juice는 가독성을 파괴하고, 성과와 무관한 일률적 과장은 유능감을 낮출 수 있다[GF2].
- **출처**: [GF][GF2]

### 3. 가독성 (Affordance / Signposting / Telegraphing)

- **정의**: affordance는 사물이 가능하게 하는 행동, signifier는 그것을 알리는 시각 신호. signposting은 갈 곳 안내, telegraphing은 일어날 일의 사전 경고다.
- **메커니즘**: 설명 없이 "할 수 있는 것"과 "일어날 일"이 보여야 실패가 학습이 된다. 공정성의 전제이며, meaningful choice(4번)의 입력 조건이다. 자동 조준 대상 표시, 화면 밖 목표 인디케이터도 이 층이다(사용자 규칙 3·4).
- **사례**: Hollow Knight의 빛나는 출구와 부술 수 있는 벽의 균열. Hades 보스 패턴의 예고 동작·바닥 표시.
- **자기검사**: 텍스트를 다 지워도 첫 플레이어가 길을 찾는가? 죽은 플레이어가 "왜 죽었는지, 다음엔 뭘 할지" 말할 수 있는가? 경고와 실제 판정 범위가 일치하는가?
- **안티패턴**: 모든 문이 똑같이 생김. 예고 없는 즉사. 상호작용 가능/불가능 구분 불가.
- **출처**: [EM]

### 4. Meaningful Choice + Agency + Risk/Reward — 의미 있는 선택

- **정의**: 트레이드오프가 있고, 상황에 따라 답이 바뀌고, 정보가 충분하고, 결과가 다음 선택을 바꾸는 선택. agency는 내 결정이 결과를 만들었다는 감각, risk/reward는 그 대표 유형이다. 제공 조건: **매력적인 선택만 제공하라** — 유저가 실제로 고민할 만큼 매력적이지 않은 선택지는 선택지가 아니라 마찰이다(사용자 지시 2026-12-24).
- **메커니즘**: Salen & Zimmerman의 기준 — 결과가 discernable(보이고) integrated(다음 선택을 바꿈)할 때 선택이 의미를 갖는다. 손실 가능성이 보상의 가치를 만든다. 선택지는 공짜가 아니다: 매번 읽고·비교하고·누르는 비용을 청구하므로, 답이 정해진 선택지는 비용만 받고 agency를 주지 않는다. 그런 선택지는 제거하거나 자동화하는 쪽이 재미를 올리고, 선택지를 줄이면 남은 선택의 무게가 커진다(agency 축소가 아님). 상황 적응이 필요하면 유저에게 묻지 말고 게임이 알아서 조절하되 화면에서 읽혀야 한다(★A).
- **사례**: Slay the Spire 카드 선택(덱 전체를 바꿈). Hades에서 체력 낮은 상태로 보물방 진입. 반례·교훈: 반란의 텃밭 구성 프리셋(안전/균형/탐욕)은 유저가 어차피 탐욕만 써서 선택 자체를 제거하고 고정 — meaningful choice는 뽑기 타이밍·경매 망치·재투자 순서처럼 실제로 갈리는 곳에 남겼다.
- **자기검사**: 유저가 항상 같은 선택지를 고르는가? 그렇다면 그 선택지는 제거하거나 자동화하라. 선택지별 선택 비율이 한쪽으로 90% 쏠리면 가짜 선택이다(제안 기준). 선택지마다 "이걸 고르는 상황이 실제로 있는가"에 답할 수 있는가? 지배 전략(dominant strategy)이 존재하는가? 위험을 감수한 쪽과 안 한 쪽의 결과가 실제로 갈리는가?
- **안티패턴**: 정답이 뻔한 선택, 정보 없는 도박, 결과 없는 분기(illusion of choice). 고정 타이밍 암기도 여기 속한다 — 최적 행동이 암기되면 선택이 사라진다(사용자 규칙 6, 아래 ★신호 읽기 타이밍 참조). 지배 선택지가 있는데 선택 UI만 남겨두는 것도 가짜 선택이다 — 선택지 수로 깊이를 흉내 내지 말고, 안 쓰는 옵션을 "자유도"라 부르지 마라.
- **출처**: [M1][EM]

### 5. Flow + Difficulty Curve — 몰입과 난이도 곡선

- **정의**: flow는 도전과 실력이 맞을 때의 완전한 몰입 상태. difficulty curve의 기본형은 sawtooth(도입→연습→시험→휴식, 전체는 우상향)다.
- **메커니즘**: 명확한 목표+즉각 피드백+도전≈실력이 조건이다. 실력이 자라므로 고정 난이도는 지루해지고, 새 메커닉 도입 시 일시 하강이 필요하다.
- **사례**: Celeste 챕터 구성(메커닉 도입→안전 연습→조합→변주). Tetris.
- **자기검사**: 플레이테스터가 시간 감각을 잃는가? 실패 후 즉시 재시도하는가, 종료하는가? 구간별 실패율이 절벽(cliff)이 아닌가?
- **안티패턴**: 절벽형 보스, 평탄형 후반, 숨은 동적 난이도(DDA)가 성취감을 훔침. flow를 중독과 동일시하는 것.
- **출처**: [F1]

### 6. Mastery (Skill Floor / Ceiling) — 숙련

- **정의**: floor는 시작에 필요한 최소 실력, ceiling은 시스템이 보상하는 최대 숙련. "배우기 쉽고 마스터하기 어렵게"(Bushnell).
- **메커니즘**: Koster — 재미는 패턴 학습의 보상이며, 패턴을 다 배우면 지루해진다(사실: 이론 주장). 숙련은 캐릭터가 아닌 플레이어의 성장이므로, ceiling이 수명을 결정한다.
- **사례**: Rocket League, Celeste, Balatro(결정+최적화).
- **자기검사**: 초보 첫 성공까지 시간(floor)과, 숙련자가 수십 시간 후에도 새 기술을 발견하는가(ceiling)를 따로 측정했는가?
- **안티패턴**: floor를 낮추며 ceiling까지 낮춤. 스탯 성장으로 숙련을 대체.
- **출처**: [K1][MA]

### 7. FTUE / Onboarding / Tutorialization — 첫 세션

- **정의**: FTUE는 첫 세션 전체 설계, onboarding은 정착 과정, tutorialization은 메커닉을 가르치는 방식.
- **메커니즘**: time-to-fun 최소화, 한 번에 하나, 필요할 때(just-in-time), 해서 배우기. 자동 시연이 기본이고 원하는 시점에 이어받을 수 있는 형태도 이 층의 해법이다(사용자 규칙 8). **핵심 루프 선체험 (Core Loop Preview)**: 오프닝은 설정 전달에 그치지 않고 본게임의 핵심 행동→결과→성장 가능성을 먼저 보여 준다. 실제 규칙을 사용하는 짧은 시연이나 직접 조작으로 경험하게 하고, 플레이 진입을 불필요하게 늦추지 않는다.
- **사례**: Super Mario Bros. 1-1, Portal, Hades(첫 죽음이 루프를 가르침). 돌의 심장 v0.24 — 라이벌이 실제 몸을 희생해 코어를 성장시키고 철광석을 흡수해 새 몸을 구성하는 선체험.
- **자기검사**: 시작→첫 핵심 루프 성공까지 몇 초인가? 아무것도 안 읽은 사람이 진행 가능한가? 오프닝만 보고 무엇을 할 수 있고 왜 성장하고 싶은지 이해하는가? 단계별 이탈 지점이 어디인가?
- **안티패턴**: 텍스트 벽, 계정/권한/상점 먼저, 튜토리얼과 본게임 분리. 핵심 행동과 성장 없이 설정만 보여 주거나 실제 게임과 다른 가짜 시연.
- **출처**: [FT]

### 8. Curiosity Gap + 잠금 먼저 보여주기 (Information Gap / Show the Lock)

- **정의**: 아는 것과 알고 싶은 것의 간극이 만드는 탐색 충동(Loewenstein). 설계 번역은 "잠금을 키보다 먼저 보여주기"다: 못 넘는 절벽, 빈 도감 칸, 잠긴 테크 노드, 지도 가장자리의 안개.
- **메커니즘**: 간극이 가려움처럼 느껴져 해소 행동을 유발하고, 중간 크기에서 최대다(사실: 이론 주장). 세계의 실제 크기가 아니라 인지된 크기가 먼저 커지고, 해금이 도착할 때 그 빚이 상환된다. collection/codex(빈 칸 실루엣)와 fog-of-war 해제가 같은 원리다.
- **사례**: Hollow Knight 지도 빈칸과 못 넘는 절벽. Factorio 테크 트리의 잠긴 노드. Dave the Diver 어류 도감.
- **자기검사**: 첫 60초 안에 "지금은 못 가는 곳/아직 모르는 것"이 2개 이상 보이는가(제안)? 보이되 닿을 수 있어 보이는가?
- **안티패턴**: 답이 시시한 떡밥(clickbait식). 간극이 너무 커서 포기. 다 알려줘서 탐색 소멸(가독성과의 충돌, 관계표 참조).
- **출처**: [CU][11][18]

### 9. 동사 해금 (Ability Gating / Tech Tree / Content Drip / Unlock Ladder)

- **정의**: ability gating은 이동 능력이 임계값을 넘어야 열리는 물리적 장애물 배치. tech tree는 선행 조건 그래프. content drip은 주요 시스템을 시간차로 투입하는 페이싱. unlock ladder는 작은 보상(drip)과 큰 이정표(burst)를 번갈아 배치한 해금 일정.
- **메커니즘**: 해금이 숫자가 아니라 동사(대시, 벽타기, 유체 다루기, 새 카드 종류)일 때 세계가 넓어진다. Hollow Knight는 체력 숫자가 가면 5→9로 거의 안 움직이는데(사실) 이동 능력이 19개 지역을 열어 확장이 가장 강하게 느껴지는 증거다. hard gate는 진행 순서를 보장하고, soft gate는 숙련자에게 "설계를 앞질렀다"는 발견을 준다.
- **사례**: Hollow Knight의 Mothwing Cloak·Mantis Claw·Monarch Wings. Factorio 과학 팩 체인(팩이 바뀔 때마다 공장의 성격이 바뀜). Dave the Diver(낚시→식당→농장), Celeste(장마다 새 기믹). Vampire Survivors·Balatro의 해금 목록.
- **자기검사**: 업그레이드 목록에서 스탯+가 전체의 1/3 이하인가(제안)? 동사 하나당 재방문 지점이 최소 2곳 있는가(제안)? 90–180초마다 작은 해금, 8–12분마다 큰 전환이 있는가(제안)?
- **안티패턴**: 공격력 +10%만 있는 해금 목록. 초반에 다 풀어 후반에 숫자만 남음. 해금 간격이 벌어지는 "사막 구간".
- **출처**: [10][11][12][18][20][22]

### 10. ★보이는 확장 (Visible Expansion) — 사용자 규칙 승격

- **정의**: 확장이 화면에서 목격되는 것. 새 팔레트·실루엣·장소·외형·거점 성장이 캡처 한 장으로 증명되는 확장.
- **메커니즘**: 보이지 않는 확장은 없는 확장이다. 바이옴 진행(지역마다 색·적·자원이 다름), 수심 게이팅, 계절 색조, 장비 외형 변화가 강한 이유는 확장이 스크린샷으로 증명되기 때문이다. Terraria 하드모드는 이미 아는 지도 자체를 변형시켜 새 맵 없이 세계가 두 배가 된 느낌을 준다.
- **사례**: Subnautica 심해의 발광 생물. Don't Starve 첫 겨울의 색조 변화. Cult of the Lamb 마을이 북적이는 모습. 반란의 텃밭: 지형 확장·계절·마왕의 달·새 품종 실루엣.
- **자기검사**: 확장 전/후 캡처를 나란히 놓으면 차이가 한눈에 보이는가? 바이옴마다 배경색·적 실루엣·BGM 중 최소 2개가 바뀌는가(제안)? 해금에 외형 변화가 따라붙는가?
- **안티패턴**: 화면이 그대로인데 수치만 오르는 확장. 수치만 다른 스킬을 "새 콘텐츠"라 부르는 것.
- **출처**: 사용자 규칙 1·5 [13][15][25]

### 11. 재해석 (Backtracking & Recontextualization / Knowledge Gating)

- **정의**: backtracking은 새 능력을 들고 옛 지역으로 돌아가 배경이던 지형이 길·보물·지름길로 다시 읽히는 것. knowledge gating은 아이템이 아니라 플레이어의 이해가 잠금을 여는 방식.
- **메커니즘**: 같은 공간이 두 번 다르게 느껴지므로 제작 비용 대비 체감 크기가 배가된다. "내가 성장했다"를 숫자가 아닌 같은 절벽을 넘는 몸으로 증명한다. lore drip(의미의 층이 두꺼워짐)은 재해석의 서사 버전이다.
- **사례**: Hollow Knight의 목적 있는 귀환 순환. Celeste 7장 재등반. Outer Wilds(지식 게이팅 전형), Undertale 루트 조건, Isaac 비밀방 규칙.
- **자기검사**: 새 능력·시스템이 기존 지역·아이템·인물의 가치를 바꾸는가? 옛 공간으로 돌아갈 이유가 설계돼 있는가?
- **안티패턴**: 일회성 지역만 늘려 제작량으로 승부. 지식 게이팅은 한 번 알면 되돌릴 수 없어 1회성임을 잊는 것.
- **출처**: [11][12][16][17]

### 12. Synergy + Build Diversity + Evolution — 시너지와 빌드

- **정의**: 아이템이 단독 성능이 아니라 서로의 곱·트리거로 평가되는 구조. evolution/transformation은 특정 조합 완성 시 질적으로 다른 형태로 합체하는 장치.
- **메커니즘**: 빌드 공간은 아이템 수의 합이 아니라 조합의 곱으로 커진다. 새 아이템 하나가 기존 모든 아이템의 가치를 재평가하므로, 콘텐츠 1개 추가가 조합 공간 전체를 넓힌다. 플레이어는 "강해졌다"가 아니라 "다른 게임이 됐다"고 느낀다.
- **사례**: Balatro — 칩(덧셈 축)×배수(곱셈 축), 조커 150종·슬롯 5개, 발동 순서까지 퍼즐. Isaac 700종+ 아이템의 형태×효과×개수. Vampire Survivors 진화 합체, Isaac 변신(Guppy).
- **자기검사**: 점수/데미지가 덧셈 축 × 곱셈 축으로 분리돼 있는가(제안)? 승리 빌드 분포가 다양한가, 한 빌드가 지배하는가? 새 아이템이 기존 아이템 2개 이상과 상호작용하는가(제안)?
- **안티패턴**: 선택지가 많아도 정답 빌드 하나. 시너지가 숫자 곱하기뿐이고 형태 변화가 없음.
- **출처**: [26][27][28][29]

### 13. Emergence + Emergent Narrative — 창발

- **정의**: 단순한 규칙들의 상호작용에서 설계자가 각본 쓰지 않은 상황·전략·이야기가 나오는 것. emergent narrative는 그 서사 버전이며, AI storyteller는 사건 타이밍을 연출하는 디렉터다.
- **메커니즘**: 직교하는 규칙+공유 상태+일관성이 조건이다. N개 규칙이 ~N² 상호작용을 만들고, 플레이어가 공동 저자라 기억에 남고 공유된다.
- **사례**: RimWorld — "승패가 아니라 드라마·비극·코미디를 만드는 이야기 생성기", 식민지 부가 커질수록 위협 예산이 커짐. Into the Breach의 밀기. Dwarf Fortress.
- **자기검사**: 설계자가 예상 못 한 해법이 플레이테스트에서 나오는가? 규칙 예외가 몇 개인가(적을수록 좋음)? 플레이어가 자기 판 이야기를 남에게 말하는가?
- **안티패턴**: 예외투성이 규칙→예측 불가=소음. 읽을 수 없는 창발은 무작위와 구분 안 됨. 서사와 시스템이 따로 놂.
- **출처**: [EM][36][37]

### 14. Run Structure + Permadeath + Meta-Progression — 런과 메타

- **정의**: run은 시작-실패/승리로 닫히는 반복 단위. permadeath는 죽으면 그 판이 끝나는 규칙. meta-progression은 판 밖에 누적되는 영구 성장·해금이다.
- **메커니즘**: 짧은 판은 재시도 비용을 낮춰 "한 판만 더"를 만들고, 손실이 선택에 무게를 준다. 메타 진행은 "어떤 런도 완전히 낭비되지 않는다"는 계약으로 실패를 확장 통화로 바꾼다. 핵심 구분: 파워 메타(영구 스탯+)는 숙련을 인내로 바꿀 위험이 있고, 옵션 메타(새 선택지 해금)는 세계를 넓히되 무르게 만들지 않는다.
- **사례**: Hades — 죽으면 집으로 돌아와 거울 업그레이드·무기 해금·관계 대사가 진행. 죽음이 콘텐츠 배달 수단. Dead Cells 설계도 풀 확장. Slay the Spire의 성패 무관 해금.
- **자기검사**: 1판 길이와 재시작까지 시간이 초 단위인가? 죽음이 학습 정보를 남기는가? 영구 성장이 선택지 확장인가 숫자 인플레인가? 스탯 메타 총합이 +30% 수준에서 캡핑되는가(제안)?
- **안티패턴**: 메타 성장 없이는 못 깨는 밸런스→grinding 강제. 학습 없는 죽음 반복. 판이 길고 초반이 지루해 실패 비용 과대.
- **출처**: [RL][23][24][32]

### 15. Procedural Generation — 절차적 생성

- **정의**: 규칙·템플릿·시드로 런타임에 레벨·전리품·적 구성을 조립하는 기법. 핵심은 순수 무작위가 아니라 큐레이션된 무작위다.
- **메커니즘**: 세계가 매번 조금씩 달라 "아직 다 못 봤다"는 감각이 유지된다. 단, 조각의 종류가 적으면 금방 같은 세계로 읽히므로, 해금으로 풀 자체가 넓어질 때만 확장으로 느껴진다.
- **사례**: Spelunky(해결 보장+수제 방 삽입). Isaac·Dead Cells 방 조립. RimWorld·Terraria 세계 생성. Dave the Diver의 매일 바뀌는 블루홀.
- **자기검사**: 10판째에도 새 결정이 생기는가? 생성물이 공정/해결 가능한가 자동 검증되는가? 풀 해금과 결합돼 있는가?
- **안티패턴**: 표면만 다르고 구조가 같은 생성(perceived vs structural variety). 정밀 플랫폼·퍼즐처럼 설계자 의도가 가치인 곳에 무분별 적용.
- **출처**: [PG][35]

### 16. Dual Loop + Seasonal Progression — 이중 루프와 계절

- **정의**: dual loop는 서로 자원을 주고받는 두 플레이 모드(탐험 런↔거점 경영)를 번갈아 도는 구조. seasonal progression은 시간축 자체가 세계를 바꾸는 장치다.
- **메커니즘**: 한쪽 세계의 확장이 다른 쪽 확장을 예고하므로 어느 화면에 있어도 "아직 넓어질 곳"이 보인다. 계절은 같은 지도를 시간에 따라 다른 장소로 만들어, 공간을 늘리지 않고도 세계가 주기적으로 새로워진다.
- **사례**: Cult of the Lamb(성전↔교단), Dave the Diver(다이빙↔식당), Hades(탈출↔집). Stardew Valley 번들과 계절 달력, Don't Starve 계절 교체와 동굴/유적.
- **자기검사**: 한쪽 루프의 전리품이 다른 쪽 병목으로 해소되는가? 거점이 눈에 보이게 자라는가? 다음 계절에 할 일이 계획되는가?
- **안티패턴**: 두 루프가 자원만 오가고 서로의 결정을 바꾸지 않음. 계절이 색만 바뀌고 규칙은 그대로.
- **출처**: [19][14][21][25]

### 17. Power Fantasy — 파워 판타지

- **정의**: 플레이어가 눈에 띄게, 수치로, 시각적으로 강해지는 약속. 숙련 중심 설계와 대비되는 축이다.
- **메커니즘**: 적의 밀도·이펙트·숫자 자릿수가 화면을 채우는 속도가 곧 확장감이다. 상대도 같이 세지면(러버밴딩) 체감이 사라지므로 옛 적을 쓸어버리는 구간을 반드시 남긴다. 숫자 폭발은 형태 변화(진화, 조합의 질적 전환)와 결합할 때만 세계 확장이다.
- **사례**: Vampire Survivors 30분 런의 맨몸→화면 전체 무기망. Balatro 점수 폭발. 강화 낫으로 무리를 한 번에 베는 순간(사용자 규칙 4).
- **자기검사**: 강화 단계마다 화면이 달라지는가(범위·호·잔상·충격파)? 옛 적을 쓸어버리는 구간이 있는가?
- **안티패턴**: 적 체력도 같은 비율로 올라 체감 없음. 숫자만 커지고 형태는 그대로.
- **출처**: [30][31]

### 18. Prestige + Ascension — 프레스티지와 선택형 난이도

- **정의**: prestige는 진행을 자발적으로 리셋하는 대신 영구 배수·통화를 받는 구조. ascension/heat는 클리어 후 스스로 핸디캡을 쌓는 옵트인 난이도 단계다.
- **메커니즘**: 리셋 직후 초반을 초고속으로 재주파하는 경험이 "세계가 내 발밑에서 작아졌다"는 증거가 된다. 단, 새 층이 열릴 때만 진짜 확장이고 배수만 오르면 숫자 확장이다. ascension은 파워 메타로 낮아진 천장을 숙련 쪽으로 되돌린다.
- **사례**: Cookie Clicker 승천. Slay the Spire 승천 20단계, Hades 처벌의 맹세(Heat).
- **자기검사**: 리셋할 때마다 새 규칙 1개가 열리는가(제안)? 고인물에게 "아직 안 가본 세계"가 남아 있는가?
- **안티패턴**: 배수만 오르는 프레스티지. 난이도 사다리가 숫자 인플레뿐.
- **출처**: [33][34][23]

### 19. Sandbox · Modding · Speedrun · Daily · Community — 수명 연장

- **정의**: sandbox는 목표를 플레이어가 정하는 도구 상자형 구조. modding은 플레이어 콘텐츠 확장, speedrun은 시간 최적화 목표, daily/seeded run은 같은 시드 비교 구조다.
- **메커니즘**: 개발자 콘텐츠 소진 후에도 목표 자가생성(sandbox·collection)과 문제 재생성(run·build·mastery)이 수명을 연장한다. Terraria tModLoader 12.3M 다운로드(2026-05, 사실: 개발사 발표).
- **사례**: Terraria, Minecraft, Stardew Valley 모드. Celeste·Hollow Knight 스피드런. Spelunky daily.
- **자기검사**: 플레이어가 스스로 목표를 세우고 달성 경로를 invent하는가? 라우팅·최적화 여지가 있는가? daily를 놓치면 손해인 구조인가(손해면 다크 패턴 경계)?
- **안티패턴**: 도구만 있고 쓸 이유 없음(테크 데모). 정해진 시간 접속 강제(playing by appointment). 모드 차단.
- **출처**: [SR][PG][S1]

### 20. 동기 진단 (SDT / Social Proof / Endowment) — 왜 돌아오는가

- **정의**: SDT(자기결정성 이론)는 자율성·유능감·관계성 충족이 내재 동기를 만든다는 이론. social proof는 불확실할 때 타인 행동을 정답 신호로 삼는 경향. endowment effect는 소유한 것을 더 높게 평가하는 경향이다.
- **메커니즘**: Ryan·Rigby·Przybylski(2006) — 게임 내 자율성·유능감이 즐거움·지속 플레이와 연관되고, MMO 연구에선 관계성도 독립 예측 변수였다(사실: 연구 보고). 이 층은 설계 용어라기보다 진단 틀이다: 위 1~19가 왜 작동하는지 설명한다.
- **사례**: Stardew Valley(자율적 목표+관계), Hades(관계성 서사). Steam 리뷰·스트리머발 확산(social proof). 내 캐릭터·집·덱 애착(endowment).
- **자기검사**: 세 질문으로 진단 — 잘해지고 있는가(유능감)/선택이 의미 있는가(자율성)/소속감이 있는가(관계성)? 사회적 신호가 실제 품질 정보인가?
- **안티패턴**: 외재 보상만으로 동기 대체→보상 끊기면 이탈(crowding-out). 가짜 리뷰·인위적 희소성. 기간 한정으로 소유를 뺏어 압박.
- **출처**: [SDT][SP][LA]

---

## ★ 사용자 규칙 승격 용어 (기존 용어로 안 잡혀 새로 만든 것)

### ★A. 조작 대행 자동화 (Agency-Preserving Automation) — 우선순위 4번과 같은 층

- **정의**: 자동화는 유저의 컨트롤만 대신하고, 캐릭터의 행동은 생략하지 않는 것. 자동화되는 모든 일은 유저 눈에 보여야 한다.
- **메커니즘**: agency(4번)는 "내 결정이 결과를 만들었다"는 감각인데, 자동화가 행동까지 생략하면 세계가 조용히 바뀌어 agency와 가독성(3번)이 동시에 무너진다. 캐릭터가 직접 걸어가서 심고, 배달을 받아 챙기는 모습이 보여야 자동화가 편의로 읽힌다. 유저 입력 시 즉시 중단·조작권 반환, 우선순위(유저 입력 > 전투·위험 > 자동 작업) 명시가 조건이다.
- **사례**: 반란의 텃밭 자동 파종(농부가 직접 이동해 숙여 심음), 씨앗 배달 새. 자동 조준도 같은 원칙: 조준은 대신하되 대상 표시는 보여준다.
- **자기검사**: 자동 프로세스 목록마다 보이는 연출이 있는가? 상태가 조용히 바뀌는 곳이 하나라도 있는가? 입력하면 같은 틱에 중단되는가?
- **안티패턴**: 씨앗이 날아가서 저절로 심김. 수치만 조용히 변함. 자동 이동이 유저를 끌고 다님.
- **출처**: 사용자 규칙 2·3

### ★B. 신호 읽기 타이밍 (Signal-Reading Timing) — 우선순위 4번의 하위 규칙

- **정의**: 최적 행동 시점이 고정 시간이 아니라 화면 신호(곡선, 열기, 예고)를 읽어 정해지는 타이밍 설계.
- **메커니즘**: 고정 카운트다운이 있으면 최적 타이밍이 암기되어 meaningful choice가 사라진다. 종료 시점은 흐름이 정하고, 가치는 오르다 꺾이는 곡선(예: 총액 = 신선도 개수 × 하나당 가격)으로 만들어, 매 순간 판단이 갈리게 한다. 템포는 짧고 착착착착.
- **사례**: 반란의 텃밭 경매(고정 16초 제거, 곱셈 곡선, 최대 약 5초). push-your-luck 전반.
- **자기검사**: 고정 시간 전략이 신호를 읽는 전략보다 확실히 밀리는가(봇 분포로 증명)? 최적 시점이 판마다 흩어지는가?
- **안티패턴**: 고정 카운트다운. 기다리면 무조건 좋아지는 구조. 정답 타이밍을 알려주는 게이지.
- **출처**: 사용자 규칙 6

### ★C. 기획 개연성 (Thematic Coherence) — 우선순위 1번의 전제

- **정의**: 테마·설정과 시스템이 충돌하지 않는 것. 억지 예외가 필요하면 그 기능이 틀린 것이다. 캐릭터가 있는 게임에서는 인물의 욕망과 처지가 실제로 반복하는 행동의 이유를 설명해야 한다. 인물의 욕망과 능력이 충돌하더라도 그 갈등에서 행동이 자연스럽게 나오면 개연성이 있다.
- **메커니즘**: 운영·성장 선택이 전투에 이어지고 전투 결과가 다음 운영을 바꿀 때, 세계가 하나의 규칙으로 읽힌다. 개연성이 깨지면 emergence(13번)도 소음이 된다 — 규칙 일관성이 창발의 전제이기 때문이다.
- **사례**: 반란의 텃밭 — 적은 전부 내가 키운 작물, 수확은 낫으로, 판매는 경매로. 아군 유닛·해충 웨이브는 PRD와 충돌해 제거.
- **자기검사**: 이 기능을 설명할 때 설정 예외를 몇 개 만들어야 하는가(0개여야 함)? 상대도 같은 상황을 다시 선택할 이유가 있는가? 운영과 전투가 함께 있다면 양쪽의 결과가 서로를 바꾸는가? [첫 장면 설계 예시](../rules/game-design.html#integration)
- **안티패턴**: 장르 템플릿 기본값을 그대로 가져옴. 테마는 껍데기뿐이고 시스템은 다른 게임.
- **출처**: 사용자 규칙 8

### ★D. 퇴화 전략 검사 (Degenerate Strategy Test) — 우선순위 4·12번의 검증법

- **정의**: 안전만, 방치만, 즉시 판매만 같은 퇴화 전략이 최적해가 되는지 봇 분포로 검사하는 것.
- **메커니즘**: meaningful choice(4번)와 build diversity(12번)는 지배 전략이 없을 때만 성립한다. 봇으로 전략별 수익·생존 분포를 측정해 지배 전략 존재를 증명/반증한다. 봇 수치는 봇 수치라고 명시하고 사람 재미 판단과 섞지 않는다.
- **사례**: 반란의 텃밭 구성 프리셋·경매 전략 분포 측정. Balatro·Slay the Spire 빌드 분포 텔레메트리.
- **자기검사**: 퇴화 전략 3종 이상을 봇으로 돌려봤는가? 고정 전략이 신호 전략을 이기지 않는가? 수치에 "봇 기준"이 명시됐는가?
- **안티패턴**: 밸런스를 감으로만 조정. 봇 완주를 사람 재미의 증거로 제시.
- **출처**: 사용자 규칙 10

### ★E. 감각 우선 튜닝 (Feel-First Tuning) — 전 층위 운용 규칙

- **정의**: 지시받은 수치는 예시로 취급하고, 핵심 목표 감각(긴장, 쾌감, 확장감)을 기준으로 자율 튜닝하는 것.
- **메커니즘**: 수치를 고정값으로 박으면 목표 감각이 아니라 숫자를 맞추는 작업이 된다. 직접 플레이한 감각으로 판단 근거를 보고하고, 수치는 그 감각을 재현하는 수단으로 조정한다. 이 문서의 (제안) 수치도 같은 취급이다.
- **사례**: 반란의 텃밭 경매 템포(5초는 예시, 핵심은 짧은 시간 안의 긴장).
- **자기검사**: 이 수치를 바꿨을 때 목표 감각이 좋아지는가, 숫자만 맞는가? 플레이 감각 보고가 있는가?
- **안티패턴**: 지시 수치를 그대로 박고 완료 선언. 측정 지표가 목표를 대체.
- **출처**: 사용자 규칙 7

### ★F. 핵심 체험 유도 (Experience-Driven Design) — 우선순위 1번의 설계 원칙

- **정의**: 개발자가 전달하려는 핵심 체험을 먼저 정의하고, 유저가 그 행동을 자연스럽게 반복하고 싶어지는 이유를 게임 규칙 안에 만드는 것.
- **메커니즘**: 원하는 체험에서 역으로 행동의 이점·대가·다음 목표를 설계한다. 보상이 핵심 동사와 연결되면 행동 자체가 성장 루프가 된다. 항상 같은 행동이 정답이 되게 만들지는 않는다(4번, ★D).
- **사례**: 돌의 심장 — 몸을 버릴 이유가 없던 도약을 몸 희생→코어 성장→새 광물 흡수→새 몸 구성으로 연결했다. 자발적 희생과 피격으로 인한 붕괴는 구분한다. 이 체험이 실제 반복의 동기가 되는 것이 목표다.
- **자기검사**: 어떤 장면과 조작을 유저에게 반복해서 경험시키고 싶은가? 강제 퀘스트나 외재 보상 없이도 그 행동을 할 이유가 있는가? 다른 행동만 반복할 때와 결과가 달라지는가?
- **안티패턴**: 애니메이션은 매력적이지만 쓸 이유 없는 기술, 핵심 행동 강제 튜토리얼, 아무 관계 없는 보상으로 유저를 반복시키기.
- **출처**: 돌의 심장 사용자 피드백·v0.23~0.24 적용 경험(2026-12-25). BLOOM 내부 용어이며 실증 연구 명칭이 아니다.

### ★G. 결과 차별성 (Outcome Differentiation) — 우선순위 3·9·10번의 확장 검증

- **정의**: 새 콘텐츠의 고유성이 내부 스펙이나 외형에만 머무르지 않고 상호작용 대상 또는 세계에 남기는 실제 결과로 드러나는 것.
- **메커니즘**: 다른 공격·도구·규칙이 같은 대상을 만나도 다른 결과를 내면, 그 결과를 관찰한 유저가 상황을 새롭게 판단한다. 실제 판정·대상 상태의 변화와 그에 맞는 표현을 연결한다. 효과만 다른 juice(2번)와 구분한다.
- **사례**: 돌의 심장 — 철광석은 상대를 크게 밀어내고, 수정은 첫 대상을 관통해 뒤의 적도 맞힌다. 색이나 내부 질량 수치만 바꾼 것이 아니다. 비전투 게임도 새로운 선택이 상대·환경·규칙 관계를 다르게 바꾸는 방식으로 적용할 수 있다.
- **자기검사**: 같은 초기 상황의 전후 실제 플레이를 비교했을 때 이름·수치·색상 설명 없이 결과와 사용 목적의 차이를 구별할 수 있는가? 새로운 결과가 다음 판단을 바꾸는가?
- **안티패턴**: 공격력만 다른 무기, 실제 판정은 같은데 파티클만 바꾼 공격, 설명을 읽어야만 구분되는 콘텐츠. 모든 콘텐츠에 물리·전투를 강제하는 것.
- **출처**: 돌의 심장 사용자 피드백·v0.24 적용 경험(2026-12-25). BLOOM 내부 용어.

### ★H. 자원과 행동의 결합 (Embodied Resources) — 우선순위 1·4·12번의 설계 원칙

- **정의**: 가능하면 자원을 단순한 숫자가 아닌 플레이 가능한 대상으로 구성하고, 획득·사용·손실이 실제 행동 가능성과 다음 선택에 연결되게 하는 것. 추상 자원도 장르에 맞으면 유효하다.
- **메커니즘**: 동일한 자원의 여러 용도가 서로 경쟁하면 매 순간 기회비용이 생긴다. 자원이 어디서 왔고 어떻게 사용·소모됐는지 일관된 상태와 실제 결과로 드러나야 한다. 회수 가능한 손실과 영구 소모의 차이를 명확히 해서 무한 재활용과 무료 회복을 방지한다.
- **사례**: 돌의 심장 — 몸에 붙은 돌은 방어력·탄약·성장 재료다. 발사하면 실제 몸의 돌이 줄고, 자발적으로 희생하면 코어 성장이 남으면서 옛 몸이 소모된다. 피격 후 몸을 다시 만들 때는 복구 에너지를 소비한다.
- **자기검사**: 자원이 늘거나 줄면 플레이어가 할 수 있는 행동과 판단도 바뀌는가? 공격·성장·회복의 비용과 이익이 관찰 가능하며 무한히 재사용할 수 없는가?
- **안티패턴**: 몸은 그대로인데 탄약 숫자만 감소하는 등 테마와 시스템이 분리됨, 무료 즉시 회복으로 공격의 의미가 사라짐, 장르와 무관하게 모든 자원을 물리 객체로 강제함.
- **출처**: 돌의 심장 사용자 피드백·v0.21~0.24 적용 경험(2026-12-25). BLOOM 내부 용어.

---

## ⚠ 다크 패턴 — 복귀만 만들고 재미는 안 만드는 장치 (우선순위 최하단)

아래 장치는 위 1~20번을 만족시키지 않고 손실 회피·불확실성·시간 압박으로
복귀만 강제한다. **설계 목표가 아니라 경고 목록이다.** 같은 장치라도
과금·시간 압박·손실 공포와 결합하지 않으면 정상 설계일 수 있다 —
판정은 결합 여부로 한다[DP].

| 장치 | 정의 | 왜 위험한가 | 정상 설계와의 경계 |
|---|---|---|---|
| Variable-ratio reinforcement | 예측 불가능한 횟수 뒤에 보상이 오는 강화 스케줄(Ferster & Skinner 1957) | 중단 지점이 없어 소거 저항이 가장 큼. 슬롯머신·가챠의 엔진 | 로그라이트 드롭 변동성은 실력/선택과 연결되면 정상. 유료 무작위 보상과 결합하면 다크 패턴 |
| Near-miss | 아깝게 놓친 결과가 진전처럼 느껴지는 현상 | 객관적 패배인데 "거의 됐다"가 재시도를 부름 | 실력 게임의 "한 대만 더 맞혔으면"은 정당한 학습 신호. 연출로 제조된 near-miss가 문제 |
| Loss-aversion 압박 | 손실이 같은 크기 이득보다 크게 느껴짐(λ≈1.5~2.5로 보고되나 고정 상수 아니고 논쟁 있음) | FOMO·카운트다운·스트릭 소멸로 복귀 강제 | permadeath의 긴장은 손실이 "내 실수"로 납득될 때 정상 |
| FOMO / playing by appointment | 정해진 시간에 접속하지 않으면 손해인 구조 | 복귀 동기가 의무가 되어 내재 동기 침식(SDT 자율성 파괴) | daily challenge는 언제든 해도 되면 정상, 놓치면 손해면 경계 |
| Zeigarnik 전용 | 미완성 과제를 재개하려는 경향(Ovsiankina). "미완성을 더 잘 기억한다"는 원 주장은 2025 메타분석에서 재현이 약함 | 스트릭 깨짐 공포로 전용 시 압박 | 중단 지점에 열린 목표가 남는 것 자체는 정상 설계 |

**다크 패턴 판정 규칙**: 장치가 ① 플레이어 이익에 반하는 경험을 의도하고
② 과금·시간 압박·손실 공포와 결합하며 ③ 선택 정보를 숨기거나 왜곡하면
다크 패턴으로 표시한다[DP].

---

## 용어 간 전제·충돌 관계

**전제 관계 (A 없이는 B가 성립 안 함)**

| 전제 A | → 성립하는 B |
|---|---|
| Core loop (1) | 모든 것 |
| 가독성 (3) | meaningful choice (4) → agency → SDT 자율성 (20) |
| 즉각 피드백·juice (2) | flow의 조건 (5), mastery의 학습 신호 (6) |
| FTUE (7) | core loop의 전달 관문 |
| 규칙 일관성·개연성 (★C) + 직교성 | emergence (13) → build diversity (12)·emergent narrative |
| 잠금 먼저 보여주기 (8) | 동사 해금의 확장감 (9), collection |
| 보이는 확장 (10) | 확장의 인지 자체. 안 보이면 없는 확장 |
| Loss aversion (⚠ 경계) | permadeath의 긴장 (14). meta-progression은 그 완충재 |
| Skill ceiling (6) | speedrun·장기 flow (19). ceiling이 낮으면 지루함이 빨리 옴 |
| 조각 다양성 (풀 해금) | procedural generation이 확장으로 느껴지는 조건 (15) |

**충돌 쌍**

| 쌍 | 긴장 | 해소 방향 |
|---|---|---|
| Juice (2) ↔ 가독성 (3) | 피드백 과장이 정보 신호를 덮음 | 강도를 사건 크기에 비례, 정보 채널 분리 |
| Meta-progression (14) ↔ mastery (6) | 스탯 성장이 실력 성장을 가림 | 옵션 메타 중심, 파워 메타 캡핑 |
| Procgen (15) ↔ 설계 의도 | 정밀 레벨/퍼즐의 가치는 의도에서 옴 | 큐레이션된 무작위, 수제 조각 삽입 |
| Positive feedback loop ↔ 긴장 | snowball이 승부를 조기 결정 | 옛 적 쓸어버리기 구간은 남기되 승부 결정은 늦춤 |
| Negative feedback loop ↔ agency (4) | catch-up이 과하면 실력이 무의미 | 격차 축소는 완만하게 |
| Permadeath (14) ↔ FTUE (7) | 초반 실패 비용이 크면 이탈 | 죽음을 서사·해금으로 보상 (Hades) |
| Curiosity gap (8) ↔ signposting (3) | 다 알려주면 탐색 소멸, 너무 숨기면 길 잃음 | 잠금은 보여주되 해법은 숨김 |
| Variable-ratio 변동성 ↔ meaningful choice (4) | 무작위가 선택 결과를 덮으면 결정 무의미 | 무작위는 문제 제시, 해법은 선택 |
| Daily/스트릭 (19) ↔ 자율성 (20) | 복귀 동기가 의무가 되면 다크 패턴화 | 놓쳐도 손해 없게 |
| 자동화 편의 ↔ agency (4) | 행동까지 생략하면 세계가 조용히 바뀜 | ★A 조작 대행 자동화 |
| 선택지 수 ↔ meaningful choice (4) | 답 정해진 선택지는 비용만 청구하는 마찰 | 매력적인 선택만 제공 — 제거·자동화 (4번 항목) |

---

## 사용자 규칙 연결 (QUALITY-RULES.md → 이 문서)

| 사용자 규칙 | 연결 용어 | 처리 |
|---|---|---|
| 1. 콘텐츠 확장의 핵심은 시각적 차별성 | 보이는 확장, biome progression, collection | ★10번으로 승격 |
| 2. 자동화는 유저 컨트롤만 대신한다 | agency 보존, 가독성 | ★A로 승격 |
| 3. 모바일 기본값 (자동 조준 등) | 가독성, game feel, ★A | 기존 용어에 흡수 |
| 4. 세계는 넓게, 이동 자체가 재미 | ability gating, power fantasy, 가독성(화면 밖 정보) | 기존 용어에 흡수 |
| 5. 공격 다양화도 세계 확장 관점 | 동사 해금, 보이는 확장 | 기존 용어에 흡수 |
| 6. 고정 타이밍 암기 금지 | meaningful choice | ★B로 승격 |
| 7. 수치는 예시, 핵심은 재미 | 전 층위 운용 규칙 | ★E로 승격 |
| 8. 기획 개연성과 직접 전투 | emergence 전제, dual loop | ★C로 승격 |
| 9. 물리와 기본값은 공통 킷으로 | game feel, juice | 기존 용어에 흡수 (킷 운용은 개발 규칙) |
| 10. 밸런스는 퇴화 전략 검사로 | meaningful choice·build diversity 검증법 | ★D로 승격 |
| 11. 매력적인 선택만 제공하라 (2026-12-24) | meaningful choice의 제공 조건 | 4번 항목 보완 (신규 용어 아님) |

---

## 에이전트용 체크리스트 — 새 게임을 만들 때 우선순위 순

기초 (없으면 게임이 성립 안 함)
- [ ] 1. 핵심 동사를 한 단어로 말할 수 있는가? 서사를 걷어내도 60초가 재미있는가?
- [ ] ★F. 핵심 체험을 유저가 스스로 반복할 이유가 생기는가?
- [ ] ★C. 기능을 설명할 때 설정 예외가 0개인가?
- [ ] 2. 입력→반응이 즉각적인가? 행동마다 시각+청각 피드백이 있는가?
- [ ] 3. 텍스트 없이 길이 읽히는가? 죽은 이유를 플레이어가 말할 수 있는가?
- [ ] 4. 지배 전략이 없는가? 선택 결과가 다음 선택을 바꾸는가? 항상 같은 선택지만 고르는 가짜 선택지는 제거·자동화했는가?
- [ ] ★H. 자원의 획득·사용·손실이 다음 행동과 판단을 바꾸는가?
- [ ] ★A. 자동 프로세스가 전부 눈에 보이는가? 입력 시 즉시 중단되는가?
- [ ] ★B. 고정 시간 전략이 신호 읽기 전략에 밀리는가?
- [ ] 5. 도전 곡선이 sawtooth인가? 절벽이 없는가?
- [ ] 6. floor와 ceiling을 따로 측정했는가?
- [ ] 7. 시작→첫 루프 성공까지 몇 초인가? 핵심 루프 선체험으로 행동과 성장 이유가 읽히는가? 자동 시연/이어받기가 있는가?

확장 (없으면 한 번 하고 끝남)
- [ ] 8. 첫 60초에 못 가는 곳/모르는 것이 2개 이상 보이는가?
- [ ] 9. 해금이 숫자가 아닌 동사인가? 스탯+가 1/3 이하인가?
- [ ] 10. 확장 전/후 캡처 차이가 한눈에 보이는가?
- [ ] ★G. 실제 동일 조건 상호작용의 결과와 다음 판단이 달라지는가?
- [ ] 11. 새 능력이 옛 공간을 재해석시키는가?
- [ ] 12. 덧셈 축 × 곱셈 축이 있는가? 승리 빌드가 다양한가?
- [ ] ★D. 퇴화 전략 3종을 봇으로 검사했는가? "봇 기준"을 명시했는가?
- [ ] 13. 설계자가 예상 못 한 해법이 플레이테스트에서 나오는가?
- [ ] 14. 죽어도 남는 것이 있는가? 옵션 메타 중심인가?
- [ ] 15. procgen 조각 풀이 해금으로 넓어지는가?
- [ ] 16. 두 루프가 서로의 결정을 바꾸는가? 거점이 눈에 보이게 자라는가?
- [ ] 17. 강화 단계마다 화면이 달라지는가? 쓸어버리기 구간이 있는가?

수명·진단
- [ ] 18. 리셋/클리어 후 새 규칙이 열리는가?
- [ ] 19. 목표 자가생성(sandbox·collection) 또는 문제 재생성(run·build)이 있는가?
- [ ] 20. 유능감/자율성/관계성 세 질문에 답할 수 있는가?
- [ ] ⚠. 복귀 장치가 과금·시간 압박·손실 공포와 결합해 있지 않은가?
- [ ] ★E. 수치가 아니라 목표 감각으로 튜닝했고, 플레이 감각을 보고했는가?

---

## 출처

초기 입력 자료 3종을 통합했다. 이후 돌의 심장 사용자 피드백(2026-12-25)으로 7번과 ★F~H를 보강했다. 사례는 실제 구현·사용자 방향 수락을 기록한 것이며 상용 품질 전체 통과를 뜻하지 않는다. 원본 보고서의 출처 번호를 유지한다.
읽은 날짜는 모두 2026-12-24 (KST), 웹 인덱스 기준이며 실시간 브라우저
검증은 하지 않았다.

- 세계 확장 조사 (용어 21개, 원칙 8개, 판매량 근거표. [10]~[38]은 이 조사의 출처 번호)
- 재미·재플레이성 조사 (용어 약 35개, 우선순위, 관계도. [K1][F1][SDT][M1][GF][CL][EM][FT][VR][CU][DP][LA][SP][RL][MA][PG][SR][S1]~[S8]은 이 조사의 출처 번호)
- 사용자 규칙 10개 (반란의 텃밭 개발 중 확정, ★ 승격 용어의 근거)

### 세계 확장 조사 출처

10. Phaser Tutorials, Ability Gating — https://phaser.io/tutorials/game-mechanics/ability-gating
11. iTechGuides, What Is a Metroidvania — https://www.itechguides.com/what-is-metroidvania-the-genres-defining-features-explained/
12. Game Design Lab, Hollow Knight systems — http://teemo.dev/game-design/hollow-knight/systems/game-overview/ 및 https://teemo.dev/game-design/hollow-knight/systems/ability-gated-world-map/
13. Subnautica biomes by depth — https://666666uc.com/guides/subnautica/biomes-depth/
14. Switchblade Gaming, Dave the Diver guide — https://www.switchbladegaming.com/cozy-games/dave-the-diver-guide/
15. Terraria Wiki, Hardmode — https://terraria.fandom.com/wiki/Hardmode
16. Game Design Lab, Celeste systems — https://teemo.dev/game-design/celeste/systems/game-overview/
17. Phaser Tutorials, Knowledge-Gated Progress — https://phaser.io/tutorials/game-mechanics/knowledge-gated-progress
18. Factorio Wiki, Research — https://wiki.factorio.com/Research
19. Game Design Lab, Cult of the Lamb dual-mode loop — https://teemo.dev/game-design/cult-of-the-lamb/systems/dual-mode-core-loop/
20. Late-introduced mechanics — https://saschb2b.github.io/game-mechanics/concepts/late-introduced-mechanics
21. Stardew Valley Community Center bundles — https://stealthygaming.com/stardew-valley-community-center-bundles/
22. Reward gating along the curve (drip vs burst) — http://teemo.dev/game-design/concepts/progression-curves/systems/reward-gating-along-the-curve/
23. GameBrief, What is Meta-Progression — https://www.gamebrief.net/glossary/meta-progression
24. The Daily Checkpoint, Hades analysis — https://thedailycheckpoint.com/hades-analysis/
25. Don't Starve Together caves and ruins guide — https://Dontstarvetogether.net/blog/dont-starve-together-caves-ruins-guide/ ; 아트 방향 — https://teemo.dev/game-design/dont-starve/systems/art-direction-and-visual-language/
26. Balatro jokers as multiplicative modifiers — https://saschb2b.github.io/game-mechanics/games/balatro/jokers
27. Hayao Design Codex, Balatro — https://hayao.dev/docs/codex/anchor-balatro
28. Binding of Isaac item synergies — https://thebindingofisaacrebirth.wiki/items/synergies/
29. PC Gamer, Vampire Survivors evolve weapons guide — https://www.pcgamer.com/vampire-survivors-evolve-weapons-evolutions-guide/
30. Video Game Design, Progression Systems (power fantasy) — https://datafield.dev/video-game-design/part-06/chapter-25/
31. Game Design Lab, Vampire Survivors progression — https://teemo.dev/game-design/vampire-survivors/systems/progression-systems/
32. Hayao Design Codex, Meta-Progression — https://hayao.dev/docs/codex/system-meta-progression
33. Game Design Lab, Prestige & Rebirth — http://teemo.dev/game-design/concepts/prestige-rebirth/systems/concepts-and-definitions/
34. Roguelike and roguelite design (Ascension/Heat) — https://gamedesign.gg/articles/roguelike-and-roguelite-design/
35. Procedural generation in games — https://thelockoftime.world/blog/procedural-generation-in-games
36. RimWorld Kickstarter (AI Storyteller) — https://www.kickstarter.com/projects/tynansylvester/rimworld
37. Game Developer, How RimWorld fleshes out the Dwarf Fortress formula — https://www.gamedeveloper.com/design/how-i-rimworld-i-fleshes-out-the-i-dwarf-fortress-i-formula
38. Game Design Lab, Undertale routes — https://teemo.dev/game-design/undertale/systems/overview-routes/

### 재미·재플레이성 조사 출처

- [K1] Koster, *A Theory of Fun* (2005) 요약: https://gdad.wiki/wiki/game-design/player-psychology/fun-as-learning
- [F1] Flow/난이도 곡선: https://gdad.wiki/wiki/game-design/player-psychology/flow ; https://gamedev-canon.alekseiprikhodko.com/m09-flow-difficulty.html
- [SDT] Ryan, Rigby & Przybylski (2006): https://selfdeterminationtheory.org/SDT/documents/2006_RyanRigbyPrzybylski_MandE.pdf
- [M1] Meier GDC 2012: https://www.gamedeveloper.com/design/gdc-2012-sid-meier-on-how-to-see-games-as-sets-of-interesting-decisions
- [GF] Game feel/juice: https://egmatic.com/blog/how-to-make-your-game-feel-good ; [GF2] https://wefav.com/notes/game-feel/
- [CL] Core/feedback loop: https://machinations.io/selected-models/feedback-loops ; https://gamedesign.guide/theory/theory/what-is-gameloop
- [EM] Emergence/affordance/telegraphing/agency: https://falcon.so/resources/game-design/emergent-gameplay ; https://game-design-cards.pages.dev/
- [FT] FTUE: https://antidote.gg/ftue-the-antidote-playbook/ ; https://paxl.co/blog/mobile-game-ftue-onboarding
- [VR] Variable-ratio/near-miss: https://sinadehesh.com/insights/variable-rewards-near-miss-ethics ; https://scihub101.com/gaming/why-random-loot-feels-rewarding
- [CU] Curiosity gap/Zeigarnik: https://datafield.dev/why-they-watch/part-01/chapter-05/ ; 재현 논의 https://github.com/hoodini/ai-agents-skills/blob/HEAD/skills/director/references/04-engagement-psychology-hooks.md
- [DP] Dark patterns (Zagal et al. 2013 분류): https://www.oxera.com/insights/agenda/articles/pay-to-play-protecting-consumers-in-online-gaming/
- [LA] Loss aversion/endowment: https://assemblyhq.com/guides/how-we-think/loss-aversion ; https://website.latenta.com/resources/behavioural-science/contents/loss-aversion-why-losses-hurt-more-than-gains-help
- [SP] Social proof: https://whennotesfly.com/concepts/psychology-behavior/what-is-social-proof-and-how-it-drives-behavior
- [RL] Roguelike/roguelite: https://unity.com/blog/what-is-a-roguelike-game
- [MA] Mastery/floor·ceiling: https://hayao.dev/docs/codex/system-mastery-curve ; https://gamedesign.gg/articles/difficulty-design/?utm_source=share&utm_medium=social&utm_campaign=article-share&utm_content=difficulty-design
- [PG] Procgen 한계: https://www.gamedeveloper.com/design/3-failings-of-procedurally-generated-game-design ; https://rozgames.com/article/procedural-generation-browser-games-when-adds-up
- [SR] Speedrun/modding/community: https://antidote.gg/player-creativity-in-gamification/
- [S1] Terraria 70M: https://store.steampowered.com/news/app/105600/view/662735945909403986?l=english
- [S2] Stardew: https://senseos.gg/guides/stardew-valley/copies-sold/
- [S3] Hollow Knight 15M: https://gamacharts.com/blog/indie-game-sales-official-figures
- [S4] Balatro 5M: https://www.pocketgamer.biz/balatro-exceeds-5-million-in-sales-on-all-platforms/
- [S5] Hades: https://gameworldobserver.com/2024/05/07/hades-2-79k-concurrent-players-vs-other-supergiant-games ; 추정 https://alineaanalytics.substack.com/p/dying-light-the-beast-hades-and-so
- [S6] Vampire Survivors 27M players: https://www.thegamebusiness.com/p/the-vampire-survivors-developer-is
- [S7] Slay the Spire 1.5M (2019): https://markan.games/games/646570-slay-the-spire/
- [S8] Celeste 1.7M: https://indiemakerlist.com/research/how-much-do-solo-game-developers-make/

주의: 우선순위 순서는 실증 순위가 아니라 의존성 기반 제안이다. 장르마다
순위가 달라질 수 있다. 확장 장치가 판매 성공의 원인이라는 인과는 검증
불가하며, 이 문서는 베스트셀러 공유 패턴과 이론의 정리다.
