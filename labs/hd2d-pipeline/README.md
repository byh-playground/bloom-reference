# 물레방앗간 · HD-2D 여섯 단계

[브라우저에서 실행](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/hd2d-pipeline.html) · [관찰·구현 프롬프트·건틀렛 결과](../../docs/game-style-reference/fableband-hd2d-pipeline.md)

단계 버튼 또는 키 1~6으로 선택. 태양 각도, 직전 단계 분할 비교, 자동 재생을 조작할 수 있다. [단일 HTML](../hd2d-pipeline.html?raw=true)을 내려받아 오프라인에서도 실행 가능하다. 브라우저 Canvas 2D 예제로, 3D/PBR 엔진 사용이나 실제 게임 성능을 검증한 결과가 아니다.

수정 후 저장소 루트에서 실행:

```sh
python3 labs/hd2d-pipeline/build.py
```

`scene.js`는 장면 배치와 조명, `template.html`은 UI다. 생성된 `labs/hd2d-pipeline.html`이 실행본이다. 아틀라스 PNG를 HTML에 내장하므로 오프라인 재빌드·실행에는 Aseprite나 외부 패키지가 필요 없다.

도트 원화는 [art-atlas.aseprite](art-atlas.aseprite)의 9개 레이어로 편집한다. 수정한 원화는 전체 캔버스 크기 512×528을 유지해 `art-atlas.png`로 내보내고 HTML을 다시 빌드한다. 초기 원화를 재현하려면 루트에서 아래 명령을 쓴다. 이 명령은 편집본과 PNG를 모두 덮어쓰므로 수동 편집 후에는 실행하지 않는다.

```sh
aseprite -b --script-param dir="$PWD/labs/hd2d-pipeline" --script labs/hd2d-pipeline/art.lua
python3 labs/hd2d-pipeline/build.py
```

Aseprite 실행 파일은 포함하지 않는다. 원화와 내보낸 픽셀 데이터만 보관한다. 사이트 합성기는 아틀라스에서 건물·수목·물레 프레임·주민·소품·바닥 타일을 가져오며, 그림자·반사·안개·발광은 런타임에서 처리한다.
