# BLOOM 신규 게임 템플릿

<!-- bloom-toc:begin -->
## 목차

- [적용](#적용)
- [친구 초대는 멀티 게임의 기본 기능이다](#친구-초대는-멀티-게임의-기본-기능이다)
- [구조적으로 강제하는 것](#구조적으로-강제하는-것)
- [검사 실행](#검사-실행)
- [커뮤니티 등록 시](#커뮤니티-등록-시)
- [배포 누락 방지](#배포-누락-방지)
<!-- bloom-toc:end -->

규칙 원본: [PM-016 공통 빌드와 로딩](../../rules/project-management.md#browser-delivery), [PM-015 GameKit 버전 고정](../../rules/project-management.md#gamekit-pin). 조직에 템플릿 전용 저장소는 없으므로, 이 폴더가 신규 게임 저장소에 **복사해서 시작하는 배포 진입점 템플릿**이다. 규칙을 문서로만 두지 않고 첫 PR·게시 CI에서 기계로 강제한다.

## 적용

1. 이 폴더 전체를 새 게임 저장소 루트에 복사한다(`.github/workflows/`의 pages·release-tags·bloom-game-manifest, `tools/` 포함). 태그 발행은 공통 워크플로를 불변 커밋으로 참조하고, `bloom-game.json`은 [게임 매니페스트 스키마](https://byh-playground.github.io/bloom-world/playground/bloom-game.schema.json)로 검증된다.
2. placeholder identity를 전부 실제 정체성으로 바꾼다: `bloom-game.json`의 `id`·제목·설명·`showcase` 주소, `package.json`의 `name`(`bloom-<id>`), `community/hd.json`의 `id`·`name`, `index.html` 제목, `src/entry.js` 쇼케이스 제목·팁, `src/main.js` 표시 이름. 하나라도 placeholder가 남으면 검사가 실패한다. 쇼케이스 주소는 `https://byh-playground.github.io/bloom-<id>/#/showcase` 형식이어야 한다.
3. `src/main.js`의 TODO 자리에 본편을 구현한다. 장면은 교체하되 `src/visual-floor.js` 연동은 그대로 둔다. 시연 분기(`?showcaseDemo=1`, `#/showcase`)는 시연 전용으로 유지하고 저장·매칭·본편 진행을 시작하지 않으며, 첫 실제 화면이 재생될 때 `data-showcase-ready="1"`을 세운다.
4. 제품 버전을 올릴 때는 `package.json`, `src/version.js`, `index.html` 배지 세 곳을 함께 바꾼다. 하나라도 어긋나면 검사가 실패한다.
5. 정적 검사는 [코드 포맷팅·정적 검사 템플릿](../code-quality/README.md)을 함께 적용한다.
6. 실제 정보를 채운 유효한 `bloom-game.json`이 `main`에 올라오면 World의 신규 게임 발견 절차가 이를 미분류 등록 대상으로 삼는다. 등급은 관리자가 직접 지정한다. PR은 등록 전에도 빌드·검증한다. 배포 시에는 World의 최신 `main` 커밋 SHA를 확인하고 그 커밋의 `management/projects.json`에서 현재 조직과 저장소의 게임 등록을 확인한다. 등록 전이거나 조회에 실패하면 게시를 중단한다. World에 미분류 게임으로 등록한 뒤 GitHub Actions의 Verify and deploy Pages를 `main`에서 수동으로 재실행한다. 미분류 상태에서도 배포할 수 있다.

## 친구 초대는 멀티 게임의 기본 기능이다

템플릿의 기본 2인 플레이에는 **친구 초대**와 **공개 매칭**이 함께 나온다. 초대 기능을 따로 켜는 설정은 없다. 친구가 받은 링크를 열면 같은 방에 입장한다. 시작 화면을 열기만 해서는 대기열에 들어가지 않는다.

`src/online-play.js`는 `src/community/actions.js`의 파티 동작과 `community/hd.json`에서 그 동작으로 시작하는 방을 찾는다. 게임 ID와 방 정원으로 [GameKit 기본 대기실](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/transport)을 연다. 기본 예제는 상대가 화면을 누르면 내 화면의 상자도 반응한다. 본편을 만들 때는 `#play`의 탭 예제를 실제 경기 세션으로 교체한다. 초대와 공개 매칭 모두 같은 `onMatch`로 들어온다. 여러 종목이나 맵을 지원하면 대기실에 선택한 `mode`와 `map`을 전달하고, 초대 링크로 들어올 때도 해당 종목과 맵을 연다.

기본 대기실은 2인과 정원이 정해진 3~8인 방을 지원한다. 공개 매칭은 서버에 등록된 게임과 정원을 사용한다. 다른 네트워크 구조가 필요한 게임도 링크 초대와 자동 입장을 함께 제공하고 검사를 해당 구현에 맞춘다. 홀에서 이미 파티가 구성된 경우와 쇼케이스 시연에는 대기실을 다시 열지 않는다. 싱글 전용 게임은 파티 동작과 다인 방을 함께 제거한다.

새 게임의 첫 PR과 게시 전 검사에서 멀티 게임의 대기실 호출과 배포 파일을 확인한다. 출시 전에는 두 브라우저에서 링크 생성, 추가 조작 없는 입장, 실제 게임 입력 전달을 확인한다. 잘못된 링크를 열었을 때 공개 대기열에 들어가면 안 된다.

## 구조적으로 강제하는 것

- **공통 빌드·로더**: GameKit 버전의 단일 참조는 `gamekit.json` 하나다. `pages.yml`이 그 값을 읽어 해당 태그에서 `browser-build.mjs`·`browser-loader.js`를 받아 `_site`에 `stage` 후 `verify`한다. 워크플로·문서·테스트에 버전을 복제하거나 해시·브랜치로 고정하면 검사가 거부한다.
- **커뮤니티 SDK 포함**: `src/community/`에 SDK 복사본(`bridge.js`·`community.generated.js`·`browser-loader.js`·`sdk.lock.json`)이 들어 있고 `browser.json`은 `{"community": true}`다. 진입 선언은 `src/entry.js`의 `bootCommunityGame` 하나이며 쇼케이스 `src`·`ready`는 SDK 기본값이라 선언하지 않는다. `actions` 단일 소스는 `src/community/actions.js`이고 `community/hd.json`과의 정합을 검사가 강제한다. SDK 갱신은 커뮤니티 저장소의 install-sdk로 하며 lock 해시와 `gamekit.json` 태그 일치를 검사가 확인한다. 건물·실내 아트(`community/building.json`·`interior.json`과 텍스처)는 커뮤니티 등록 전에 홀 아트 도구로 생성한다.
- **원본 게시 폴백 금지**: 게시 대상은 검증된 `_site`뿐이고 `deploy` 잡은 `verify` 잡에 의존한다. `path: .`로 원본을 게시하면 검사가 실패한다. 빌드·검증이 실패하면 게시가 중단되며 원본으로 우회하지 않는다.
- **PR 검증**: `pull_request`에서도 같은 stage·verify를 돌려 게시 전에 산출물을 검증한다.
- **버전 상시 표시**: `index.html` 배지(`data-bloom-version`)가 항상 보이고 세 버전 원본이 일치해야 한다.
- **쇼케이스 필수**: `bloom-game.json`의 `showcase` 주소와 진입점의 쇼케이스 분기가 없으면 검사가 실패한다.
- **시각 저점 기본 연동**: 연동 원본은 `src/visual-floor.js`이며 복사해서 그대로 쓴다. 선형 타깃에 장면을 그리고 GameKit `resolveVisualFloorPreset`의 med 프리셋(HDR+블룸+filmic+비네팅, DPR 상한 2, HDR 미지원 기기는 low 폴백)으로 resolve하며, 같은 프리셋 예산으로 particles(착지 먼지·히트 스파크, 선형 타깃 안에서 그려 블룸을 받는다)와 blob shadow(접지 그림자)가 켜져 있고, camera-feel 쉐이크·줌 펀치는 표시 전용 합성이라 탭 판정 좌표를 흔들지 않는다. 액터별 `JuiceActor`(착지 스쿼시, 탭 히트 시 객체 단위 히트스톱+플래시)는 게임이 소유한다. 종이 질감(`paperTexture`)은 선택 옵션이라 기본 0이다. importmap의 `@gamekit/*` 모듈은 전부 `gamekit.json`과 같은 버전 태그여야 하며, 연동 코드를 지우거나 기본 티어를 바꾸면 검사가 실패한다. 장면 색은 선형 값으로 고른다(sRGB 감각으로 고르면 물이 빠진다). 쇼케이스 시연은 패널이 닫히면 `bindShowcasePause`로 루프를 멈추는 상태로 시작한다.
- **게시 산출물 검사**: stage 뒤 `check-template.mjs --staged _site`가 `gamekit-release.json`, `gamekit-app/` 청크, 로더 릴리스 표시를 확인한다.

## 검사 실행

```sh
node tools/check-template.mjs .          # 소스 구조 검사
node tools/check-template.test.mjs       # 부정 테스트: 위반을 주입해 검사 실패를 단언
node tools/check-template.mjs --staged _site   # 게시 폴더 검사 (stage 뒤)
```

템플릿 원본은 placeholder identity라 소스 검사가 실패하는 것이 정상이다. 부정 테스트는 정체성을 채운 복사본을 통과 기준으로 삼고, placeholder 잔존, 진입점 누락, GameKit 해시·브랜치·금지 버전·워크플로 하드코딩, SDK 변조·누락, hd.json actions 드리프트, 쇼케이스 ready 재선언, 버전 배지 누락·불일치, 원본 게시 폴백, community 게시 복사 누락, verify 단계 누락, 게시 폴더의 로더·릴리스 메타·hd.json 누락을 각각 주입해 검사가 실패하는지 확인한다. CI의 verify 잡이 이 테스트를 함께 돌리므로, 검사를 약화시키는 변경도 PR에서 드러난다.

## 커뮤니티 등록 시

SDK와 쇼케이스 선언은 이미 포함돼 있다. 등록에는 건물·실내 아트 생성과 광장 등록 데이터 추가가 남으며, 그 절차는 커뮤니티 저장소의 통합 문서를 따른다.

## 배포 누락 방지

PM-016 검사에는 숨김 파일과 디렉터리도 필요합니다. 템플릿의 `.github`와 `.gitattributes`를 포함해 복사합니다. 운영체제별 줄바꿈 변환으로 SDK 해시가 바뀌지 않게 SDK 파일은 LF로 체크아웃합니다.

PR과 main은 같은 폴더를 공통 빌드로 처리하고 검사한 뒤 게시합니다. 공통 빌드, 산출물 검증, 게시 폴더 검사 중 하나라도 빠지거나 순서가 바뀌면 검사가 실패합니다. `node tools/check-template.test.mjs`로 누락 사례를 확인합니다.

게임 저장소와 독립적으로 BLOOM Reference의 Browser delivery 작업이 6시간마다 공개 저장소 목록을 확인합니다. 새 게임을 만들면 [BLOOM World](https://byh-playground.github.io/bloom-world/)에 **미분류**로 등록합니다. 미등록 게임은 매번 등록 누락을 보고하고 배포 파일도 검사합니다. 설정 원본을 읽지 못하면 검사를 중단하며 임의의 대상 목록을 사용하지 않습니다. 비게임 저장소는 `tools/browser-delivery.mjs`의 제외 목록을 코드 리뷰로 변경합니다.

[PM-017](../../rules/project-management.md#lifecycle)에 따라 정기 검사의 실행 범위는 World의 고정된 `select` 함수와 최신 `main` 한 커밋에서 읽은 `management/projects.json` 및 `management/policies.json`이 결정합니다. UTC 일요일 0시를 시작으로 여섯 시간 단위 슬롯을 사용합니다. 공개 주력·유지보수 게임은 해당 슬롯에 배포 무결성을 검사하고, 공개 레거시는 해당 슬롯에 첫 HTML 응답만 확인합니다. 보류·미분류·비공개 게임 및 공통 기반에는 이 정기 검사를 실행하지 않습니다. 정상적으로 대상을 한 건도 선정하지 않은 경우도 성공입니다.

수동 전체 실행 및 Reference 빌드 규격 변경의 PR·게시 검사는 기존 조직 전체 무결성 검사를 유지합니다. 각 게임 PR과 게시 검증, 커뮤니티에 등록한 게임의 필수 검사도 운영 등급으로 생략하지 않습니다. 새 로더를 출시하면 실제 GameKit 태그의 로더 바이트를 검증한 뒤 허용 해시를 추가하고 검사를 사용하는 저장소의 액션 커밋을 갱신합니다. 개별 저장소에서 GitHub Pages에 직접 게시한 파일은 사후 검사 대상입니다. 템플릿의 실행 진입점도 github.io에서 공통 로더와 빌드 표식, 무결성이 있는 사전 로딩 링크가 없는 원본 실행을 거부합니다. 로컬 개발 서버에서는 원본을 실행할 수 있습니다.
