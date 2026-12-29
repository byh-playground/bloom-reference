# Google Colab에서 모션 학습하기

개인 PC에서 모션 모델 학습이 너무 오래 걸린다면 브라우저에서 노트북을 열고 학습 코드를 Google의 원격 컴퓨터에서 실행할 수 있다. **Colab은 학습 코드를 실행할 환경을 빌려준다.** 학습한 모델을 내려받아 게임에서 실행할 때의 속도는 플레이어 기기에서 따로 측정한다.

[무료 GPU 할당, 기종과 세션 길이](https://research.google.com/colaboratory/faq.html)는 고정되지 않는다.

## 새 작품의 첫 동작

[GameKit 공통 노트북](https://colab.research.google.com/github/byh-playground/bloom-gamekit/blob/main/modules/motion-training/colab.ipynb)에서 시작한다. [동작 학습 절차](motion-training.md)에 따라 합성 예제로 연결을 확인한 뒤 직접 준비한 영상을 쓴다. 실행한 GameKit 커밋과 설정, 비교 결과를 세션이 끝나기 전에 내려받는다.

## 태권도에서 어떤 노트북을 열까?

| 하고 싶은 일 | [Colab](https://research.google.com/colaboratory/faq.html)에서 열 노트북 | 준비물과 결과 |
| --- | --- | --- |
| 영상 한 구간을 게임 체형으로 재현 | [MediaPipe와 자체 IK](https://colab.research.google.com/github/byh-playground/bloom-taekwondo/blob/main/training/narae/mediapipe_ik.ipynb) | 원본 영상과 [기술별 설정](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/narae/recipes.json). CPU에서 클립 한 개를 학습해 원본·학습·물리 동작을 비교한다. SMPL-X 파일은 쓰지 않는다. |
| 골격별 자세 추정 비교 | [자체 골격·GNM·SMPL-X 피팅](https://colab.research.google.com/github/byh-playground/bloom-taekwondo/blob/main/training/narae/narae.ipynb) | 기본 `custom`은 영상만 넣는다. `gnm`은 `gnm_body.npz`, `smplx`는 허가받은 `SMPLX_NEUTRAL.npz`를 추가한다. [피팅 결과와 학습 후보](video-motion.md)를 저장한다. |
| 게임의 기본 모델 다시 만들기 | [기존 컨트롤러 학습](https://colab.research.google.com/github/byh-playground/bloom-taekwondo/blob/main/training/colab.ipynb) | 기본 NumPy 학습은 CPU에서 돈다. 선택형 CUDA 경로는 목표 모델의 신경망 세 개에 CuPy를 쓴다. PCA와 물리 검증은 CPU에서 실행한다. |

골격을 비교할 때는 같은 구간·같은 검출기·같은 마무리 발을 유지한다. 여섯 구간을 함께 학습한 [태권도 #33의 재현 절차](https://github.com/byh-playground/bloom-taekwondo/blob/697510f4b94c0e031cab260127efa707354a925a/docs/motion.md)는 품새 영상과 MediaPipe Full을 썼다. 기술별 설정 아홉 개를 하나씩 실행하는 첫 행과는 실험 조건이 다르다.

**영상 한 편의 결과로 실전 모델을 교체하지 않는다.** [자체 골격 실험](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/narae/run_ik.py)에서는 `trial.html`에서 발 교대를 살피고 `frames.json`의 세 자세 열을 비교한다. [게임에 넣은 곡선](motion-training.md)까지 다시 만들려면 기술별 결과 묶음이 필요하다. 비교 영상과 HTML에 원본 구간이 들어가므로 제삼자에게 전달하기 전에 사용 범위를 확인한다.

[기존 학습 실행기](https://github.com/byh-playground/bloom-taekwondo/blob/main/training/colab_run.py)는 검증을 통과한 후보를 ZIP으로 저장한다. Drive 백업을 켜도 학습 도중에 세션이 사라지면 처음부터 다시 실행한다. 커밋, 장치, 소요 시간과 검증 결과는 같은 실행에서 읽는다. 로컬 CPU에서 확인한 결과는 Colab GPU 성능 비교에 쓸 수 없다.

## 새 학습 실험을 설계할 때

1. GPU를 쓰는 실험이라면 런타임 유형에서 GPU를 선택하고 `!nvidia-smi`로 실제 할당을 확인한다. 미할당 시 작은 입력으로 CPU에서 데이터 흐름만 검증할 수 있다.
2. 학습 도중 모델·옵티마이저 상태, 진행 단계와 설정을 세션 밖의 저장소에 저장한다.
3. 새 런타임에서 체크포인트를 불러와 다음 단계부터 이어지는지 확인한다. 성능 비교에는 실제 GPU 기종과 배치 크기를 남긴다.

[Colab 공식 FAQ · 자원 제한과 런타임](https://research.google.com/colaboratory/faq.html)
