# BLOOM 스타일 실험실: 꽃검과 물결 / 달빛 목장

[브라우저에서 두 목업 플레이](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/bloom-style-lab.html) · [구현 프롬프트](../../docs/game-style-reference/implementation-prompts.md)

- 꽃검과 물결: 낙화참(1), 청류일섬(2), 발동 고정과 국소광 전환. 큰 꽃잎 5장과 작은 꽃잎은 캐릭터 앞, 장판은 발밑이다. 시전자·표적·검·배경·소품·전투 이펙트는 Aseprite 도트 원화다.
- 달빛 목장: 화면 탭·방향키로 양을 풀밭까지 이동. 낮·밤, 그림자와 렌더 해상도 비교. 이동 화면 보간과 거리 기반 다리 보행 포함. 다른 게임에 적용할 때는 [실제 게임 이식 검수](../../docs/game-style-reference/implementation-prompts.md#실제-게임-이식-검수)를 따른다. 화면에서 작게 보이는 캐릭터는 [작은 캐릭터 가독성 검수](../../docs/game-style-reference/implementation-prompts.md#작은-캐릭터-가독성-검수)도 함께 본다.

실행본은 [단일 HTML](../bloom-style-lab.html?raw=true)이다. 내려받아 WebGL을 지원하는 최신 브라우저에서 열면 네트워크 없이 실행된다. 온라인에서는 기존 레퍼런스의 HTML Preview 링크를 쓴다. 별도 계정이나 서버, 빌드는 실행에 필요 없다.

[장면 원본 코드](lab.js)는 재사용을 위해 보관한다. 게임킷 v0.67.49의 입력·고정 틱 루프·Three 파츠 빌더와 Three.js r160을 사용했다. 실행본 안에는 이 의존성을 포함한 JS 묶음과 CSS가 들어 있다. [Three.js MIT 고지](THREE-LICENSE.txt). 두 장면의 캐릭터·소품은 BLOOM 자체 제작이며, 원본 게시물의 영상·이미지·모델과 비공개 검수 자료는 포함하지 않는다.

## 꽃검과 물결 원화와 실행본 다시 만들기

[전투 장면 편집 원본](art/battle-art.aseprite) · [전투 도트 시트](art/battle-art.png) · [꽃잎 편집 원본](art/petals.aseprite) · [도트 시트 미리보기](art/petals.png) · [Aseprite 제작 스크립트](art/petals.lua) · [공통 도트 개발규칙](../../rules/pixel-art.md)

전투 장면 원화에는 시전자와 표적의 부위 레이어, 검, 하늘과 산, 흙길, 소나무·울타리·등불·돌·풀, 장판 문양·검격·불꽃·물날과 물방울이 있다. 검객과 연습 표적은 각각 32×32px 원본이다. 참고·제작 기준은 [32×32 RPG 도트 사례](../../docs/game-style-reference/implementation-prompts.md#rpg-actor-study)에 있다. 정사각형 스프라이트에 투명 좌우 여백을 두고, 밑단은 마지막 행에 맞춘다. 검과 꽃잎은 별도 자산이며 기존 크기를 유지한다. 무대의 입체 배치, 가림, 반동, 국소광과 발밑 그림자는 런타임이 담당하며 달빛 목장의 렌더 경로는 바꾸지 않는다.

기본 HTML 재빌드는 Python 3, Node.js/npm, curl이 필요하다. 빌드 스크립트가 세 GameKit 모듈과 Three.js를 고정 버전에서 받아 각각 SHA-256을 검사하고 고정 버전 esbuild로 묶는다. 실행할 때는 다운로드나 Aseprite가 필요 없다.

```sh
python3 labs/bloom-style-lab/build.py
```

재현 가능한 원화 편집은 `art/battle-art.lua` 또는 `art/petals.lua`를 바꿔 내보낸 다음 HTML을 재빌드한다. 스크립트는 편집용 Aseprite 문서와 PNG·런타임 픽셀 데이터까지 다시 쓰므로 `.aseprite` 수동 수정본을 별도로 백업한다. 제작 도구 바이너리는 저장소나 게임에 포함하지 않는다.

```sh
aseprite -b --script-param dir="$PWD/labs/bloom-style-lab/art" --script labs/bloom-style-lab/art/battle-art.lua
aseprite -b --script-param dir="$PWD/labs/bloom-style-lab/art" --script labs/bloom-style-lab/art/petals.lua
python3 labs/bloom-style-lab/build.py
```
