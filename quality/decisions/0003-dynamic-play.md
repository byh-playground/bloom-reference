# ADR-0003 정지 화면과 실제 플레이를 독립 판정

채택: 2026-12-23, 사용자 승인. 돌의 심장 첫 빌드는 스크린샷과 기존 검사만으로 모드 전환과 타격 중의 물리 문제를 가려내지 못했다. 사용자가 거절한 것은 플레이 전반이며 각 개별 원인까지 사용자가 판정한 것은 아니다.

[QLT-013](../../rules/quality.md#visual)은 기존 QLT-002의 실행·시각 게이트를 강화한다. 참고: [Game Feel 연구](https://arxiv.org/abs/2011.09201)는 물리성과 증폭을 구분한다. [Box2D](https://box2d.org/documentation/md_simulation.html)는 접촉과 이벤트를, [Godot](https://docs.godotengine.org/en/4.5/tutorials/rendering/jitter_stutter.html)는 시뮬과 표시 시점의 차이를 구분한다. 특정 엔진이나 수치의 채택이 아니다.

Reference는 판정 의미와 시각 루브릭(v2→v3), 동작 루브릭(v1), 사용자 골든을 소유한다. GameKit은 공통 관측 판정기와 고장 주입 검사를 소유한다. 게임은 월드 단위·객체·입력 경로를 연결한다. QLT-010, 기존 등급과 PR 정책은 유지한다. 정지 캡처를 동작 통과 골든으로 승계하지 않는다.
