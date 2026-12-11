# BLOOM 스타일 실험실: 꽃검과 물결 / 달빛 목장

[브라우저에서 두 목업 플레이](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/bloom-style-lab.html) · [구현 프롬프트](../../docs/game-style-reference/implementation-prompts.md)

- 꽃검과 물결: 낙화참(1), 청류일섬(2), 발동 고정과 국소광 전환. 큰 꽃잎 5장과 작은 꽃잎은 캐릭터 앞, 장판은 발밑이다. 낙화 꽃잎은 Aseprite 도트 원화다.
- 달빛 목장: 화면 탭·방향키로 양을 풀밭까지 이동. 낮·밤, 그림자와 렌더 해상도 비교. 이동 화면 보간과 거리 기반 다리 보행 포함.

실행본은 [단일 HTML](../bloom-style-lab.html?raw=true)이다. 내려받아 WebGL을 지원하는 최신 브라우저에서 열면 네트워크 없이 실행된다. 온라인에서는 기존 레퍼런스의 HTML Preview 링크를 쓴다. 별도 계정이나 서버, 빌드는 실행에 필요 없다.

[장면 원본 코드](lab.js)는 재사용을 위해 보관한다. 게임킷 v0.67.49의 입력·고정 틱 루프·Three 파츠 빌더와 Three.js r160을 사용했다. 실행본 안에는 이 의존성을 포함한 JS 묶음과 CSS가 들어 있다. [Three.js MIT 고지](THREE-LICENSE.txt). 두 장면의 캐릭터·소품은 BLOOM 자체 제작이며, 원본 게시물의 영상·이미지·모델과 비공개 검수 자료는 포함하지 않는다.

## 낙화 도트와 실행본 다시 만들기

[편집 원본](art/petals.aseprite) · [도트 시트 미리보기](art/petals.png) · [Aseprite 제작 스크립트](art/petals.lua) · [공통 도트 개발규칙](../../rules/pixel-art.md)

낙화는 큰 꽃잎 3종과 작은 파편 3종을 다섯 방향 꽃잎과 흩날림에 재사용한다. 색은 소수의 큰 픽셀 덩어리로 나누고, 실루엣은 투명 픽셀로 자른다. 기존 위치·시간·깊이와 청류 물방울은 유지한다.

기본 HTML 재빌드는 Python 3, Node.js/npm, curl이 필요하다. 빌드 스크립트가 세 GameKit 모듈과 Three.js를 고정 버전에서 받아 각각 SHA-256을 검사하고 고정 버전 esbuild로 묶는다. 실행할 때는 다운로드나 Aseprite가 필요 없다.

```sh
python3 labs/bloom-style-lab/build.py
```

꽃잎 원화의 픽셀을 바꾸려면 `art/petals.lua`에서 픽셀 행과 팔레트를 편집하고 내보낸 뒤 HTML을 재빌드한다. 편집용 Aseprite 문서와 PNG·런타임 텍스처 데이터가 같은 그림에서 나온다. 제작 도구 바이너리는 저장소나 게임에 포함하지 않는다.

```sh
aseprite -b --script-param dir="$PWD/labs/bloom-style-lab/art" --script labs/bloom-style-lab/art/petals.lua
python3 labs/bloom-style-lab/build.py
```
