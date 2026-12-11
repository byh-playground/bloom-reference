# 물레방앗간 · HD-2D 여섯 단계

[브라우저에서 실행](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/hd2d-pipeline.html) · [관찰·구현 프롬프트·건틀렛 결과](../../docs/game-style-reference/fableband-hd2d-pipeline.md)

단계 버튼 또는 키 1~6으로 선택. 태양 각도, 직전 단계 분할 비교, 자동 재생을 조작할 수 있다. [단일 HTML](../hd2d-pipeline.html?raw=true)을 내려받아 오프라인에서도 실행 가능하다. 브라우저 Canvas 2D 예제로, 3D/PBR 엔진 사용이나 실제 게임 성능을 검증한 결과가 아니다.

수정 후 저장소 루트에서 실행:

```sh
python3 labs/hd2d-pipeline/build.py
```

편집은 `scene.js`와 `template.html`에서 한다. 외부 패키지나 원본 영상·이미지가 필요 없다. 생성된 `labs/hd2d-pipeline.html`이 실행본이다.
