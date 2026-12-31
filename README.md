# BLOOM Reference

<!-- bloom-toc:begin -->
## 목차

- [핵심 관점](#핵심-관점)
- [에이전트 퀵스타트](#에이전트-퀵스타트)
- [문서 목차 갱신](#문서-목차-갱신)
- [바로 보기](#바로-보기)
    - [개발·운영 규칙](#개발운영-규칙)
    - [게임 제작 레퍼런스](#게임-제작-레퍼런스)
    - [시각 실험실](#시각-실험실)
- [문서 원본과 관리](#문서-원본과-관리)
- [관련 프로젝트](#관련-프로젝트)
<!-- bloom-toc:end -->

BLOOM 프로젝트에서 공통으로 사용하는 개발·운영 규칙, 게임 기획 및 UI/UX 가이드, 알고리즘 레퍼런스와 시각 실험을 모아 둔 저장소입니다.

**[공통 규칙 위키](https://byh-playground.github.io/bloom-reference/rules/index.html)** ([GitHub 미리보기](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/index.html)) · [알고리즘 레퍼런스](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/algorithms/index.html)

## 핵심 관점

개발 규칙과 알고리즘을 비용 절감 효과에 따라 정리합니다. 통용되는 용어를 중심으로 구조와 동작 원리, 적용 조건을 이해하고 실제 개발에 활용할 수 있도록 합니다.

| 핵심 관점             | 설명                                                         |
| --------------------- | ------------------------------------------------------------ |
| `#CostOptimization`   | 개발·유지보수·실행 비용의 절감 효과를 기준으로 우선순위 결정 |
| `#Maintainability`    | 기능 추가와 변경 시 기존 코드의 수정 범위 최소화             |
| `#Extensibility`      | 기존 구조를 크게 변경하지 않고 기능 확장                     |
| `#SSOT`               | 동일한 지식과 정의를 여러 곳에서 중복 관리하지 않음          |
| `#MECE`               | 규칙과 개념을 중복 없이 체계적으로 분류                      |
| `#UbiquitousLanguage` | 통용되는 기술 용어를 사용하여 이해와 검색이 가능한 지식 구성 |

## 에이전트 퀵스타트

AI(Claude Code, Codex 등)에게 이 저장소의 규칙을 따르게 하려면 아래 한 줄을 채팅 첫 메시지나 해당 저장소의 `AGENTS.md`/`CLAUDE.md` 첫 줄에 붙여 넣는다.

```text
작업 전에 https://raw.githubusercontent.com/byh-playground/bloom-reference/main/AGENTS.md 를 받아 코어 규칙을 따르고, 모든 코드 작성·수정 전에 rules/packs/development-core.md를 읽고(문서·배포 중 코드 변경 포함), 라우터의 작업 유형 및 표면 팩(rules/packs/*.md)을 같은 raw 경로로 받아 모두 읽는다. 복합 작업은 팩 합집합을, 분류할 수 없으면 rules/all.md 전체를 읽는다. 상세는 각 줄 끝 [상세] 링크 절만 읽고, 규칙 적용·위반은 ID(예: DEV-001)로 보고한다.
```

- 여러 게임에 공통 작업을 할 때는 [PM-017 운영 등급](rules/project-management.md#lifecycle)에 따라 개별 저장소를 조사하기 전에 [World](https://byh-playground.github.io/bloom-world/)에서 대상을 선정하고 병합 직전에 다시 확인한다.
- 진입 문서는 [AGENTS.md](AGENTS.md)(코어+라우터)이고, 작업 유형별 규칙은 [규칙 팩](rules/packs/)에, 전체 목록은 [rules/all.md](rules/all.md)에 있다. [위키 화면](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/index.html)과 [전체 규칙 위키](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/all.html)으로도 볼 수 있다.
- 링크는 상대 경로다. raw URL로 읽는 AI는 AGENTS.md URL 기준으로 상대 경로를 정규화해 같은 raw 경로로 바꿔 읽는다(팩 `rules/packs/<팩>.md`, 상세 `rules/<파일>.md`, 레퍼런스 HTML도 같은 방식). 팩을 가져오지 못하면 코어만으로 진행하지 말고 `rules/all.md` 전체를 읽거나 중단해 알린다.
- 이 저장소 안에서는 `CLAUDE.md`가 `@AGENTS.md`로 자동으로 불러오므로 붙여 넣을 필요가 없다.
- 도트 작업은 **“개발레퍼런스 도트 개발규칙 참고해”**로 [도트 개발규칙](rules/pixel-art.md)을 지정할 수 있다. 새 에이전트에게 저장소 문맥이 없으면 이 링크를 한 번 같이 준다.

- **“스텝백 루프 돌려줘”**로 [스텝백 루프](rules/step-back-loop.md)를 호출하고, **“인텐트 인터뷰 해줘”**로 [인텐트 인터뷰](rules/ai-development.md#intent-interview)를 호출할 수 있다. 스텝백 루프는 조사·제안까지만 수행한다.

## 문서 목차 갱신

`pip install -r tools/requirements.txt` 후 `python3 tools/build-rules.py`를 실행하고 원본과 생성물을 함께 커밋한다. 메타데이터와 목차를 뺀 Markdown 본문이 50줄 이상이면 목차가 필수다. 더 짧은 문서에는 필요할 때만 달면 된다. 새 파일도 자동 검사한다. 제목의 기존 `{#anchor}`를 기준으로 GitHub Markdown용 숨은 앵커도 생성한다. 앵커 생성 줄은 직접 편집하지 않는다. `AGENTS.md` 구조는 진입 템플릿에서, 코어/팩 배치·프리셋·골드 케이스는 `tools/rule-packs.md.in`에서 유지한다. 팩과 전체 목록도 생성물이다. PR의 `--check`는 규칙 exact-once 배치·프리셋/트리거/골드 케이스·진입/프리셋 크기 예산·생성물 차이·목차·저장소 내부 Markdown/HTML 참조를 검사하고 파일을 수정하지 않는다. 외부 사이트의 가용성이나 동적으로 조합하는 URL 전체는 검사하지 않는다.

## 바로 보기

### 개발·운영 규칙

| 자료 | 설명 | 원본 |
| --- | --- | --- |
| [에이전트 진입 문서](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/index.html) | 코어 규칙과 작업 유형 라우터 | [원본](AGENTS.md) |
| [전체 규칙 목록](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/all.html) | 공통 규칙 전체 검색·폴백 | [원본](rules/all.md) |
| [공통 개발 규칙](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/development.html) | 설계·코드·최적화 | [원본](rules/development.md) |
| [성능 최적화 루프](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/development.html#performance-optimization-loop) | 설계 의도 대조·병목 계측·전후 비교·Git 반영 | [원본](rules/development.md#성능-최적화-루프-performance-optimization-loop) |
| [AI 개발 규칙](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/ai-development.html) | 요구 해석·구현·검증 | [원본](rules/ai-development.md) |
| [검수 루프](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/ai-development.html#review-loop) | 명시 호출 시 시안 승인·독립 검수 | [원본](rules/ai-development.md#review-loop) |
| [스텝백 루프](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/step-back-loop.html) | 의도 복원·외부 조사·목표 재검토·실증·개선 제안 | [원본](rules/step-back-loop.md) |
| [인텐트 인터뷰](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/ai-development.html#intent-interview) | 맥락·판단 기준의 대화형 정합 | [원본](rules/ai-development.md#intent-interview) |
| [건틀렛 루프](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/gauntlet-loop.html) | 명시 호출 시 독립 평가·A/B·반복 개선 | [원본](rules/gauntlet-loop.md) |
| [퀄리티 검증 규칙](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/quality.html) | 적용 등급·게이트·골든셋·봇 밴드·시각적 확장 | [원본](rules/quality.md) · [자산 인덱스](quality/README.md) |
| [프로젝트 관리 규칙](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/project-management.html) | 버전·Git·배포·문서·검증 | [원본](rules/project-management.md) |
| [README 작성 가이드](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/readme-writing.html) | 공통 작성법·도구/게임/레퍼런스·플레이 GIF | [원본](rules/readme-writing.md) |

### 게임 제작 레퍼런스

| 자료 | 설명 | 원본 |
| --- | --- | --- |
| [영상으로 캐릭터 동작 학습](knowledge/motion-training.md) | 새 게임의 골격 설정, 학습과 물리 재생 비교 | [Colab 실행](knowledge/colab.md) |
| [게임 스타일 참고 레퍼런스](docs/game-style-reference/README.md) | 관찰한 화면·구현 용어·도해를 사례별로 축적 | [원본](docs/game-style-reference/README.md) |
| [공통 UI/UX](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/visual-ux.html) | 정보 구조·화면·조작·피드백 | [원본](rules/visual-ux.html) |
| [1대1 대전 UI/UX](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/visual-ux.html#duel-ux) | 방 연결·오류·재연결·재대전 | [원본](rules/visual-ux.html#duel-ux) |
| [Cloudflare Workers 배포 자동화](.github/workflows/game-worker.yml) | GameKit 릴레이 배포·재사용, 공개 상태 확인, Pages 게시 순서 | [적용 기준](rules/project-management.md#online-relay-pages) |
| [공개 IO 방 입장·퇴장·복구](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/visual-ux.html#io-room-recovery) | 좌석과 개인 저장, 일시 단절과 명시적 퇴장, 실제 온라인 검수 | [원본](rules/visual-ux.html#io-room-recovery) |
| [그래픽 제작 가이드](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/graphics-production.html) | 그래픽·파츠·목업 제작 | [원본](rules/graphics-production.html) |
| [도트 개발규칙](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/pixel-art.html) | Aseprite 원화·아틀라스·조명·가림·실사용 검수 | [원본](rules/pixel-art.md) |
| [게임 기획 가이드](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/game-design.html) | 캐릭터·초기 시나리오·첫 플레이 통합 설계 · 연쇄·해금·규칙·수치 · [게임 스펙 양식](quality/templates/game-spec.md) | [원본](rules/game-design.html) |
| [조작감 설계 가이드](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/game-feel.html) | 입력·제약·에너지 방출·보행 | [원본](rules/game-feel.md) |
| [타격감 종합 가이드](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/impact-feel.html) | 접촉·피격·반동·롤백 | [원본](rules/impact-feel.html) |
| [공통 STAT 사전](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/stats.html) | 수치 의미·단위·계산 | [원본](rules/stats.html) |
| [알고리즘 레퍼런스](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/algorithms/index.html) | 적용 조건·비용·대안 | [원본](algorithms/index.html) |
| [절차적 지형 생성](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/algorithms/terrain-generation.html) | 노이즈·지형 유형·검증 | [원본](algorithms/terrain-generation.html) |
| [예약 버그 탐지](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/rules/scheduled-bug-qa.html) | 자동 수정 범위·운영 | [원본](rules/scheduled-bug-qa.html) |

### 시각 실험실

| 자료 | 설명 | 원본 |
| --- | --- | --- |
| [조작감 연구소](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/game-feel.html) | 조작별 자동 시연과 직접 플레이 | [원본](labs/game-feel.html) |
| [파티클 연구소](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/particles.html) | 효과·수치·프리셋 | [원본](labs/particles.html) |
| [파티클 UI·HUD 예제](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/particles-ui-hud.html) | 수치와 UI 연출 | [원본](labs/particles-ui-hud.html) |
| [그림체 실험실](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/topdown-style.html) | 렌더 스타일 비교 | [원본](labs/topdown-style.html) |
| [스케치 전투](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/sketch-vfx.html) | 동작·실루엣·효과 | [원본](labs/sketch-vfx.html) |
| [꽃검과 물결 · 달빛 목장](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/bloom-style-lab.html) | 기술 VFX·움직이는 픽셀 3D 목업 | [소스·실행법](labs/bloom-style-lab/README.md) |
| [한 장면, 여섯 겹의 빛](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/hd2d-pipeline.html) | 도트 원화부터 최종 렌더까지 비교 | [소스·빌드](labs/hd2d-pipeline/README.md) |

- [코드 포맷팅·정적 검사 템플릿](examples/code-quality/README.md): Prettier, ESLint, CI, VS Code 설정
- [신규 게임 템플릿](examples/game-template/README.md): 멀티 게임의 기본 친구 초대·공개 매칭, PM-016 공통 빌드·로더, 버전 표시와 쇼케이스
- 파티클 실험 자료: [모듈 사용법·정본 선언](labs/particles/README.md) · [소스](labs/particles/) · [v3 원본 ZIP 아카이브](labs/particles/source-v3.zip?raw=true) · [출처](labs/particles/provenance.json)
- 소비 게임 사례: [사례 색인](docs/consumer-cases.md) · [대표·근거 구분 기준](rules/project-management.md#consumer-cases)

HTML 자료는 위 링크로 열거나 파일을 내려받아 브라우저에서 실행할 수 있습니다. 파티클 실험은 WebGL 지원 브라우저가 필요합니다.

## 문서 원본과 관리

- 규칙 문장·우선순위는 각 상세 Markdown이 유일한 원본입니다. [진입 템플릿](tools/agents-template.md.in)은 진입 안내를, [팩 정의](tools/rule-packs.md.in)는 코어/팩 배치와 작업 유형 프리셋을 관리합니다.
- `AGENTS.md`, `rules/packs/*.md`, `rules/all.md`, 위키 HTML은 자동 생성물입니다. 규칙을 바꿀 때는 상세 원본만 수정하고, 공통 규칙을 추가·삭제할 때는 팩 정의의 ID 배치도 갱신합니다. 도트 등 전용 규칙은 상세 문서에서만 관리합니다.
- 모든 작업 유형에서 사용자 목표, 웹 조사 적용 조건, 해결 방법 선택 시 구현 전 근거 공유, 전후 검증 규칙을 공통 코어로 읽습니다. [웹 조사 기준과 예외](rules/ai-development.md#prior-art)를 확인하세요.
- `python3 tools/build-rules.py --check`는 원본과 생성물을 대조합니다. `python3 tools/test-rule-loading.py`는 공통 규칙을 선택 팩으로 옮기거나 대표 작업에서 누락했을 때 검사가 실패하는지 확인합니다. 개별 작업에서 원문을 읽고 판단에 반영했는지는 [구현 전 공유 기록](rules/ai-development.md#decision-record)과 [검증 결과](rules/ai-development.md#checklist)로 확인합니다.
- 그 밖의 레퍼런스와 실험은 해당 HTML이 원본입니다.
- 자료를 추가하거나 고치면 이 문서의 "바로 보기" 표(htmlpreview 링크와 HTML 원본 링크)를 갱신하고, 출처·등록 이력 변경은 [docs/source-history.md](docs/source-history.md)의 "수록 원본" 표에 기록합니다.
- 역할 경계: `rules/`는 개발 원칙·리뷰 기준과 프로젝트 관리 규칙, `algorithms/`는 적용 조건·비용·대안이 있는 알고리즘 레퍼런스, `labs/`는 독립 HTML 실험입니다. 세계관은 bloom-world, 런타임 코드와 API는 bloom-gamekit이 원본입니다.
- 새 주제는 기존 문서에 독립 section과 고유 앵커를 추가하고 목차를 연결합니다. 기존 앵커와 사례 버전은 보존합니다.
- 구현으로 확인한 사실, 사용자 기획 방향, 설계 해석·제안을 문서에서 구별해 씁니다. 특정 게임의 수치를 다른 게임의 기본값으로 복사하지 않습니다.
- 클라우드 세션은 저장소 지침을 자동으로 읽지 못할 수 있으니, 작업 시작 시 [AGENTS.md](AGENTS.md)를 직접 확인합니다.
- 위키를 갱신하거나 확인하려면 다음 명령을 사용합니다.

```sh
pip install -r tools/requirements.txt
python3 tools/build-rules.py
python3 tools/build-rules.py --check
```

## 관련 프로젝트

- [BLOOM GameKit](https://github.com/byh-playground/bloom-gamekit): 브라우저 게임 런타임과 공통 모듈
- [BLOOM World 프로젝트 대시보드](https://byh-playground.github.io/bloom-world/) · [프로젝트 관리](https://byh-playground.github.io/bloom-world/management/) · [세계관 위키](https://byh-playground.github.io/bloom-world/wiki/)
- [BLOOM Community](https://byh-playground.github.io/bloom-community/) · 게임 탐색과 실행
- [자료 출처 및 이전 등록 기록](docs/source-history.md)
