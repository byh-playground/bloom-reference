# 영상에서 자체 캐릭터의 동작을 학습하기

<!-- bloom-toc:begin -->
## 목차

- [새 게임에서 처음 학습하기](#새-게임에서-처음-학습하기)
- [한 번 정할 것과 매번 바뀌는 것](#한-번-정할-것과-매번-바뀌는-것)
- [기본 동작 4종과 연계 10개가 공존하는 이유](#기본-동작-4종과-연계-10개가-공존하는-이유)
- [어디서 동작이 달라졌나](#어디서-동작이-달라졌나)
- [여섯 구간을 한 모델에 넣은 실험](#여섯-구간을-한-모델에-넣은-실험)
- [합성 관절로 확인한 범위](#합성-관절로-확인한-범위)
<!-- bloom-toc:end -->

키가 다른 두 캐릭터가 같은 발차기를 한다고 하자. 두 캐릭터의 무릎 굽힘은 비슷해도 발끝이 닿는 위치는 다르다. 그래서 영상에서 읽은 동작을 한 번 보관하고, 각 캐릭터의 골격에 맞춘 학습 클립은 따로 만든다.

## 새 게임에서 처음 학습하기

“복싱 게임에 잽과 훅을 학습해 줘”라는 요청을 받으면 먼저 게임에 있는 골격과 입력, 사용 가능한 영상을 찾는다. 잽과 훅은 같은 위치에 닿더라도 손이 그리는 궤적이 다르다. **어떤 입력으로 두 동작을 구별할지, 어느 순간에 어느 손이 어디에 닿아야 할지**를 먼저 정한다. 게임이 아직 없다면 공통 예제로 후보를 만들고, 실제 캐릭터에서 확인할 조건을 남긴다.

[GameKit 모션 학습 모듈](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/motion-training)에서 설정 예시와 실행 환경을 확인한다. [Colab 공통 노트북](https://colab.research.google.com/github/byh-playground/bloom-gamekit/blob/main/modules/motion-training/colab.ipynb)을 열거나 아래 명령을 GameKit 저장소 루트에서 실행한다. 로컬에 실행기가 없다면 별도 빈 경로에 `git clone https://github.com/byh-playground/bloom-gamekit.git`으로 최신 기본 브랜치를 받는다. 실험에는 `git rev-parse HEAD`를 기록하고 게임에 고정된 버전은 유지한다.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node project/build.mjs
python -m pip install -r modules/motion-training/requirements.txt
python -B modules/motion-training/scripts/study.py --demo --out ../boxing-demo
```

합성 잽·훅·어퍼컷으로 학습부터 물리 재생까지 확인한다. 이 단계는 촬영 영상이나 자세 검출 모델 없이 실행할 수 있다. 실제 동작을 의뢰받았다면 데모 성공과 영상 학습 결과를 구분해 보고한다.

1. **영상과 구간**을 고른다. 준비·접촉·회수가 보이는 시범을 찾고, 사용 가능한 원본이 없으면 출처와 필요한 구간을 남긴다. [영상 파일 확인](yt-dlp.md) 후 같은 동작을 따로 촬영한 검증용 시범도 확보한다. 한 구간을 잘라 학습과 검증에 나눠 쓰면 연속 프레임이 서로 닮아 오차가 작게 보인다.
2. **캐릭터와 동작 설정**을 저장한다. GameKit 예시에서 `CapsuleRig` 치수를 게임 체형에 맞춘다. `actions`에 동작 ID, 영상·인물·구간, 좌우와 손 또는 발, 접촉 시각을 적는다. 같은 동작의 별도 시범에는 ID를 유지하고 `split`을 `train`과 `heldOut`으로 구분한다. 지원하지 않는 골격은 아래 관절 대응과 변환부터 확인한다.
3. **실제 영상**은 설정을 `../boxing.json`에 저장한 경우 다음처럼 실행한다. 출력은 매번 새 경로를 지정한다. [MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker?tab=Python) 모델을 미리 받았다면 `--task 파일경로`를 붙인다. 생략하면 실행기가 모델을 받아 검증한다.

```sh
python -B modules/motion-training/scripts/study.py --config ../boxing.json --out ../boxing-trial
```

**채택 전에는** `report.json`에서 기술 선택 결과와 재생 오차를 보고, 동작별 `<id>.mp4`에서 원본·학습·물리를 같은 시점에 멈춰 본다. 잽이 훅으로 나가거나, 손이 맞는 한 프레임에 크게 빗나가거나, 지지발이 밀리면 평균 오차가 작아도 해당 구간부터 고친다. 별도 시범이 없으면 재현 결과까지만 보고한다. 원본이 담긴 비교 영상은 공유 범위를 확인한다.

`model.json`은 후보로 보관한다. 게임 적용까지 요청받았다면 기존 입력과 물리·판정을 유지한 채 같은 거리·높이·빗나감 조건에서 적용 전후를 비교한다. 기존 기술까지 통과한 후보만 반영하고, 사용한 커밋·설정·결과 경로와 실패하거나 확인하지 못한 조건을 남긴다.

## 한 번 정할 것과 매번 바뀌는 것

게임이 처음에 제공하는 것은 골격·기준 자세, 관절 대응, 크기와 축, 목표와 평가 기준이다. 예를 들어 발차기는 타격 순간의 발 위치, 점프는 도약·착지와 이동 거리로 평가한다. 같은 캐릭터와 기술의 촬영 조건이 정해지면 다음부터 영상만 바꿔 후보를 만들 수 있다.

| 단계 | 공통으로 처리할 일 | 게임에서 결정할 일 |
| --- | --- | --- |
| 관측 | 영상 구간의 시간축을 맞추고 사람의 관측점과 신뢰도를 저장한다. | 대상 인물·구간을 자동으로 구별할 수 없으면 선택한다. |
| 자세 복원 | 자체 기준 골격에 관측점을 맞춰 루트 이동과 관절별 회전을 얻는다. [자세 데이터](smpl-x.md)는 나중에 다시 쓸 수 있게 골격 버전과 함께 저장한다. | 캐릭터 관절 대응과 접지·회전 제약을 제공한다. |
| 리타기팅 | 대상 골격에서 강체 중심과 회전을 계산해 클립을 만든다. | 발·손 등 목표 부위와 접촉 시점을 정한다. 다중 타격은 각 접촉을 따로 기록한다. |
| 학습과 재생 | 기존 GameKit의 `trainMotionController` → `tuneMotionDrive` → `createMotionActor`로 후보를 학습하고 물리 재생한다. | 별도 검증 동작에서 접촉 오차, 발 미끄러짐과 기존 기술 퇴행을 검사해 채택한다. |

다른 인체 모델을 시험할 때도 영상 관측과 게임 강체 사이에서 교체한다. [GNM Body 연결 실험](gnm-body.md)은 이 경계를 기준으로 했다.

## 기본 동작 4종과 연계 10개가 공존하는 이유

태권도는 [영상 관측과 자체 역기구학(IK)](video-motion.md)으로 만든 동작을 **제어 곡선**으로 전투에 쓴다. 화면에서 누른 곳을 발이 따라가야 한다. 원본 선수가 뛴 거리까지 복사하면 코앞의 상대를 지나칠 수 있다.

[태권도 #31](https://github.com/byh-playground/bloom-taekwondo/pull/31)에서 추가한 것은 학습 재생 9종에서 뽑은 곡선이다. 게임용 모델을 만들 때 [기존 전신 학습](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/train.mjs)과 [조준 학습](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/samples.mjs)은 [기본 클립](https://github.com/byh-playground/bloom-taekwondo/blob/main/src/clips.js) 네 개를 쓴다. 따라서 기존 컨트롤러를 다시 학습해도 영상에서 얻은 아홉 동작이 새로 만들어지지는 않는다.

| 바꾸려는 것 | 수정하는 곳 | 확인할 차이 |
| --- | --- | --- |
| 기본 발차기와 목표 대응 | 기준 자세, 목표별 학습 표본, 컨트롤러 | 몸통과 머리, 근거리와 원거리에서 실제 접촉점이 달라지는가 |
| 영상에서 읽은 양발·몸통의 움직임 | 기술별 학습 결과의 `frames.json` 중 `network` → [곡선 변환기](https://github.com/byh-playground/bloom-taekwondo/blob/main/tools/bake-kicks.mjs) → `kick-curves.js` | 같은 발의 준비와 회수, 지지발과 골반의 높이, 회전 방향이 남는가 |
| 같은 동작을 꺼내는 방법 | [게임의 연계 표](https://github.com/byh-playground/bloom-taekwondo/blob/main/src/dojang/combat.js) | 두 발 연계 3개와 세 발 연계 7개가 의도한 동작으로 이어지는가 |

연속 돌려차기(`pair`)는 돌려차기(`round`)의 곡선을 공유한다. 그래서 연계 열 개를 다시 만들 때 필요한 학습 재생은 아홉 개다. [당시 변환기](https://github.com/byh-playground/bloom-taekwondo/blob/431a0e7616ac2badf8dd538618e82e93fde65bf9/tools/bake-kicks.mjs)는 기술 ID별 하위 폴더에서 101×105 배열을 읽어 공격 발 최고점 앞뒤를 나누고, 회전과 발 경로 등을 25개 표본으로 줄였다. 기술 하나의 학습 결과만으로 이 묶음을 덮어쓰지 않는다.

[GameKit의 MotionTrack](https://github.com/byh-playground/bloom-gamekit/tree/main/modules/motion-matching)은 전신 자세에서 골반 기준 곡선을 뽑고 타격 위상에 맞춰 보간한다. 회전은 한 바퀴 경계에서 끊기지 않게 누적한다. [태권도 동작 제어](https://github.com/byh-playground/bloom-taekwondo/blob/main/src/dojang/advanced-motion.js)는 어느 기술에 도약이 필요한지 정하고, 준비와 회수에서는 곡선을 더 따르되 타격에 가까워지면 입력한 목표와 IK를 우선한다.

## 어디서 동작이 달라졌나

1. **원본과 관측**을 같은 시각에 멈춘다. 발이 교차할 때 색이 바뀌거나 골반 이동이 사라졌다면 인물 선택·가림·좌표계를 확인한다.
2. **학습 입력과 출력**을 비교한다. `source`는 게임 체형으로 옮긴 자세, `network`는 학습 출력, `physics`는 독립 물리 재생이다. 하나의 클립을 학습하고 같은 클립을 평가한 오차는 재현 정도만 보여 준다.
3. **경기 속 실제 동작**을 따로 본다. 나래차기는 두 발 교대와 착지, 돌개차기는 도약과 회전, 뒤후리기는 뒤꿈치가 그리는 호를 확인한다. 접지 중 한 번만 도약하고 이미 점프한 선수에게는 추가 상승이 없어야 한다. [거리·높이·빗나감 검사](https://github.com/byh-playground/bloom-taekwondo/blob/main/tests/kick-aim.mjs)와 [동작 루브릭](../quality/rubric/motion.md)을 함께 쓴다.

**같은 9개 기술을 다시 비교한 결과(2026-12-29)** · [GameKit 0.85.0](https://github.com/byh-playground/bloom-gamekit/pull/429)과 [태권도 공통 모듈 적용](https://github.com/byh-playground/bloom-taekwondo/pull/34)을 사용했다. 비교에는 비공개 실험에서 저장한 IK 클립 9개를 그대로 썼다. 새로 추적한 영상이나 별도 시험 영상의 정확도를 뜻하지 않는다.

| 비교 조건 | 기준 방식 | 진행률 고정 방식 |
| --- | ---: | ---: |
| 기술별 단독 학습 후 물리 재생, 15개 강체 중심의 평균 오차 | 1.99cm | 0.57cm |
| 위 단독 학습에서 마무리 발 중심의 평균 오차 | 3.39cm | 0.99cm |
| 9개 통합 학습에서 목표 좌표로 올바른 동작을 고른 수 | 4/9 | 9/9 |
| 통합 학습 후 마무리 발 중심 평균 오차, 오선택 포함 | 52.47cm | 2.06cm |

단독 비교는 이전 저장 결과와 새 [실험 실행기](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/narae/trial.mjs)를 대조한 값이다. 양쪽 모두 폭 128, 잠재 차원 후보 12·20·28, 시드 42이고, 기술별 101개 시점에서 비교했다. 통합 비교에서는 폭 450, 잠재 차원 32, 시드 42와 구동 후보를 고정하고 `phaseLocked`만 바꿨다. 120Hz에서 기술별로 마무리 발 오차를 구한 뒤 9개 평균을 냈다. 진단에서는 오선택한 경우에도 다음 기술을 계속 기록했다. 채택 후보는 [정식 검증](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/train.mjs)도 별도로 통과했다.

진행률을 고정한 통합 모델도 순간 오차는 최대 30.98cm였다. 입력 목표가 구별되는 시범에서는 이 방식을 우선 시험한다. 같은 위치를 다른 기술로 찰 수 있는 겨루기에서는 **연계로 기술을 고르고 입력 위치로 조준**한다. 이 실험으로 게임 모델을 자동 교체하지 않는다. [캐릭터 비교실 실행법](https://github.com/byh-playground/bloom-taekwondo/blob/main/docs/motion.md#review)

## 여섯 구간을 한 모델에 넣은 실험

[태권도 #33의 측정표와 재현 명령](https://github.com/byh-playground/bloom-taekwondo/blob/697510f4b94c0e031cab260127efa707354a925a/docs/motion.md)은 앞의 9종과 별개다. [공개 품새 영상](https://doi.org/10.17632/bjy7vr4xkt.1)의 여섯 구간을 자체 골격(A), GNM(B), GNM을 자체 골격에 옮겨 양다리 IK를 적용한 경우(S)로 나눴다. 각 경로에서 여섯 구간을 함께 학습하고 **발 목표 좌표만** 줘서 선택과 재생을 검사했다. 같은 좌표를 다른 궤적으로 차야 한다면 기술 ID만 달리 붙여서는 선택할 수 없다. 접근 방향처럼 실제로 관측 가능한 구분값을 더 찾아야 한다.

- **선택과 평균** · GameKit 0.83.0에서 0.84.0으로 바꾸면서 학습 폭·잠재 차원·진행률 학습·물리 구동 후보도 함께 바뀌었다. 올바른 선택과 정상 종료, 120Hz에서 동작별 마무리 발 평균 오차 9cm 미만을 모두 만족한 구간은 세 경로 각각 0/6에서 6/6으로 늘었다. 한 가지 변경만의 효과로 단정할 수 없다.
- **순간과 일반화** · 같은 구간을 다시 재생한 측정이다. B의 세 번째 구간은 평균 7.36cm여도 한순간에 105.64cm까지 벌어졌다. 여섯 번째 구간은 최고점 부근의 발 관측도 빠진다. 시작 자세·빠른 전환·가려진 발을 따로 보고, 학습에 넣지 않은 영상과 경기 중 타격으로 재검증한다.
- **제품에 남긴 것** · 여섯 구간은 검토용이다. 게임에서는 기존 네 기술에 진행률 모델을 쓰며, 이동과 조준을 보정할 표본은 연속 제어기로 수집한다. 진행률 모델로 수집까지 바꾸자 조준 55건 중 한 건이 빗나갔다. [학습 순서](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/all.mjs)를 고정한 뒤 조준 55건과 네 도장 겨루기를 통과했다.

## 합성 관절로 확인한 범위

태권도 #30의 `training/narae/test_capture.py`에서 생성한 24시점 합성 관측을 사용했다. 공식 모델 파일을 읽지 않고 테스트 골격을 직접 전달했다. CPU로 50회 피팅한 결과를 101개 자세로 변환하고, 임시 학습 사본에서 태권도에 고정된 v0.83.0의 [GameKit 전신 학습기](https://github.com/byh-playground/bloom-gamekit/tree/736672c6c6bdcee1947cee7df1e4c397be9aea8d/modules/motion-training)를 사용했다. 아래 오차는 120Hz 물리 재생 중 오른발 강체 중심과 같은 진행률의 학습 클립 위치 사이 거리의 평균이다.

| 학습 조건 | 후보 동작 평균 오차 |
| --- | ---: |
| 태권도 골격, 후보 단독 | 1.2cm |
| 태권도 골격, 기본 4종과 후보를 함께 학습 | 2.9cm |
| 골격 길이·반지름·기준 위치·앵커를 75%로 줄이고 기존 후보를 단독 학습 | 13.9cm |
| 같은 축소 골격에서 클립 위치와 목표도 75%로 맞춰 단독 학습 | 0.8cm |

같은 합성 골격과 루트 이동·회전벡터로 22개 관절을 다시 계산했을 때 최대 위치 차이는 약 0.00000017m였다. 같은 골격에서의 수치 복원 결과다. 영상에서 실제 선수의 자세를 얼마나 정확하게 알아냈는지는 이 값으로 판단할 수 없다.

이 후보는 양발 최고점이 같아 검토 경고가 있는 합성 표본이다. 연결 실험에만 사용했다. 비율이 다른 캐릭터, 가려진 신체, 실제 영상의 타격 정확도와 새 동작의 일반화는 검증하지 않았다. 특히 다리가 없는 캐릭터는 사람의 발차기 대응표를 그대로 쓸 수 없다.
