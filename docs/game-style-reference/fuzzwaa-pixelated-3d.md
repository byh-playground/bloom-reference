# @fuzzwaa · 양 퍼즐의 픽셀풍 3D

[두 목업 플레이](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/bloom-style-lab.html) · [소스·오프라인 실행](../../labs/bloom-style-lab/README.md)

[게임 스타일 참고 목록](README.md) · [원본: @fuzzwaa](https://www.threads.com/@fuzzwaa/post/DgwzX1MAbKJ) · 관찰 2026-12-11

**한 줄:** 거친 픽셀은 최종 해상도의 문제고, 공간감은 그 전에 계산한 **3D 조명과 투사 그림자**의 문제다. 둘을 분리하면 2D처럼 보이면서도 낮과 밤이 읽힌다.

![3D 월드 조명에서 시작해 저해상도 버퍼를 최근접으로 확대하고 HUD를 별도로 얹는 자체 도해](assets/pixelated-3d-pipeline.svg)

*BLOOM 자체 구현 도해. 원본 프레임이 아니다. 원본 Stage 6~7의 낮과 Stage 8의 푸른 밤을 비교하면 공간과 빛이 어떻게 읽히는지 볼 수 있다.*

## 화면과 공개 정보

- **관찰:** 세로 탑다운 구도. 크림색 양, 올리브색 바닥, 나무·울타리 그림자의 분명한 방향이 작은 화면에서 읽힌다. 밤에는 푸른 바닥과 짙은 실루엣 위로 작고 밝은 점이 드문드문 보인다. 일부 바닥과 그림자 경계에는 점무늬가 있다.
- **창작자 설명:** 이전 작품 《화이트아웃》의 방식을 사용했다. 실제 월드는 3D이며, 매우 낮은 해상도로 렌더한 뒤 픽셀 경계가 흐려지지 않게 확대했다. 한낮 그림자·달빛·반딧불을 그 방식의 장점으로 설명한다.
- **확인하지 않은 것:** 실제 렌더 해상도, 엔진, 정사영 여부, 필터 공식, 팔레트·디더 구현, 광원/그림자 맵 수치. 화면에서 계단이나 점무늬가 보인다는 이유만으로 특정 셰이더를 단정하지 않는다.

## 구현에 쓸 용어

| 용어 | BLOOM에서 재현할 때 |
| --- | --- |
| **Pixelated 3D · Low-Resolution Render Target** | 카메라로 3D 월드와 조명을 그려 작은 오프스크린 렌더 타깃에 담는다. 모델마다 픽셀 텍스처를 새로 칠하는 방식과 다르다. |
| **Nearest-Neighbor Upscale · Integer Scaling** | 합성 패스의 확대 샘플링을 최근접으로 맞춘다. 정수 배율을 담을 수 있으면 그 배율과 여백을 우선 시험해 픽셀 폭 불균일을 줄인다. |
| **Directional Light · Cast Shadow · Ambient Fill** | 태양/달의 큰 방향은 주광으로, 어둠에서도 울타리와 양을 읽을 수준은 환경광으로 따로 잡는다. 밝은 점 이펙트와 실제 주변 광원은 분리해 비용을 관리한다. |
| **Ordered Dithering · Pixel-Grid Stability** | 제한된 명도 사이를 점무늬로 이어 보이려면 화면 격자에 고정한 ordered dither가 후보. 이동 시 경계가 떨린다면 카메라의 픽셀 정렬을 검토하되 입력·물리 좌표는 양자화하지 않는다. |

**최소 프로토타입:** 양·나무·울타리만 있는 동일 보드를 낮/밤 두 상태로 만들고, `월드·조명 → 저해상도 타깃 → 최근접 확대 → HUD 합성` 순서로 비교한다. 첫 비교는 디더·블룸 없이 하고, 이후 하나씩 켠다. 모바일에서 ① 울타리 경계와 양 개체가 읽히는지 ② 나무 그림자가 광원 방향을 전달하는지 ③ 카메라 이동 시 픽셀 경계가 과하게 떨리지 않는지 ④ HUD가 저해상도화되지 않는지 본다.

구현 참고: [Three.js Texture 필터](https://threejs.org/manual/en/textures.html) · [Three.js 그림자](https://threejs.org/manual/en/shadows.html)

**BLOOM 목업 구현:** [2안 · 달빛 목장 복사용 프롬프트](implementation-prompts.md#2안--달빛-목장-움직여도-안정적인-픽셀-3d)
