# 골든셋

취향 판정을 통과·탈락 캡처 쌍으로 고정하는 곳이다. 원본 규칙은 QLT-009, 항목 목록은 [manifest.json](manifest.json)이다.

## 상한

- 항목 최대 50개
- 항목당 통과 1장, 탈락 1장까지
- 캡처 장변 1280px 이하, 파일당 300KB 이하, 전체 30MB 이하

상한에 닿으면 새 항목을 넣기 전에 오래되고 판별력이 낮은 항목을 뺀다. 캡처가 실제로 커져 상한으로 감당이 안 되면 그때 저장소 분리를 결정한다.

## 항목 형식

manifest 항목은 id, subject, verdict(pass·reject), reason, rule_ids, capture_status, captures를 가진다. 캡처 role은 pass·reject·improved-below-bar 중 하나다. 캡처 파일이 없으면 capture_status를 missing으로 두고 captures를 비운다. 캡처를 넣을 때는 재현 파라미터(커밋·시드·틱·뷰포트)를 항목에 함께 기록한다.

## 사용

새 결과물은 관련 골든 항목과 쌍대 비교한다. 사용자 쌍대 선택이 쌓이면 판정자 일치율을 재서 루브릭을 고친다(Phase 4).

## 통과 기준

통과 골든은 사용자가 렌더 퀄리티 기준 이상으로 판정한 사례만 들어간다. 개선과 통과는 다르다. 개선 전후 쌍의 후(後) 캡처가 자동으로 통과가 되지 않으며, 개선됐으나 기준 미달이면 role을 improved-below-bar로 표시해 전후 비교 자료로만 쓴다. verdict가 pass인 항목은 pass_basis에 사용자 판정 근거(날짜·맥락)를 적어야 하고, quality-check가 이를 검사한다.
