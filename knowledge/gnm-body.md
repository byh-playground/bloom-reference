# GNM Body · 모델을 바꿔도 같은 발차기를 쓰려면

**BLOOM에서는 자체 골격과 모션 데이터를 유지하고, GNM Body를 체형·피팅 실험에 선택적으로 쓰는 방안을 권한다.** 단순히 발차기 궤적을 얻으려면 [자체 골격에 관측점을 맞추는 경로](motion-training.md)가 짧다. 키와 팔다리 비율이 다른 수십 명의 선수가 같은 거리까지 발을 뻗을 수 있는지 비교하고 싶을 때 Body의 장점이 커진다.

## 무엇을 조절할 수 있나

[GNM Body v4.0 프리뷰](https://github.com/google/GNM/blob/main/gnm/shape/README_BODY.md)는 뼈 길이 관련 61개 값과 몸·얼굴 등 표면 형태 291개 값을 분리한다. 허벅지를 굵게 만들어도 무릎 중심은 그대로 둘 수 있다. 반대로 허벅지 뼈를 늘리면 무릎이 이동한다. 전자는 외형을 바꾸는 데, 후자는 공격 거리와 착지 오차를 시험하는 데 쓴다. 화면의 외형이 바뀌었다고 게임의 충돌 판정까지 자동 변경하지 않는다.

형상 352개와 표정 383개 외에 자세는 195개 값으로 표현한다. 뼈 축 기준 로컬 회전벡터 64개와 골반 이동 3개다. 피부를 변형할 때는 비틀림 보조 관절 24개가 추가된다. **입력으로 제어하는 64개, 피부 변형용 88개, 태권도 물리 강체 15개는 역할이 다르다.**

- [배포 모델 파일](https://huggingface.co/google/gnm-v4/tree/main/v4_0)은 약 78.7MB다. 원본 메시 한 개는 정점 37,105개와 삼각형 74,000개다. 다수 유닛을 그릴 때는 제작 단계에서 저해상도 메시나 스프라이트를 만들고 기기별로 측정한다. 파일 크기는 실행 메모리나 프레임 시간과 다르다.
- 현재 버전은 학습된 자세 보정이 없다. 높은 발차기나 무릎을 깊게 굽힌 자세에서 관절 주변이 납작해지거나 서로 파고드는지 확인한다. 머리카락·도복·피부색 텍스처는 따로 준비한다. 원본 UV는 7개 UDIM 타일을 고려해야 한다.

## SMPL 계열 도구에 그대로 넣을 수 있나

2026-12-29에 확인한 대표 구현이다. 시장 점유율을 조사한 결과는 아니다. 연구 도구는 인체 모델의 관절과 메시를 전제하는 경우가 많다. 게임 엔진으로 넘긴 뒤에는 캐릭터 골격에 맞춘 애니메이션이 더 중요하다.

| 도구와 목적 | 공식 입력·출력 또는 의존성 | GNM 사용 시 필요한 일 |
| --- | --- | --- |
| [WHAM](https://github.com/yohanshin/WHAM) · 영상 추정 | 데모는 SMPL 모델을 준비하고 SMPL 계열 파라미터를 추정한다. | GNM 가중치로 단순 교체할 수 없다. |
| [GVHMR](https://github.com/zju3dv/GVHMR/blob/main/docs/INSTALL.md) · 영상 추정 | SMPL-X 파라미터 예측·평가와 SMPL 렌더링·평가에 각각 모델 파일을 요구한다. | GNM으로 후처리해도 앞단의 모델 의존성과 이용 조건은 남는다. |
| [AMASS](https://github.com/nghorbani/amass) · 모션 데이터 | SMPL+H와 DMPL 기반이며 SMPL·SMPL-X 활용 예제가 있다. | 데이터 사용 권한과 관절 변환을 각각 확인한다. |
| [PHC](https://github.com/ZhengyiLuo/PHC) · 물리 모방 | SMPL 계열 골격과 시뮬레이션 좌표계를 사용한다. | 골격·축·접촉 기준 및 정책 관측값을 맞춰 다시 평가한다. |
| [Meta MHR](https://github.com/facebookresearch/MHR) · 다른 인체 모델 | SMPL·SMPL-X 변환 도구를 별도로 제공한다. | 이 변환기가 GNM까지 지원한다고 가정하지 않는다. |
| [Blender](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) → [Three.js](https://threejs.org/docs/pages/module-SkeletonUtils) | 골격 애니메이션을 glTF/GLB로 내보내고 클립을 대상 골격에 맞출 수 있다. | 제작 단계에서 관절 회전을 키프레임으로 굽는다. GNM 체형 제어 기능은 별도다. |
| [Unity Humanoid](https://docs.unity3d.com/6000.0/Documentation/Manual/Retargeting.html) | Humanoid Avatar를 설정한 캐릭터 간 동작을 재사용한다. | 올바른 본 대응과 기준 자세가 필요하다. |
| [GameKit](https://github.com/byh-playground/bloom-gamekit/blob/736672c6c6bdcee1947cee7df1e4c397be9aea8d/modules/motion-training/README.md) | 골격, 목표, 시간별 강체 중심과 회전 사원수를 학습한다. | 관절 중심에서 게임 강체 중심과 회전을 계산한다. 물리 학습에 GLB는 필요 없다. |

## 태권도에서 골격을 연결할 때

[기존 로더](https://github.com/byh-playground/bloom-taekwondo/blob/fd95d9fa09ae3e8a6c9af7858435c5151ed85c1d/training/narae/fit.py)는 정점 10,475개, 관절 회귀 행렬 55×10,475, 특정 부모 순서를 검사한다. 같은 NPZ 확장자라도 GNM 파일을 읽을 수 없다. [SMPL-X의 몸 회전값](smpl-x.md)을 GNM 배열 앞쪽에 복사하는 방법도 기준 축과 관절 순서가 맞지 않는다.

1. 영상의 시간·관측점·신뢰도는 한 번 저장한다. 자체 골격 피팅과 GNM 피팅에 같은 입력을 준다. GNM을 시험할 때는 체형을 한 구간에서 고정하고, 신뢰할 관측이 없는 손가락·눈은 기준 자세로 둔다.
2. 뼈 축과 루트 이동을 반영해 같은 좌표계의 관절 위치를 얻는다. GNM의 `leg → knee → foot → toe_base`는 각각 고관절·무릎·발목·발가락 뿌리에 대응시킬 후보다. 발가락 뿌리와 영상의 발끝은 같은 점이 아니다. 어깨·쇄골과 머리 중심·코도 위치 차이를 확인한다.
3. 기존 [리타기팅](https://github.com/byh-playground/bloom-taekwondo/blob/fd95d9fa09ae3e8a6c9af7858435c5151ed85c1d/training/narae/retarget.py)에는 골반부터 손목까지 필요한 22개 위치만 전달한다. 지지발·도약·타격 시각을 보존해 15개 강체로 바꾼다. 표면 비틀림 보조 관절까지 물리 몸체로 만들 필요는 없다.
4. 같은 영상으로 지지발 미끄러짐, 접촉 시점 오차, 가림 후 좌우 반전, 처리 시간과 메모리를 비교한다. 학습에 쓰지 않은 영상과 캐릭터에서도 개선이 확인될 때 기본 경로 변경을 검토한다.

## 실제 GNM과 합성 골격에서 확인한 범위

[태권도 #33](https://github.com/byh-playground/bloom-taekwondo/pull/33)은 실제 GNM v4.0의 골격 기저 61개로 관절을 맞췄다. 같은 여섯 품새 구간에서 GNM 자체 재생과 자체 골격으로 옮겨 두 다리 IK를 적용한 재생을 각각 측정했다. [결과와 오차 해석](motion-training.md)을 참조한다. 이 경로에서 교환하는 것은 회전과 시간 정보다. 체형과 표면 메시를 상호 변환한 결과로 해석하지 않는다.

아래는 그 전에 수행한 합성 데이터 시험이다.

- GameKit 736672c의 [골격 제한](https://github.com/byh-playground/bloom-gamekit/blob/736672c6c6bdcee1947cee7df1e4c397be9aea8d/modules/motion-matching/motion-format.js)을 확인했다. 한 줄로 이은 합성 캡슐에 같은 이동을 주고 학습했을 때 15·64·72개는 성공했고 73·88개는 크기 검사에서 거부됐다. GNM 관절 자체를 학습한 결과는 아니다.
- 태권도 #30의 합성 동작에서 22개 관절 위치를 GNM 명칭에 대응시킨 뒤 64개 슬롯을 섞었다. 직접 입력은 거부됐고, 이름으로 22개를 다시 골라 넣으면 원래 101×105 클립과 모든 값이 같았다. 태권도의 고정 SDK v0.83.0으로 이 클립 하나를 학습해 120틱 재생한 오른발 중심 평균 오차는 4.3cm였다. 같은 클립에 대한 재생 오차이며 GNM의 추정 정확도가 아니다.
- 이 합성 시험은 가중치 없이 이름·배열 순서와 학습기 연결만 확인했다. 체형 적합도와 처리 비용은 여기서 판단할 수 없다.

[GNM 구성·라이선스·설치 의존성](gnm.md) · [자체 골격과 학습 경계](motion-training.md)
