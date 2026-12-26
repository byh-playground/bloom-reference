# 소비 게임 사례 색인

<!-- bloom-toc:begin -->
## 목차

- [visual-ux (공통 UI/UX)](#visual-ux-공통-uiux)
- [impact-feel (타격감)](#impact-feel-타격감)
- [graphics-production · game-design · scheduled-bug-qa](#graphics-production--game-design--scheduled-bug-qa)
- [algorithms (알고리즘 레퍼런스)](#algorithms-알고리즘-레퍼런스)
- [규칙 Markdown 사례](#규칙-markdown-사례)
<!-- bloom-toc:end -->

규칙·가이드·알고리즘 레퍼런스가 소비 게임과 GameKit의 실제 코드를 사례로 든 링크의 색인이다. 선정·교체·강등 기준은 [PM-012 소비 게임 사례 링크](../rules/project-management.md#consumer-cases)가 소유하고, 이 문서는 사례별 판정 결과만 소유한다.

- **대표 사례**: 지금 따라 하거나 현재 상태를 확인할 대상. 소비 게임 `main` 링크를 쓰고, 게임·확인일·현재 상태를 적는다.
- **근거 사례**: 당시 판단·측정·검수의 증거. 40자 커밋 permalink 또는 PR 링크를 쓰고, 역사 표시와 복사 대상이 아님을 적는다.
- HTML 전용 가이드 6종(visual-ux, game-design, graphics-production, impact-feel, stats, scheduled-bug-qa), 알고리즘 레퍼런스(`algorithms/index.html`)의 case·공유 출처 링크, 규칙 Markdown(`rules/*.md`)의 게임·GameKit 링크는 이 색인에 있어야 하며, 오프라인 검사가 등록 여부·낡은 행·규칙 ID 실존·확인일 유효성을 확인한다. stats 가이드는 게임 링크가 없다. 대표 사례 링크는 저장소 루트가 아니라 `blob/main/...`·`tree/main/...`으로 main을 명시한다.
- 대표 사례의 현재 상태는 행별 확인일에 각 저장소 `main`에서 파일 존재를 확인한 결과다. 파일이 사라졌거나 역할이 바뀐 사례는 현재 위치로 갱신하거나 근거로 강등했고, 그 사유를 상태 칸에 남겼다.

## visual-ux (공통 UI/UX)

| 가이드·절 | 규칙 ID | 사례 | 구분 | 링크 | 확인일·현재 상태 |
| --- | --- | --- | --- | --- | --- |
| visual-ux · 1대1 대전 계약 | DEV-038, AI-013 | 핀모리 duel-net.js | 대표 | [pinmori/src/duel-net.js](https://github.com/byh-playground/pinmori/blob/main/src/duel-net.js) | 2026-12-19 · main 존재, 연결/세션 소스 |
| visual-ux · 1대1 대전 계약 | DEV-038 | 핀모리 main.js | 대표 | [pinmori/src/main.js](https://github.com/byh-playground/pinmori/blob/main/src/main.js) | 2026-12-19 · main 존재 |
| visual-ux · 1대1 대전 계약 | DEV-038 | 핀모리 style.css | 대표 | [pinmori/src/style.css](https://github.com/byh-playground/pinmori/blob/main/src/style.css) | 2026-12-19 · main 존재 |
| visual-ux · 구현 순서·인수 검수 | DEV-038, PM-012 | 핀모리 실행 계약 | 대표 | [pinmori/CONTRACT.md](https://github.com/byh-playground/pinmori/blob/main/CONTRACT.md) | 2026-12-19 · main 존재 |
| visual-ux · 1대1 대전 계약 | DEV-038 | 핀모리 template.html | 근거 | [pinmori/src/template.html](https://github.com/byh-playground/pinmori/blob/3e26ff807556ce8799d047ca0ce4f8b5ef4fa605/src/template.html) | 역사 · 현재 main에 없음, 강등. 복사 대상 아님 |
| visual-ux · 1대1 대전 계약·인수 검수 | AI-013, PM-010 | 핀모리 PR #26 검수 기록 | 근거 | [pinmori/pull/26](https://github.com/byh-playground/pinmori/pull/26) | 역사 · 당시 검수 기록 |
| visual-ux · 자동 매칭 따라 하기 | DEV-038, AI-021 | 쌀콩팡 운영 문서 | 대표 | [rally-frontier/docs/online-1v1.md](https://github.com/byh-playground/rally-frontier/blob/main/docs/online-1v1.md) | 2026-12-19 · main 존재 |
| visual-ux · 자동 매칭 따라 하기 | DEV-038 | 쌀콩팡 배포 설정 | 대표 | [rally-frontier/server/matchmaking](https://github.com/byh-playground/rally-frontier/tree/main/server/matchmaking) | 2026-12-19 · main 존재 |
| visual-ux · 자동 매칭 따라 하기 | DEV-038 | 쌀콩팡 메뉴·검색 화면 | 대표 | [rally-frontier/index.html](https://github.com/byh-playground/rally-frontier/blob/main/index.html) | 2026-12-19 · main 존재, 줄 앵커는 현재 위치 특정 불가로 제거 |
| visual-ux · 자동 매칭 따라 하기 | DEV-038 | 쌀콩팡 대기 조회·검색 제어기 | 대표 | [rally-frontier/src/net/online-match.js](https://github.com/byh-playground/rally-frontier/blob/main/src/net/online-match.js) | 2026-12-19 · main 존재, 줄 앵커 제거 |
| visual-ux · 자동 매칭 따라 하기 | DEV-038 | 쌀콩팡 인계·화면 연결 | 대표 | [rally-frontier/src/main.js](https://github.com/byh-playground/rally-frontier/blob/main/src/main.js) | 2026-12-19 · main 존재, 줄 앵커 제거 |
| visual-ux · 자동 매칭 따라 하기 | DEV-038 | 쌀콩팡 퇴장 송수신 | 대표 | [rally-frontier/src/net/rtc-transport.js](https://github.com/byh-playground/rally-frontier/blob/main/src/net/rtc-transport.js) | 2026-12-19 · main 존재, 줄 앵커 제거 |
| visual-ux · 자동 매칭 따라 하기 | PM-015 | 쌀콩팡 고정 GameKit 0.67.20 lock | 근거 | [rally-frontier/gamekit.lock.json](https://github.com/byh-playground/rally-frontier/blob/19419f8b64079bd9be050b44143c2cffea4a2af0/gamekit.lock.json) | 역사 · 당시 소비 버전 증거, 현재 고정값 아님 |
| visual-ux · 자동 매칭 따라 하기 | AI-013, PM-010 | 쌀콩팡 PR #528 구현·검수 | 근거 | [rally-frontier/pull/528](https://github.com/byh-playground/rally-frontier/pull/528) | 역사 · 당시 검수 기록 |
| visual-ux · 자동 매칭 따라 하기 | AI-021, DEV-038 | GameKit 매처 | 대표 | [bloom-gamekit/modules/game-server/matchmaker.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/game-server/matchmaker.js) | 2026-12-19 · main 존재 |
| visual-ux · 자동 매칭 따라 하기 | AI-021, DEV-038 | GameKit Cloudflare 어댑터 | 대표 | [bloom-gamekit/modules/game-server/adapters/cloudflare/matchmaking.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/game-server/adapters/cloudflare/matchmaking.js) | 2026-12-19 · main 존재 |
| visual-ux · 자동 매칭 따라 하기 | AI-021, DEV-038 | GameKit 매칭 클라이언트 | 대표 | [bloom-gamekit/modules/transport/matchmaking.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/transport/matchmaking.js) | 2026-12-19 · main 존재 |
| visual-ux · 게스트 표시 태그 | DEV-038 | GameKit 게스트 프로필 | 대표 | [bloom-gamekit/modules/transport/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/transport/README.md#게스트-표시-id와-닉네임) | 2026-12-19 · main 존재 |
| visual-ux · 게스트 표시 태그 | DEV-038 | GameKit 대기열 조회 | 대표 | [bloom-gamekit/modules/transport/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/transport/README.md#대기자-유무-확인) | 2026-12-19 · main 존재 |
| visual-ux · 구현 순서·인수 검수 | DEV-038, AI-021 | GameKit transport 1:1 방 | 대표 | [bloom-gamekit/modules/transport/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/transport/README.md#11-방-연결과-재연결-createnostrroom) | 2026-12-19 · main 존재 |
| visual-ux · 구현 순서·인수 검수 | DEV-038 | GameKit rollback | 대표 | [bloom-gamekit/modules/rollback/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/README.md) | 2026-12-19 · main 존재 |
| visual-ux · 구현 순서·인수 검수 | DEV-035 | GameKit simloop | 대표 | [bloom-gamekit/modules/simloop/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/simloop/README.md) | 2026-12-19 · main 존재 |
| visual-ux · 구현 순서·인수 검수 | DEV-038 | GameKit interpolation | 대표 | [bloom-gamekit/modules/interpolation/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/interpolation/README.md) | 2026-12-19 · main 존재 |
| visual-ux · 퇴장·단절 전장 상태 | DEV-038 | 소울모리 입장 계약 | 근거 | [bloom-soulmori/docs/PRD.md](https://github.com/byh-playground/bloom-soulmori/blob/51f90da11f625fc5e3a8a508d61cc2db08c83685/docs/PRD.md#채널형-온라인-레이드) | 역사 · 당시 계약 문구 증거 |
| visual-ux · 브라우저 인수 검수 | AI-013, PM-010 | 소울모리 입장 검수 PR #29 | 근거 | [bloom-soulmori/pull/29](https://github.com/byh-playground/bloom-soulmori/pull/29) | 역사 · 당시 검수 기록 |
| visual-ux · 브라우저 인수 검수 | AI-013, PM-010 | 소울모리 연속 복귀 검수 PR #31 | 근거 | [bloom-soulmori/pull/31](https://github.com/byh-playground/bloom-soulmori/pull/31) | 역사 · 당시 검수 기록 |
| visual-ux · 좌표·시간·렌더 일치 | AI-021 | GameKit 모듈 색인 | 대표 | [bloom-gamekit/modules](https://github.com/byh-playground/bloom-gamekit/tree/main/modules) | 2026-12-19 · main 존재 |
| visual-ux · 행동 중심 UX 계약 | AI-005, AI-013 | 핀모리 v0.64.1 PR #183 | 근거 | [pinmori/pull/183](https://github.com/byh-playground/pinmori/pull/183) | 역사 · 당시 구현·검수 기록 |
| visual-ux · 행동 중심 UX 계약 | AI-005, AI-013 | 핀모리 v0.64.2 PR #184 | 근거 | [pinmori/pull/184](https://github.com/byh-playground/pinmori/pull/184) | 역사 · 당시 구현·검수 기록 |
| visual-ux · i18n·메인 화면·출처 | DEV-001 | 바운코 v0.14.6 README | 근거 | [bloom-bounko/README.md](https://github.com/byh-playground/bloom-bounko/blob/03ae70ce7f57df92d5d4090fca3914da5b6820a6/README.md) | 역사 · 버전 고정 사례, 현재 설명 아님 |
| visual-ux · 모바일 미니 트리 | AI-024 | 바운코 v0.17.2 PR #35 | 근거 | [bloom-bounko/pull/35](https://github.com/byh-playground/bloom-bounko/pull/35) | 역사 · 당시 변경 기록 |
| visual-ux · 모바일 미니 트리 | AI-024 | 바운코 v0.17.2 고정 커밋 | 근거 | [bloom-bounko/tree](https://github.com/byh-playground/bloom-bounko/tree/40c8158cc9d39afcc029d8379e597464ac6a789a) | 역사 · 당시 상태 증거 |
| visual-ux · 모바일 미니 트리 | AI-024 | 바운코 v0.17.3 PR #36 | 근거 | [bloom-bounko/pull/36](https://github.com/byh-playground/bloom-bounko/pull/36) | 역사 · 당시 변경 기록 |
| visual-ux · 모바일 미니 트리 | AI-024 | 바운코 v0.17.3 고정 커밋 | 근거 | [bloom-bounko/tree](https://github.com/byh-playground/bloom-bounko/tree/432d3ac9dc479ba9a2c6738e74901673a99ba206) | 역사 · 당시 상태 증거 |
| visual-ux · 메인 화면 기본 구성 | AI-021 | GameKit scenario | 대표 | [bloom-gamekit/modules/scenario](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/scenario) | 2026-12-19 · main 존재 |

## impact-feel (타격감)

| 가이드·절 | 규칙 ID | 사례 | 구분 | 링크 | 확인일·현재 상태 |
| --- | --- | --- | --- | --- | --- |
| impact-feel · 반동·접점·Squash·Impulse·넉백·대표 best practice·근거 | DEV-036 | 바운코 README | 대표 | [bloom-bounko/README.md](https://github.com/byh-playground/bloom-bounko/blob/main/README.md) | 2026-12-19 · main 존재, 최신 코드 읽기 대상 |
| impact-feel · 반동·접점·Impulse·대표 best practice·근거 | DEV-036 | 바운코 게임 코드 | 대표 | [bloom-bounko/index.html](https://github.com/byh-playground/bloom-bounko/blob/main/index.html) | 2026-12-19 · main 존재 |
| impact-feel · 대표 best practice·근거 | DEV-036 | 바운코 스킬 시퀀스 | 대표 | [bloom-bounko/ultimates.js](https://github.com/byh-playground/bloom-bounko/blob/main/ultimates.js) | 2026-12-19 · main 존재 |
| impact-feel · 덧그림 가림·GameKit API 대조 | DEV-033, AI-015 | 발배구 PR #131 | 근거 | [bloom-takraw/pull/131](https://github.com/byh-playground/bloom-takraw/pull/131) | 역사 · 전후 측정 기록 |
| impact-feel · 카메라 흔들림 | AI-021 | GameKit camera | 대표 | [bloom-gamekit/modules/camera/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/camera/README.md) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | AI-021 | GameKit input README | 대표 | [bloom-gamekit/modules/input/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/input/README.md) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | AI-021 | GameKit input actions | 대표 | [bloom-gamekit/modules/input/actions.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/input/actions.js) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API·근거 | DEV-038 | GameKit rollback 계약 | 대표 | [bloom-gamekit/modules/rollback/CONTRACT.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/CONTRACT.md) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | DEV-038 | GameKit rollback README | 대표 | [bloom-gamekit/modules/rollback/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/README.md) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | DEV-038 | GameKit rollback core | 대표 | [bloom-gamekit/modules/rollback/core.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/core.js) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | DEV-035 | GameKit simloop README | 대표 | [bloom-gamekit/modules/simloop/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/simloop/README.md) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | DEV-035 | GameKit simloop loop | 대표 | [bloom-gamekit/modules/simloop/loop.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/simloop/loop.js) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | DEV-038 | GameKit presentation-events README | 대표 | [bloom-gamekit/modules/presentation-events/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/presentation-events/README.md) | 2026-12-19 · main 존재 |
| impact-feel · 현재 GameKit API | DEV-038 | GameKit presentation-events 구현 | 대표 | [bloom-gamekit/modules/presentation-events/index.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/presentation-events/index.js) | 2026-12-19 · main 존재 |

## graphics-production · game-design · scheduled-bug-qa

| 가이드·절 | 규칙 ID | 사례 | 구분 | 링크 | 확인일·현재 상태 |
| --- | --- | --- | --- | --- | --- |
| graphics-production · 파츠 조립 | AI-020 | 쌀콩팡 수박 파츠 시트 원본 | 대표 | [rally-frontier/assets/sprites/watermelon/parts.svg](https://github.com/byh-playground/rally-frontier/blob/main/assets/sprites/watermelon/parts.svg) | 2026-12-19 · main 존재 |
| graphics-production · 파츠 조립·원본/렌더 구분 | AI-020, DEV-033 | 쌀콩팡 수박 조립·로더 | 대표 | [rally-frontier/src/units/watermelon/sprite.js](https://github.com/byh-playground/rally-frontier/blob/main/src/units/watermelon/sprite.js) | 2026-12-19 · 옛 src/render/watermelon-sprite.js는 main에 없어 현재 위치로 갱신 |
| game-design · 사례 근거 | AI-005 | 바운코 연쇄 반응 코드 | 근거 | [bloom-bounko/index.html](https://github.com/byh-playground/bloom-bounko/blob/288341bc227f2807d327f87196ca4b5aba36b814/index.html) | 역사 · 당시 함수 근거 |
| game-design · 사례 근거 | AI-005 | 털실 대소동 합체 코드 | 근거 | [yarn-mayhem/index.html](https://github.com/byh-playground/yarn-mayhem/blob/69ce00511a221620ce19e9ac6aee456425983eb7/index.html) | 역사 · 당시 함수 근거 |
| game-design · 사례 근거 | PM-012 | BLOOM UI/UX 문서 관례 | 근거 | [bloom-reference/rules/visual-ux.html](https://github.com/byh-playground/bloom-reference/blob/1ab53f97402638ae58ae8c77fba8d18530dea7d6/rules/visual-ux.html) | 역사 · 당시 문서 관례 증거 |
| scheduled-bug-qa · 쌀콩팡 적용 예 | PM-009, PM-014 | 쌀콩팡 netcode-ui-e2e | 근거 | [rally-frontier/scripts/netcode-ui-e2e.cjs](https://github.com/byh-playground/rally-frontier/blob/77e57982e6375c54312a73a227f6512e3d75a1ba/scripts/netcode-ui-e2e.cjs) | 역사 · 현재 main에 없음, 단축 해시를 전체 해시로 교체 |
| scheduled-bug-qa · 쌀콩팡 적용 예 | PM-009, PM-014 | 쌀콩팡 당시 pages.yml | 근거 | [rally-frontier/.github/workflows/pages.yml](https://github.com/byh-playground/rally-frontier/blob/77e57982e6375c54312a73a227f6512e3d75a1ba/.github/workflows/pages.yml) | 역사 · 조사 시점 상태 |
| scheduled-bug-qa · 쌀콩팡 적용 예 | PM-009, PM-014 | 쌀콩팡 Development Contract | 근거 | [rally-frontier/index.html](https://github.com/byh-playground/rally-frontier/blob/77e57982e6375c54312a73a227f6512e3d75a1ba/index.html) | 역사 · 조사 시점 상태 |

## algorithms (알고리즘 레퍼런스)

공유 출처표(REFS)와 항목별 사례 링크(case)를 함께 적는다. 항목별 링크가 없는 항목은 공유 출처표만으로 연결되며, 무리하게 전 항목을 채우지 않는다.

| 가이드·절 | 규칙 ID | 사례 | 구분 | 링크 | 확인일·현재 상태 |
| --- | --- | --- | --- | --- | --- |
| algorithms · 공유 출처 rally | AI-019 | 쌀콩팡 구현·벤치마크 | 대표 | [rally-frontier/README.md](https://github.com/byh-playground/rally-frontier/blob/main/README.md) | 2026-12-19 · main 존재 |
| algorithms · 공유 출처 gamekit | AI-019, AI-021 | GameKit 공통 SDK | 대표 | [bloom-gamekit/tree/main](https://github.com/byh-playground/bloom-gamekit/tree/main) | 2026-12-19 · main 존재 |
| algorithms · 공유 출처 star | DEV-038 | GameKit 중앙 명령 확정 롤백 | 대표 | [bloom-gamekit/modules/multiplayer/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/multiplayer/README.md) | 2026-12-19 · main 존재 |
| algorithms · 공유 출처 budmori | AI-019 | 버드모리 적용·설명 | 대표 | [budmori-io/README.md](https://github.com/byh-playground/budmori-io/blob/main/README.md) | 2026-12-19 · main 존재 |
| algorithms · 공유 출처 sap | AI-019 | 버드모리 SAP 비교 보고서 | 근거 | [budmori-io/tests/adaptive-sap-comparison-report.md](https://github.com/byh-playground/budmori-io/blob/f8f32c899a463f45d5cfde487d33f4d220f8b57b/tests/adaptive-sap-comparison-report.md) | 역사 · 현재 main에 없음, 당시 실험 증거 |
| algorithms · A032 Fixed Timestep | DEV-035 | GameKit simloop | 대표 | [bloom-gamekit/modules/simloop/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/simloop/README.md) | 2026-12-19 · main 존재 |
| algorithms · A035 Deterministic Simulation | DEV-038 | GameKit deterministic | 대표 | [bloom-gamekit/modules/deterministic/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/deterministic/README.md) | 2026-12-19 · main 존재 |
| algorithms · A042 Rollback Netcode | DEV-038 | GameKit rollback | 대표 | [bloom-gamekit/modules/rollback/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/README.md) | 2026-12-19 · main 존재 |
| algorithms · A048 Sparse Snapshot History | DEV-038 | GameKit rollback 계약 | 대표 | [bloom-gamekit/modules/rollback/CONTRACT.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/CONTRACT.md) | 2026-12-19 · main 존재 |
| algorithms · A051 Presentation Event Deduplication | DEV-038 | GameKit presentation-events | 대표 | [bloom-gamekit/modules/presentation-events/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/presentation-events/README.md) | 2026-12-19 · main 존재 |
| algorithms · A062 State Interpolation | DEV-038 | GameKit interpolation | 대표 | [bloom-gamekit/modules/interpolation/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/interpolation/README.md) | 2026-12-19 · main 존재 |
| algorithms · A064 Render Batching | DEV-033, DEV-034 | 쌀콩팡 PR #183 | 근거 | [rally-frontier/pull/183](https://github.com/byh-playground/rally-frontier/pull/183) | 역사 · 당시 측정 기록 |
| algorithms · A074 Object Pooling | AI-011 | 쌀콩팡 PR #171 | 근거 | [rally-frontier/pull/171](https://github.com/byh-playground/rally-frontier/pull/171) | 역사 · 당시 적용 기록 |
| algorithms · A077 Hash Map / Set | AI-011 | 쌀콩팡 PR #169 | 근거 | [rally-frontier/pull/169](https://github.com/byh-playground/rally-frontier/pull/169) | 역사 · 당시 적용 기록 |
| algorithms · A079 Bounded Cache | AI-011 | GameKit PR #264 | 근거 | [bloom-gamekit/pull/264](https://github.com/byh-playground/bloom-gamekit/pull/264) | 역사 · 당시 적용 기록 |
| algorithms · A085 Screen-space Shockwave | DEV-033 | 발배구 PR #131 | 근거 | [bloom-takraw/pull/131](https://github.com/byh-playground/bloom-takraw/pull/131) | 역사 · 전후 측정 기록 |

## 규칙 Markdown 사례

| 가이드·절 | 규칙 ID | 사례 | 구분 | 링크 | 확인일·현재 상태 |
| --- | --- | --- | --- | --- | --- |
| ai-development · 자동 저장 나쁜 예 | AI-011 | 버드모리 Farm 0.6.1 farm-app | 근거 | [budmori-io/src/farm-app.js](https://github.com/byh-playground/budmori-io/blob/990349c08a260bc4cf147b7269f4d295b6296e40/src/farm-app.js#L169-L185) | 역사 · 나쁜 예, 복사 대상 아님 |
| ai-development · 자동 저장 나쁜 예 | AI-011 | 버드모리 FarmStorage | 근거 | [budmori-io/src/farm-storage.js](https://github.com/byh-playground/budmori-io/blob/990349c08a260bc4cf147b7269f4d295b6296e40/src/farm-storage.js#L10-L12) | 역사 · 현재 main에 없음 |
| ai-development · 자동 저장 나쁜 예 | AI-011 | 버드모리 farm-state restore | 근거 | [budmori-io/src/farm-state.js](https://github.com/byh-playground/budmori-io/blob/990349c08a260bc4cf147b7269f4d295b6296e40/src/farm-state.js#L11-L37) | 역사 · 현재 main에 없음 |
| ai-development · 전체 월드 반복 나쁜 예 | AI-012 | 버드모리 FarmSession.advance | 근거 | [budmori-io/src/farm-session.js](https://github.com/byh-playground/budmori-io/blob/c95d6f6eef301983a48f730ebadca4403cab29cf/src/farm-session.js) | 역사 · 현재 main에 없음(후계 src/app/farm-session.js와 동일성 미확인) |
| ai-development · 전체 월드 반복 나쁜 예 | AI-012 | 버드모리 Garden.step | 근거 | [budmori-io/src/farm-model.js](https://github.com/byh-playground/budmori-io/blob/c95d6f6eef301983a48f730ebadca4403cab29cf/src/farm-model.js) | 역사 · 현재 main에 없음 |
| development · 주기 수치 사례 | DEV-035 | 소울모리 v0.17.0 네트워크 설정 | 근거 | [bloom-soulmori/src/raid/network-settings.js](https://github.com/byh-playground/bloom-soulmori/blob/3c1b138431af3a08c374d5985fb4f023567400d5/src/raid/network-settings.js) | 역사 · 당시 수치 증거 |
| development · 주기 수치 사례 | DEV-035 | 소울모리 중계 시계 | 근거 | [bloom-soulmori/server/relay-clock.js](https://github.com/byh-playground/bloom-soulmori/blob/3c1b138431af3a08c374d5985fb4f023567400d5/server/relay-clock.js) | 역사 · 현재 main에 없음 |
| development · 멀티 원정 틱 | DEV-038 | 핀모리 확정 명령 스트림·적응형 배치 | 대표 | [pinmori/docs/multiplayer-deployment.md](https://github.com/byh-playground/pinmori/blob/main/docs/multiplayer-deployment.md) | 2026-12-19 · main 존재, 줄 앵커 제거 |
| development · 과거 측정 기록 | DEV-037, PM-010 | 소울모리 v0.16.1·v0.15.3 배포 기록 | 근거 | [bloom-soulmori/docs/multiplayer-deployment.md](https://github.com/byh-playground/bloom-soulmori/blob/ad2c040246c19431a101e91c2ac102a503c43222/docs/multiplayer-deployment.md#L675) | 역사 · 과거 방식 측정, 복원 금지 |
| development · 프레임 페이싱 비교 | DEV-037, PM-010 | 쌀콩팡 0.201.0 | 근거 | [rally-frontier/tree](https://github.com/byh-playground/rally-frontier/tree/80c1706597cb4fd78d40be53868c67a48be0de4f) | 역사 · 당시 실험 기준 |
| development · 프레임 페이싱 비교 | DEV-037, PM-010 | 쌀콩팡 0.201.0 시작 설정 | 근거 | [rally-frontier/src/main.js](https://github.com/byh-playground/rally-frontier/blob/80c1706597cb4fd78d40be53868c67a48be0de4f/src/main.js#L11226) | 역사 · 당시 실험 기준 |
| project-management · 온라인 릴레이 배포 | PM-010 | 소울모리 배포 사례 | 근거 | [bloom-soulmori/docs/multiplayer-deployment.md](https://github.com/byh-playground/bloom-soulmori/blob/51f90da11f625fc5e3a8a508d61cc2db08c83685/docs/multiplayer-deployment.md#v045-레이드-입장) | 역사 · 당시 배포 증거 |
| ai-development · 원격 WebGL 검수 폴백 | AI-013, AI-016 | 핀모리 검수 도구·측정 기록 PR #49 | 근거 | [pinmori/pull/49](https://github.com/byh-playground/pinmori/pull/49) | 역사 · 당시 검수 기록, 분리 보존 |
| development · 검은콩 탑승 상태 | DEV-002 | 쌀콩팡 검은콩 포구 점유 수정 PR #447 | 근거 | [rally-frontier/pull/447](https://github.com/byh-playground/rally-frontier/pull/447) | 역사 · 당시 수정 기록 |
| development · 중앙 확정형 롤백 | DEV-038 | GameKit star-rollback 구현 | 대표 | [bloom-gamekit/modules/multiplayer/star-rollback.js](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/multiplayer/star-rollback.js) | 2026-12-19 · main 존재 |
| development · 중앙 확정형 롤백 | DEV-038 | GameKit star-rollback 고정 시나리오 | 대표 | [bloom-gamekit/modules/multiplayer/tests/star-rollback.e2e.mjs](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/multiplayer/tests/star-rollback.e2e.mjs) | 2026-12-19 · main 존재 |
| development · P2P 롤백 | DEV-038 | GameKit confirmed-interval 고정 시나리오 | 대표 | [bloom-gamekit/modules/rollback/tests/confirmed-interval.e2e.mjs](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/rollback/tests/confirmed-interval.e2e.mjs) | 2026-12-19 · main 존재 |
| development · 프레임 페이싱 비교 | DEV-037, PM-010 | 소울모리 v0.15.3 11초 지연 | 근거 | [bloom-soulmori/docs/multiplayer-deployment.md](https://github.com/byh-playground/bloom-soulmori/blob/ad2c040246c19431a101e91c2ac102a503c43222/docs/multiplayer-deployment.md#L625) | 역사 · 당시 측정 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #548 안개 | 근거 | [rally-frontier/pull/548](https://github.com/byh-playground/rally-frontier/pull/548) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #549 카메라 | 근거 | [rally-frontier/pull/549](https://github.com/byh-playground/rally-frontier/pull/549) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #550 병력·효과 | 근거 | [rally-frontier/pull/550](https://github.com/byh-playground/rally-frontier/pull/550) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #551 진영 표시 | 근거 | [rally-frontier/pull/551](https://github.com/byh-playground/rally-frontier/pull/551) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #552 타깃 탐색 | 근거 | [rally-frontier/pull/552](https://github.com/byh-playground/rally-frontier/pull/552) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #553 표시 준비 | 근거 | [rally-frontier/pull/553](https://github.com/byh-playground/rally-frontier/pull/553) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | GameKit PR #341 공통 기능 | 근거 | [bloom-gamekit/pull/341](https://github.com/byh-playground/bloom-gamekit/pull/341) | 역사 · 당시 최적화 기록 |
| development · 쌀콩팡 1대1 최적화 | DEV-037, PM-010 | 쌀콩팡 PR #554 병력만 분산 | 근거 | [rally-frontier/pull/554](https://github.com/byh-playground/rally-frontier/pull/554) | 역사 · 당시 최적화 기록 |
| project-management · 프로젝트 관리 | PM-012 | BLOOM World 관리 범위와 등급 | 대표 | [bloom-world/management/projects.json](https://github.com/byh-playground/bloom-world/blob/main/management/projects.json) | 2026-12-26 · main 확인 |
| project-management · 게임 실행 | PM-016 | BLOOM Community 게임 연동 규격 | 대표 | [bloom-community/docs/integration.md](https://github.com/byh-playground/bloom-community/blob/main/docs/integration.md) | 2026-12-26 · main 확인 |
| project-management · 게임 실행 | PM-016 | BLOOM World 게임 매니페스트 규격 | 대표 | [bloom-world/playground/MANIFEST.md](https://github.com/byh-playground/bloom-world/blob/main/playground/MANIFEST.md) | 2026-12-26 · main 확인 |
| project-management · GameKit 소비 버전 고정 | PM-015 | GameKit 배포 계약 README | 대표 | [bloom-gamekit/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/README.md) | 2026-12-19 · main 존재 |
| project-management · GameKit 소비 버전 고정 | PM-015 | GameKit 고정 문자열 생성 도구 | 대표 | [bloom-gamekit/project/gamekit-pin.mjs](https://github.com/byh-playground/bloom-gamekit/blob/main/project/gamekit-pin.mjs) | 2026-12-19 · main 존재 |
| project-management · 온라인 릴레이 배포 | AI-021, PM-010 | GameKit 서버 모듈 호출 예제 | 대표 | [bloom-gamekit/modules/game-server](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/game-server) | 2026-12-19 · main 존재 |
| game-style-reference · 실패 사례 | AI-015 | 소울모리 v0.3.2 운영 소스 | 근거 | [bloom-soulmori/src/raid/mount-raid.js](https://github.com/byh-playground/bloom-soulmori/blob/73a2cf845028e8bcf79021459657908e8fab8280/src/raid/mount-raid.js#L3388-L3402) | 역사 · 실패 사례, 복사 대상 아님 |
| source-history · 정리 이전 원문 | PM-012 | BLOOM Reference 정리 이전 README | 근거 | [bloom-reference/README.md](https://github.com/byh-playground/bloom-reference/blob/1a38a230ac0d0acd9b0248f96b55f1784b049de4/README.md) | 역사 · 정리 이전 원문 보존 |
| development · 시뮬레이션 실행 장소 | DEV-039 | 장기모리 아키텍처 선언 | 대표 | [bloom-janggimori/docs/architecture.md](https://github.com/byh-playground/bloom-janggimori/blob/main/docs/architecture.md) | 2026-12-20 · main 존재, 소유권·어댑터·메인 책임 선언 |
| development · 시뮬레이션 실행 장소 | DEV-039 | 곡갱이.io 시뮬레이션 런타임 | 대표 | [bloom-pickaxe/src/online/simulation-runtime.js](https://github.com/byh-playground/bloom-pickaxe/blob/main/src/online/simulation-runtime.js) | 2026-12-20 · main 존재, 싱글/멀티 같은 규칙 원본 |
| development · 시뮬레이션 실행 장소 | DEV-039 | GameKit simulation-host | 대표 | [bloom-gamekit/modules/simulation-host/README.md](https://github.com/byh-playground/bloom-gamekit/blob/main/modules/simulation-host/README.md) | 2026-12-20 · main 존재, SAB → Transferable → inline 자동 선택 |
