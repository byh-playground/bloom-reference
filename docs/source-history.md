# 자료 출처와 등록 이력

이 문서는 README에 누적되어 있던 자료 등록·원본 출처와 당시 변경 설명을 보존합니다. 과거 파일명·버전·측정 범위는 당시 기록이며 현재 계약이 아닙니다. 현재 공개 색인은 [README](../README.md), 상세 원칙은 각 규칙 원본을 따릅니다.

[정리 이전 README 원문](https://github.com/byh-playground/bloom-reference/blob/1a38a230ac0d0acd9b0248f96b55f1784b049de4/README.md)

## 등록 및 변경 기록

2026-10-11 공통 UI/UX 문서는 기존 `rules/visual-ux.html`을 확장했습니다. URL·상태·생명주기부터 모바일·트리·전투·보상·소개까지 후변경 비용과 체감 효과에 따른 P1–P10 순서이며, 사용자 확정 원칙과 게임별 사례·새 권장안을 구별합니다. 기존 목차 앵커와 관련 링크를 유지합니다. 병합 전 리뷰는 바로 보기 주소의 `main`을 PR head commit SHA로 바꾸고, 병합 후에는 위 main 링크를 사용합니다.

2026-10-14 게임 기획 가이드 `rules/game-design.html`을 추가했습니다. 첫 주제는 바운코의 충돌·후속 돌진과 털실 대소동의 동등 티어 합체를 대표 사례로 정리한 연쇄 반응의 재미입니다. 기존 위키형 목차·검색·테마 형식을 재사용하고 구현 확인·사용자 기획 방향·설계 가설을 구별합니다. 두 번째 주제는 다음 지역·스테이지·기능 해금이며, Nintendo(원더·메트로이드 드레드)와 Wube(Factorio: Space Age)의 공식 자료를 연결합니다. 이후 기획 팁은 독립 주제로 확장합니다. 2026-10-16 미지정 수치 초안의 정규화와 기준값 기반 파생 원칙을 AI 개발 규칙에 추가하고, 게임 기획 가이드에서 단일 원본으로 연결했습니다. 예시·기존 프로젝트 값의 임의 변경은 하지 않습니다. 같은 날 SVG 정적 벡터 아트의 원본 유지·브라우저 시작 시 1회 컴파일·캐시 재사용 규칙과 Farm의 과대 생성 메시 번들 사례도 AI 개발 규칙에 기록했습니다. Farm 0.6.1 저장 경로를 코드 기준으로 확인해 변경 없는 전체 직렬화·복원과 렌더 경로의 동기 I/O를 구분하는 자동 저장 안티패턴도 기록했습니다. 짧은 주기 자체를 금지하거나 기기 지연의 유일 원인으로 과장하지 않습니다.

2026-10-20 게임 기획 가이드 `rules/game-design.html`에 세 번째 주제로 규칙 단순화를 추가했습니다. 수치를 뺀 한두 줄 메인 규칙과 한 줄씩의 예외로 규칙을 설명하는 구조, 소환수 시험판 예시, 맞지 않을 때의 리팩토링 기준과 체크리스트를 담았습니다. 기존 수치 초안·사례 근거 장은 번호만 4·5장으로 밀렸고 앵커는 그대로입니다.

2026-11-12 알고리즘 레퍼런스에 A085 화면 공간 쇼크웨이브 왜곡(렌더·표현)을 추가하고, 타격감 종합 가이드 3장에 덧그림 가림의 측정·구조적 방지 절(`#overdraw-occlusion`)을 추가했습니다. 모두 bloom-takraw 0.17.4(PR #131, 커밋 bc4134f) 발배구 사례의 구현 사실이며, 실기기 비용은 측정하지 않았습니다.

2026-12-27 게임 기획 대화에서 제안한 농부·달팽이·무기상인 소재를 `rules/game-design.html`의 콘셉트와 통합 설계 예시로 정리했다. 개연성의 정의는 재미 용어 ★C, 작성 항목은 게임 스펙 양식에서 관리한다. 예시는 플레이 검증 전의 가설이다.

## 수록 원본

2026-10-07에 수록한 자료와 이후 추가한 공통·운영 레퍼런스를 아래 고정 경로에서 관리합니다. 기존 원본의 수정일은 UTC 기준이며 새 운영 레퍼런스는 조사·작성일을 표시합니다.

| 저장 경로 | 원본 파일 | 수정일 |
| --- | --- | --- |
| `rules/development.md` → `rules/development.html` (생성물) | `common-development-rules-priority-wiki-v14.html` (2026-10-30 Markdown 원본으로 전환, 규칙 줄 추가, 리뷰 순서 표 번호 재부여) | 2026-10-30 |
| `rules/ai-development.md` → `rules/ai-development.html` (생성물) | AI 요청 해석·검색 비교·공통 모듈 개선·소비 게임 적용 규칙 (이 저장소에서 작성, 2026-10-30 Markdown 원본으로 전환, 규칙 줄 추가; 2026-12-19 Intent Interview 통합) | 2026-12-19 |
| `rules/gauntlet-loop.md` → `rules/gauntlet-loop.html` (생성물) | 건틀렛 루프 원문·GitHub 스타 순 참고·독립 평가·블라인드 A/B 실행 규칙 (이 저장소에서 작성) | 2026-11-21 |
| `rules/step-back-loop.md` → `rules/step-back-loop.html` (생성물) | 사용자 첨부 마스터 프롬프트·확정 인터뷰·Step-Back Prompting 선행 자료; 출처는 해당 문서에 기록 | 2026-12-19 |
| `AGENTS.md` → `rules/index.html` (생성물) | 에이전트 진입 문서 코어+라우터 (이 저장소에서 작성, 규칙 줄은 상세 문서와 동일 문장; 2026-12-19 점진 로딩 전환) | 2026-12-19 |
| `rules/packs/*.md`, `rules/all.md` → `rules/all.html` (생성물) | 작업 유형별 규칙 팩과 전체 목록 (상세 Markdown에서 생성, 배치는 `tools/rule-packs.md.in`) | 2026-12-19 |
| `rules/project-management.md` → `rules/project-management.html` (생성물) | `common_project_management_rules.html` (원본 무빌드 배포·main/Nightly·Stable 기준선 갱신, 2026-10-30 Markdown 원본으로 전환, 규칙 줄 추가) | 2026-10-30 |
| `rules/visual-ux.html` | 공통 UI/UX 레퍼런스 (기존 시각·UX 확장, 2026-12-19 마스터 프롬프트 5절 중 누락 권장안 보완) | 2026-12-19 |
| `rules/graphics-production.html` | 그래픽 제작 가이드 (쌀콩팡! 수박 SVG 사례, 작업 중 목업 공유와 검증·통합 절차) | 2026-11-08 |
| `rules/game-design.html` | 게임 기획 가이드 (콘셉트·통합 설계 보완) | 2026-12-27 |
| `rules/stats.html` | 공통 STAT 의미·계약 사전 (이 저장소에서 작성) | 2026-10-10 |
| `algorithms/terrain-generation.html` | FastNoise 공식 원문 기반 지형 생성 조사 (이 저장소에서 작성) | 2026-10-10 |
| `rules/scheduled-bug-qa.html` | 예약 버그 탐지·자동 수정 운영 조사 (이 저장소에서 작성) | 2026-10-08 |
| `algorithms/index.html` | `specific-development-algorithm-wiki-v3.html` | 2026-10-07 |
| `labs/particles.html` | `BLOOM_Particle_Lab_v3_GameKit.html` | 2026-10-07 |
| `labs/particles-ui-hud.html` | `BLOOM_UI_HUD_Example_v3.html` | 2026-10-07 |
| `labs/topdown-style.html` | `style_lab_bloom_knit_v9.html` | 2026-10-07 |
| `labs/sketch-vfx.html` | `procedural_sketch_vfx_visual_review.html` | 2026-10-06 |

Style Lab v9는 기존 8종 스타일·스틱맨 횡스크롤·블룸 탑다운 예제를 유지하면서 털실/손뜨개 스타일과 재질 비교를 추가한 완료본입니다. 같은 고정 경로를 갱신했으며 이전 중간본은 중복 수록하지 않았습니다. 갱신할 때는 고정 경로의 HTML과 위 원본 정보를 함께 바꾸고, 이전 내용은 Git 이력으로 확인합니다.

2026-10-07 런타임 이관에 맞춰 `algorithms/index.html`의 Rollback 계약 링크 한 곳을 bloom-gamekit의 `modules/rollback-netcode/CONTRACT.md`로 갱신했습니다. 원본 자료의 설명·알고리즘·화면과 다른 링크는 바꾸지 않았습니다.

2026-10-10에는 나무위키형 목차·검색·테마를 갖춘 공통 시각·UX 규칙, STAT 사전, 지형 생성 문서를 추가했습니다. 기존 개발·관리 규칙에는 재사용 capability/config 예시, 전문 문서 연결, 실제 의존성·mock·fallback·RTC 및 실패 단계 구분만 보강했습니다. 180초 버그 검증 상한은 유지합니다. 새 문서의 원칙·계산 예시는 프로젝트 설계 규약이며 모든 게임에 모든 STAT이나 고정 수치를 강제하지 않습니다. 지형 기술 출처는 [FastNoiseLite](https://github.com/Auburn/FastNoiseLite), [FastNoise2](https://github.com/Auburn/FastNoise2), [Jordan Peck](https://jordanpeck.me) 및 각 HTML의 출처 절에서 관리합니다. 게임 산출물·런타임·SDK 적용 결과는 포함하지 않습니다.
