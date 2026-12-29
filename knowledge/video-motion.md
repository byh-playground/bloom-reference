# 영상 속 발차기를 게임 동작으로 옮기기

<!-- bloom-toc:begin -->
## 목차

- [영상에서 자체 골격으로](#영상에서-자체-골격으로)
    - [한 구간을 다시 뽑을 때](#한-구간을-다시-뽑을-때)
- [골반을 기준으로 보면 점프 높이가 사라진다](#골반을-기준으로-보면-점프-높이가-사라진다)
- [같은 구간을 다른 골격에 맞춰 보기](#같은-구간을-다른-골격에-맞춰-보기)
- [원본과 재현](#원본과-재현)
<!-- bloom-toc:end -->

나래차기에서 두 발이 공중에서 바뀌었는지 확인하고 싶다면 먼저 영상의 한 구간을 고른다. 첫 발을 들기 전부터 두 번째 발로 차고 내려올 때까지 전신이 보여야 한다. **태권도 캐릭터로 동작을 시험할 때는 자체 골격과 역기구학(IK)으로 시작할 수 있다.** SMPL-X 체형에 맞춘 자세가 필요할 때만 별도 모델을 준비한다. [Colab 노트북 선택](colab.md)

## 영상에서 자체 골격으로

[태권도 실험 절차](https://github.com/byh-playground/bloom-taekwondo/tree/main/training/narae)에서는 사용 권한이 있는 원본 영상으로 시작한다. 공개된 설정에는 영상 구간과 대상 선수를 고르는 조건이 있다. 파일명만 바꿔 다른 영상을 쓰면 장소나 동작이 바뀌는 순간을 그대로 잘라낼 수 있다.

| 확인할 것 | 관측과 처리 | 어긋났을 때 |
| --- | --- | --- |
| 시간과 선수 | [GameKit MotionVideo](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/motion-training)가 같은 시간 간격으로 프레임을 뽑고 MediaPipe로 33개 점과 신뢰도를 읽는다. | 화면의 왼쪽·오른쪽·중앙은 **사람을 고르는 위치**다. 두 사람이 교차하면 추적 대상이 바뀔 수 있으므로 구간을 좁힌다. |
| 발의 교대 | 골반과 팔다리 등 22개 관절을 추정하고 `solveTwoBone`으로 팔꿈치와 무릎이 굽는 쪽과 두 뼈의 길이를 맞춘다. | 마무리 발은 **선수 자신의 좌우**다. 선수가 화면 오른쪽에 있어도 왼발로 찰 수 있다. 원본과 발끝의 색을 비교한다. |
| 게임용 자세 | `CapsuleRig.make_clip`으로 강체 15개의 중심과 회전을 만든다. 태권도에서는 마무리 발을 오른발 기준으로 맞추고 101개 자세로 다시 뽑는다. | 체형을 바꾸면 골반과 발끝 사이 거리도 달라진다. 골격과 함께 클립의 위치·타격 목표를 같은 단위로 바꾼다. |
| 한 동작의 재현 | `MotionComparison.trial`로 원본과 학습·물리 재생을 같은 순간에 본다. | 양발이 높이 올라간 구간은 체공의 근사치다. 실제 시합의 점프·착지·득점은 접지와 충돌을 따로 확인한다. |

영상 파일과 구간, 프레임률, 관측 대상, 마무리 발, 좌우 반사 여부를 함께 남긴다. 다른 인물이나 유사 기술의 자료를 썼다면 별도 사례로 분리한다. 같은 동작을 다시 학습할 때는 [GameKit 학습부터 게임 연계까지](motion-training.md)를 따른다.

### 한 구간을 다시 뽑을 때

예를 들어 [나래차기 설정](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/narae/recipes.json)의 원본 ID는 `Z9Dkk2m6ZfI`다. 이 설정은 51.6초부터 약 4.77초 동안 한 선수를 추적하고 선수의 오른발을 마무리 발로 쓴다. 다른 편집본이면 시간을 다시 정한다. 연습 상대가 함께 보인다면 검출할 화면 영역을 좁히고 비교 영상에는 원본을 남긴다.

태권도 저장소에서 필요한 패키지와 Pose Landmarker 파일을 준비한 뒤 [실행기](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/narae/run_ik.py)에 실제 파일 경로와 새 출력 폴더를 넘긴다.

```sh
python -B training/narae/run_ik.py --video /data/narae.webm --task /data/pose_landmarker_heavy.task --recipe narae --out /data/trials/narae
```

검출 신뢰도와 보간 구간은 `ik.npz`와 `results.json`에서 확인한다. 타격 목표를 직접 지정할 때 자체 IK 설정의 `impact_s`는 **선택한 구간 시작부터 지난 초**다. 아래 골격 피팅 노트북의 `impact_frame`과 단위가 다르다. 최고점을 기준으로 곡선을 구울 때는 목표 시각을 바꿔도 곡선의 기준점이 자동으로 바뀌지 않는다.

## 골반을 기준으로 보면 점프 높이가 사라진다

몸을 꼿꼿이 편 채 위로 뛰면 화면 속 골반은 올라간다. 그런데 골반에서 발목까지 거리는 거의 그대로다. MediaPipe의 3D 좌표는 양쪽 골반의 중점을 원점으로 잡기 때문에 이 값만 이어 붙이면 선수가 제자리에서 다리만 움직이는 것처럼 보일 수 있다.

그래서 나래차기 추출기는 화면에서 골반이 움직인 거리도 함께 쓴다. 카메라는 고정돼 있고 선수와 카메라 사이의 깊이가 거의 일정하다고 가정한다. 카메라가 따라 움직이거나 선수가 렌즈 쪽으로 크게 다가오면 추정한 이동량을 그대로 믿기 어렵다. 원본에 추정 골격을 다시 그려 비교하는 이유다.

## 같은 구간을 다른 골격에 맞춰 보기

[태권도 #30](https://github.com/byh-playground/bloom-taekwondo/pull/30)에서 시작한 피팅 실험에 [#33](https://github.com/byh-playground/bloom-taekwondo/pull/33)이 자체 골격과 GNM을 추가했다. [Colab 피팅 노트북](https://colab.research.google.com/github/byh-playground/bloom-taekwondo/blob/main/training/narae/narae.ipynb)은 **`custom`이 기본**이다. 커맨드라인에서 `capture.py`를 호출할 때는 `--backend custom`처럼 경로를 명시한다.

| 선택 | 인체 모델 파일 | 결과에서 구분할 점 |
| --- | --- | --- |
| `custom` | 필요 없음 | 자체 22관절 골격에 맞춘다. 앞의 단일 클립 IK 실험과 달리 이 단계는 피팅과 학습 후보 생성까지다. |
| `gnm` | [GNM Body](gnm-body.md)의 `gnm_body.npz` | `gnm.npz`와 `exchange.npz`에서 원본과 교환용 회전을 분리한다. 두 다리 IK를 선택해도 보정은 재생 클립에만 들어간다. |
| `smplx` | 허가받은 [중립 모델](smpl-x.md) `SMPLX_NEUTRAL.npz` | 모델의 기준 관절로 몸 자세를 맞춘다. 영상에서 고른 관측점 15개와 게임의 강체 15개는 역할이 다르다. |

1. 전신과 두 발이 보이는 한 사람의 영상을 넣고 구간과 **선수 기준 마무리 발**을 고른다. 여러 구간을 한 모델에 넣을 때는 구간별로 고유한 `action_id`를 준다. 팔꿈치·손목을 놓친 구간은 해당 관측의 가중치를 0으로 두므로 손 위치가 실측됐다고 해석하지 않는다.
2. `comparison.html`에서 원본과 골격을 한 프레임씩 넘겨 본다. 발이 교차할 때 좌우가 바뀌지 않는지, 도약과 착지가 같은 순간인지 확인한다. 여러 사람이 검출되거나 발이 오래 가려지면 구간부터 다시 고른다.
3. 기본값 `impact_frame=0`은 마무리 발이 가장 높은 순간을 쓴다. 발이 올라가는 도중 닿았다면 비교 화면의 접촉 프레임 번호를 넣고 다시 실행한다. 30fps에서 **16번은 구간 시작 후 0.5초**다. 화면 번호는 1부터 시작한다. 101개로 변환된 자세의 번호를 넣으면 시간이 달라진다.
4. `review.json`에서 발 높이와 재투영 오차, 경고를 확인한다. 원본 링크·구간·fps·마무리 발·접촉 프레임과 함께 기록하면 다시 비교할 수 있다. 비교 영상과 HTML에는 원본 화면도 포함된다.

**직접 확인한 사례.** 1초짜리 합성 동작에서 자동 선택은 0.65초였다. 타격 시점을 0.52초로 지정해도 101개 자세와 발의 최고점은 그대로였고 목표 좌표만 달라졌다. 타격 위치가 어긋났을 때는 먼저 접촉 시각을 확인한다. 발 궤적 자체가 틀렸다면 이 설정으로 고칠 수 없다.

이 경로의 `motion.npz`는 관측과 피팅 결과이고 `narae.clip.json`은 **학습 후보**다. 추출기는 게임에 동작을 등록하거나 기존 학습에 후보를 자동으로 넣지 않는다. 학습 데이터 연결, 모델 학습, 물리·조준 검증과 적용은 별도 단계다. 위 수치와 파일 형식은 BLOOM 나래차기 구현에 해당하며 다른 게임의 기본 규격으로 가정하지 않는다.

## 원본과 재현

- [Google Pose Landmarker 출력 좌표](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) · [SMPL-X 모델과 피팅](https://smpl-x.is.tue.mpg.de/)
- [태권도 PR #30](https://github.com/byh-playground/bloom-taekwondo/pull/30) · [추출·피팅·리타기팅 코드와 합성 테스트](https://github.com/byh-playground/bloom-taekwondo/tree/fd95d9fa09ae3e8a6c9af7858435c5151ed85c1d/training/narae)
- 태권도 저장소에서 `python -m unittest discover -s training/narae -p test_retarget.py`로 변환을 확인한다. 합성 데이터로 확인할 수 있는 범위는 좌표 변환과 타이밍이다. 실제 선수의 자세 추정 정확도는 원본 영상과 대조한다.
