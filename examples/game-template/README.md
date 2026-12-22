# BLOOM 신규 게임 템플릿

규칙 원본: [PM-016 공통 빌드와 로딩](../../rules/project-management.md#browser-delivery), [PM-015 GameKit 버전 고정](../../rules/project-management.md#gamekit-pin). 조직에 템플릿 전용 저장소는 없으므로, 이 폴더가 신규 게임 저장소에 **복사해서 시작하는 배포 진입점 템플릿**이다. 규칙을 문서로만 두지 않고 첫 PR·게시 CI에서 기계로 강제한다.

## 적용

1. 이 폴더 전체를 새 게임 저장소 루트에 복사한다(`.github/workflows/`의 pages·release-tags·bloom-game-manifest, `tools/` 포함). 태그 발행은 공통 워크플로를 불변 커밋으로 참조하고, `bloom-game.json`은 전시 스키마로 검증된다.
2. `bloom-game.json`의 제목·설명·`showcase` 주소(실제 저장소 이름), `package.json`의 `name`을 게임에 맞게 바꾼다. 쇼케이스 주소는 `https://byh-playground.github.io/<저장소>/#/showcase` 형식이어야 한다.
3. `src/main.js`의 TODO 자리에 본편을 구현한다. 쇼케이스(`#/showcase`) 분기는 시연 전용으로 유지하고 저장·매칭·본편 진행을 시작하지 않는다.
4. 제품 버전을 올릴 때는 `package.json`, `src/version.js`, `index.html` 배지 세 곳을 함께 바꾼다. 하나라도 어긋나면 검사가 실패한다.
5. 정적 검사는 [코드 포맷팅·정적 검사 템플릿](../code-quality/README.md)을 함께 적용한다.

## 구조적으로 강제하는 것

- **공통 빌드·로더**: `pages.yml`이 GameKit `v0.69.13` 태그에서 `browser-build.mjs`·`browser-loader.js`를 받아 `_site`에 `stage` 후 `verify`한다. 해시·브랜치 고정과 배포 금지 버전 `v0.69.12`는 검사가 거부한다.
- **원본 게시 폴백 금지**: 게시 대상은 검증된 `_site`뿐이고 `deploy` 잡은 `verify` 잡에 의존한다. `path: .`로 원본을 게시하면 검사가 실패한다. 빌드·검증이 실패하면 게시가 중단되며 원본으로 우회하지 않는다.
- **PR 검증**: `pull_request`에서도 같은 stage·verify를 돌려 게시 전에 산출물을 검증한다.
- **버전 상시 표시**: `index.html` 배지(`data-bloom-version`)가 항상 보이고 세 버전 원본이 일치해야 한다.
- **쇼케이스 필수**: `bloom-game.json`의 `showcase` 주소와 진입점의 쇼케이스 분기가 없으면 검사가 실패한다.
- **게시 산출물 검사**: stage 뒤 `check-template.mjs --staged _site`가 `gamekit-release.json`, `gamekit-app/` 청크, 로더 릴리스 표시를 확인한다.

## 검사 실행

```sh
node tools/check-template.mjs .          # 소스 구조 검사
node tools/check-template.test.mjs       # 부정 테스트: 위반을 주입해 검사 실패를 단언
node tools/check-template.mjs --staged _site   # 게시 폴더 검사 (stage 뒤)
```

부정 테스트는 진입점 누락, GameKit 해시·브랜치·금지 버전 고정, 쇼케이스 누락, 버전 배지 누락·불일치, 원본 게시 폴백, verify 단계 누락, 게시 폴더의 로더·릴리스 메타 누락을 각각 주입해 검사가 실패하는지 확인한다. CI의 verify 잡이 이 테스트를 함께 돌리므로, 검사를 약화시키는 변경도 PR에서 드러난다.

## 커뮤니티 연동 시

커뮤니티 SDK를 붙이는 게임은 `browser.json`에 `{"community": true}`를 지정하고 GameKit boot 문서의 커뮤니티 진입점 선언(`data-community-entry`, 필요 시 `data-gamekit-source`)을 따른다. SDK 등록·쇼케이스 검사는 커뮤니티 쪽 검사가 맡으며, 이 템플릿의 쇼케이스 주소 검사는 그 전제 조건이다.
