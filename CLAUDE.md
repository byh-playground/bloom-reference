# bloom-reference 작업 지침

@AGENTS.md

> **건틀렛 루프 고우선위:** 사용자가 실제 경쟁작에 대한 건틀렛/A·B 평가/승리할 때까지의 반복 개발을 명시한 경우, 개발 전에 [loops 팩](rules/packs/loops.md)의 AI-025와 [rules/gauntlet-loop.md](rules/gauntlet-loop.md) **전체**를 읽고 따른다. 구현자는 독립 심사를 스스로 대신하지 않으며, 다른 에이전트를 실제 호출할 수 없으면 BLOCKED로 기록한다. 사용자가 타겟 선정만 요청했다면 선정 단계에서 멈춘다.

> **스텝백 루프:** 명시적으로 호출하면 [loops 팩](rules/packs/loops.md)의 AI-027과 [rules/step-back-loop.md](rules/step-back-loop.md) 전체를 읽는다. 인텐트 인터뷰는 [work-design 팩](rules/packs/work-design.md)의 AI-028을 따른다.

- 위 진입 문서(`AGENTS.md`)의 코어가 모든 작업의 기본 규칙이고, 라우터 프리셋에 해당하는 [규칙 팩](rules/packs/)을 작업 전에 모두 읽는다. 분류할 수 없으면 [전체 목록](rules/all.md)을 읽는다. 규칙 위반·적용은 ID로 보고한다(예: `DEV-001 위반`). 상세는 규칙 줄 끝의 [상세] 링크 절만 읽는다.
- 규칙 문장은 상세 Markdown이 원본이며, `tools/agents-template.md.in`은 진입 구조를, `tools/rule-packs.md.in`은 코어/팩 배치와 프리셋을 관리합니다. `AGENTS.md`, `rules/packs/*.md`, `rules/all.md`, 등록된 위키 HTML은 생성물이므로 직접 고치지 않습니다. 원본을 고친 뒤 `python3 tools/build-rules.py`로 진입 문서·팩·전체 목록·Markdown 목차·위키 HTML을 갱신해 함께 커밋합니다. `rules-build`는 PR에서 `--check`로 누락과 차이를 검사하며 파일을 쓰지 않습니다.
- 그 밖의 문서와 실험의 원본은 각 HTML 파일입니다. 같은 내용을 Markdown으로 중복 관리하지 않습니다. 긴 Markdown 참고 문서를 추가해도 AI-024 목차 검사는 자동 적용됩니다.
- 자료를 추가하거나 고치면 README의 "바로 보기" 표(htmlpreview 링크와 HTML 원본 링크)를 갱신하고, 출처·등록 이력 변경은 [docs/source-history.md](docs/source-history.md)의 "수록 원본" 표에 기록합니다.
- 역할 경계: `rules/`는 개발 원칙·리뷰 기준과 프로젝트 관리 규칙, `algorithms/`는 적용 조건·비용·대안이 있는 알고리즘 레퍼런스, `labs/`는 독립 HTML 실험입니다. 세계관은 bloom-world, 런타임 코드와 API는 bloom-gamekit이 원본입니다.
- 새 주제는 기존 문서에 독립 section과 고유 앵커를 추가하고 목차를 연결합니다. 기존 앵커와 사례 버전은 보존합니다.
- 구현으로 확인한 사실, 사용자 기획 방향, 설계 해석·제안을 문서에서 구별해 씁니다. 특정 게임의 수치를 다른 게임의 기본값으로 복사하지 않습니다.
- 커밋·문서는 한국어를 기본으로 합니다. 작업 브랜치에서 main 대상 PR을 만들고, 일반 개발 PR의 머지와 별도 승인 조건은 [PM-006](rules/project-management.md#git) 및 [작업 권한·승인 경계](rules/ai-development.md#execution-authority)를 따릅니다. 실행하지 못한 검증은 PR 본문에 적습니다.
- 클라우드 세션은 저장소 지침을 자동으로 읽지 못할 수 있으니, 작업 시작 시 이 파일을 직접 확인합니다.
