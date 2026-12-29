# Google Colab 무료 GPU

개인 PC에서 모션 모델 학습이 너무 오래 걸린다면 브라우저에서 노트북을 열고 학습 코드를 Google의 원격 컴퓨터에서 실행할 수 있다. **Colab은 학습 코드를 실행할 환경을 빌려준다.** 학습한 모델을 내려받아 게임에서 실행할 때의 속도는 플레이어 기기에서 따로 측정한다.

무료 GPU 할당, 기종과 세션 길이는 고정되지 않는다.

## 태권도에서 어떤 노트북을 열까?

- **공식 SMPL-X 모델 사용 권한이 있는 태권도 추출 실험**에서는 [나래차기 추출실](https://colab.research.google.com/github/byh-playground/bloom-taekwondo/blob/main/training/narae/narae.ipynb)을 연다. [MediaPipe 관측과 SMPL-X 피팅](video-motion.md)을 거쳐 원본과 비교할 클립이 나온다.
- **태권도 기존 모델을 다시 학습할 때**는 [학습 노트북](https://colab.research.google.com/github/byh-playground/bloom-taekwondo/blob/main/training/colab.ipynb)을 연다. 기본 NumPy 경로는 CPU에서 돈다. CUDA를 고르면 CuPy가 발차기 목표 모델의 신경망 세 개를 학습한다. PCA와 물리 검증은 여전히 CPU에서 실행하므로 전체 소요 시간으로 비교한다.

[현재 학습 노트북](https://github.com/byh-playground/bloom-taekwondo/blob/fd95d9fa09ae3e8a6c9af7858435c5151ed85c1d/README.md)은 성공한 결과를 ZIP으로 저장한다. Drive 저장을 켜도 중간부터 재개할 수는 없다. 세션이 끊기면 처음부터 다시 실행한다.

## 새 학습 실험을 설계할 때

1. 런타임 유형에서 GPU를 선택하고 `!nvidia-smi`로 실제 할당을 확인한다. 미할당 시 작은 입력으로 CPU에서 데이터 흐름만 검증할 수 있다.
2. 학습 도중 모델·옵티마이저 상태, 진행 단계와 설정을 세션 밖의 저장소에 저장한다.
3. 새 런타임에서 체크포인트를 불러와 다음 단계부터 이어지는지 확인한다. 성능 비교에는 실제 GPU 기종과 배치 크기를 남긴다.

[Colab 공식 FAQ · 자원 제한과 런타임](https://research.google.com/colaboratory/faq.html)
