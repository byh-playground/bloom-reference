# 게임 스타일 참고 레퍼런스

[두 목업 플레이](https://htmlpreview.github.io/?https://github.com/byh-playground/bloom-reference/blob/main/labs/bloom-style-lab.html) · [소스·오프라인 실행](../../labs/bloom-style-lab/README.md)

“이런 느낌”을 다시 구현할 수 있게 모으는 사례집. 실제 화면에서 본 것, 창작자가 공개한 내용, BLOOM에서 따라 해볼 구현을 분리한다. 이 문서는 공통 개발 규칙이나 특정 게임의 적용 확정 사항이 아니다.

| 사례 | 재현하고 싶은 한 가지 | 검색·구현 키워드 |
| --- | --- | --- |
| [Fableband · 낙화참과 엘리멘탈 소드](fableband-skill-vfx.md) | 조용한 훈련장에 밝은 실루엣과 방향성 있는 입자로 필살기를 읽힌다. | `HD-2D look` · `atmospheric perspective` · `contact shadow` · `anticipation / impact / follow-through` |
| [@fuzzwaa · 양 퍼즐](fuzzwaa-pixelated-3d.md) | 3D 공간과 조명은 유지하고 최종 월드 영상만 작은 픽셀 격자로 보여준다. | `pixelated 3D` · `low-resolution render target` · `nearest-neighbor upscale` · `ordered dithering` |
| [Fableband · HD-2D 배경의 여섯 단계](fableband-hd2d-pipeline.md) | 같은 마을에서 원화부터 최종 렌더까지 누적 비교 | `ground blending` · `cast shadow / AO` · `relief normal` · `water reflection / DOF` |

**바로 쓰기:** [구현 프롬프트 2종: 꽃검과 물결 / 달빛 목장](implementation-prompts.md)

## 사례 추가 형식

1. 안정적인 원본 게시물 주소, 창작자, 확인 날짜를 적는다. 영상은 장면 이름이나 대략적인 위치도 적는다.
2. **관찰**에는 화면에서 직접 보이는 실루엣·색·빛·움직임을 적고 **공개 정보**와 구분한다. 셰이더나 카메라 설정을 역추정한 경우 단정하지 않는다.
3. **구현 후보**에는 검색 가능한 한·영 용어, 렌더 또는 연출 순서, 한 장면에서 검수할 기준을 적는다.
4. 재사용 가능한 직접 제작 도해와 설명을 `assets/`에 함께 둔다. 원본 영상은 링크로 보관한다. 제3자 원본 프레임 재게시가 허용된 경우에만 출처·장면·허용 범위를 표시해 함께 보관한다.
5. 이 표에 사례 한 줄을 추가한다. 링크가 사라져도 날짜·창작자·관찰·도해는 삭제하지 않는다.

관련: [도트 개발규칙](../../rules/pixel-art.md) · [그래픽 제작](../../rules/graphics-production.html) · [타격감](../../rules/impact-feel.html) · [그림체 실험실](../../labs/topdown-style.html)
