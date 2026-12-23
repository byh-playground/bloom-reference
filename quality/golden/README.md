# 골든셋

취향 판정을 통과·탈락 캡처 쌍으로 고정하는 곳이다. 원본 규칙은 QLT-009, 항목 목록은 [manifest.json](manifest.json)이다.

## 상한

- 항목 최대 50개
- 항목당 통과 1장, 탈락 1장까지
- 캡처 장변 1280px 이하, 파일당 300KB 이하, 전체 30MB 이하

상한에 닿으면 새 항목을 넣기 전에 오래되고 판별력이 낮은 항목을 뺀다. 캡처가 실제로 커져 상한으로 감당이 안 되면 그때 저장소 분리를 결정한다.

## 항목 형식

manifest 항목은 id, subject, verdict(pass·reject), reason, rule_ids, capture_status, captures를 가진다. 캡처 파일이 없으면 capture_status를 missing으로 두고 captures를 비운다. 캡처를 넣을 때는 재현 파라미터(커밋·시드·틱·뷰포트)를 항목에 함께 기록한다.

## 사용

새 결과물은 관련 골든 항목과 쌍대 비교한다. 사용자 쌍대 선택이 쌓이면 판정자 일치율을 재서 루브릭을 고친다(Phase 4).
