# 게임 레포 스탬프 규약 (quality-stamp.json)

게임 레포가 어느 공통 자산 버전을 기준으로 삼는지 기록하는 파일이다. 템플릿은 포크이므로, 스탬프가 없으면 게임이 어느 템플릿·규칙 버전에서 왔는지 보이지 않고 드리프트를 잴 수 없다.

## 위치와 이름

게임 레포 루트의 `quality-stamp.json`이다. 근거:

- 루트에는 이미 기계 판독 JSON이 모여 있다(`gamekit.json`, `bloom-game.json`, `browser.json`). 스탬프도 사람이 읽는 문서가 아니라 도구가 읽는 파일이라 같은 자리가 맞다.
- `spec/`은 확장 사다리·비트 차트 같은 기획 문서 자리다. 스탬프를 거기 두면 기획 문서와 버전 기록이 섞인다.
- GameKit 버전은 스탬프에 복제하지 않는다. 단일 참조는 템플릿 계열의 `gamekit.json`, vendor+lock 계열의 `gamekit.lock.json`이며(PM-015), 드리프트 검사는 스탬프 옆에서 그 파일을 읽는다. 두 곳에 적으면 반드시 갈라진다.

예시는 [quality-stamp.json](quality-stamp.json)이며, 스키마 검사는 `tools/quality-stamp.mjs`가 원본이다.

## 필드

| 필드 | 뜻 |
| --- | --- |
| `schema_version` | 스탬프 스키마 버전. 현재 1 |
| `game` | 레포 이름 |
| `reference_commit` | 기준으로 삼은 bloom-reference 커밋. 규칙을 다시 확인하고 스탬프를 갱신할 때 올린다 |
| `template_reference_commit` | 게임 템플릿을 복사한 시점의 bloom-reference 커밋. 템플릿에서 시작하지 않았으면 `null` |
| `bands_schema_version` | 기준으로 삼은 `quality/bands.json` 스키마 버전 |
| `default_grade` | 이 게임 작업의 기본 적용 등급: `not-applicable`·`light`·`standard`·`release` (QLT-001). 작업마다 선언으로 덮을 수 있다 |
| `rule_refs` | 이 게임 스펙이 참조하는 규칙 ID 목록. 참조가 깨지면 드리프트 리포트가 잡는다 |
| `exceptions` | 공통 규칙 예외 목록. 항목마다 `rule_id`, `reason`, `approved_at`과, `expires_at`(만료일)이나 `review_condition`(재검토 조건) 중 하나가 필수다. 만료 없는 예외는 영구 opt-out이 되므로 허용하지 않는다 |
| `updated_at` | 스탬프를 마지막으로 갱신한 날짜 |

## 운영

- GameKit 핀을 올리거나 규칙 기준을 다시 확인할 때 스탬프를 같은 PR에서 갱신한다.
- 드리프트 확인은 별도 명령으로 실행한다. PR 머지 게이트가 아니다(QLT-002, PM-014).

```sh
node tools/drift-report.mjs --latest-gamekit 0.72.0 <게임 레포>/quality-stamp.json
```

최신 GameKit 태그 조회는 호출자 책임이다. 리포트는 입력 파일만으로 판정하므로 네트워크 없이 재현된다.
