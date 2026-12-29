# Google GNM · 게임 제작에 어디까지 쓸 수 있나

태권도 선수의 다리를 길게 바꾸되 얼굴은 그대로 두고 싶다. 반대로 경기 중에는 뼈 길이를 고정하고 얼굴 표정만 바꾸고 싶다. **GNM(Generative aNthropometric Model)은 사람의 형상과 표정, 자세를 각각 조절하는 모델과 추정 도구를 묶은 Google 프로젝트다.** 필요한 작업에 따라 쓰는 부분이 다르다.

## 영상 한 편을 넣으면 무엇이 나오나

| 구성 | 입력과 결과 | BLOOM에서 쓸 만한 곳 |
| --- | --- | --- |
| GNM Shape · Head | 얼굴 형상·표정·자세 값으로 머리 메시를 생성한다. | 표정 기준 시안, 눈꺼풀·입술·턱 움직임 확인 |
| GNM Prediction · Head | 사진이나 단안 영상에서 얼굴의 점을 찾고 머리 모델의 파라미터를 추정·보정한다. | 영상에서 눈 깜빡임과 입 벌림의 시점을 얻어 자체 표정 키로 변환 |
| GNM Shape · [Body v4.0](gnm-body.md) | 체형·표정·관절 회전과 루트 이동을 주면 전신 메시를 만든다. | 체형별 도달 거리, 자세 비교, 학습용 골격 후보 |

2026-12-29 확인 기준으로 공식 Prediction은 사진과 영상에서 머리와 얼굴을 추정한다. **나래차기 영상에서 선수의 전신 회전을 얻는 단계는 별도로 필요하다.** 기존 MediaPipe 관측을 유지하고, 필요한 경우 관측점을 설명하는 Body 자세를 최적화하는 방식이 가능하다. 이 연결은 아직 BLOOM에 없다.

눈 두 개와 입 하나인 마스코트라면 얼굴 메시 전체를 옮길 필요가 없다. 배우가 눈을 감은 구간과 입을 벌린 정도만 골라 캐릭터의 눈 높이와 입 모양에 연결하는 실험부터 한다. 원본 얼굴을 닮게 만드는 작업은 별개다. Head와 Body는 표정 383개 계수의 순서와 의미를 공유하지만, 개인별 얼굴 형태를 나타내는 계수는 서로 그대로 쓸 수 없다.

## 상업 게임에서의 라이선스 판단

[Google의 프로젝트 설명](https://google.github.io/GNM/)과 [v4 모델 카드](https://huggingface.co/google/gnm-v4)는 GNM 코드와 해당 모델 가중치에 Apache-2.0을 명시한다. 상업적 사용과 수정이 가능하다. [SMPL-X 기본 약관](https://smpl-x.is.tue.mpg.de/modellicense.html)에서 제한하는 상업 목적 사용·학습과 비교할 때 선택할 이유가 있다. 자체 골격으로 충분하다면 두 모델 모두 생략할 수 있다.

- **개발 중**에는 코드 리비전, 실제 모델 파일의 버전·해시, 적용 라이선스와 출처를 함께 남긴다. 최초 로딩 시 모델이 자동 다운로드될 수 있다. 포맷 조사만 할 때는 로더를 실행할 필요가 없다.
- **원본이나 파생물을 배포할 때**는 [Apache-2.0 제4조](https://www.apache.org/licenses/LICENSE-2.0)에 따라 라이선스 사본을 제공하고 수정 파일에 변경 사실을 표시한다. 배포하는 파생 소스에 관련 고지를 유지하고, 원본에 NOTICE가 있다면 해당되는 고지도 전달한다. 원본 메시를 줄이거나 변형해 배포할 때는 포함한 자산을 살핀다.
- **다른 자료의 권리**는 따로 확인한다. 영상의 사용·학습 허락, 출연자의 동의, 추적기와 별도 체크포인트, 학습 데이터, 텍스처, 배포할 라이브러리에 GNM의 라이선스가 자동으로 적용되지 않는다. 기존 SMPL-X 산출물을 변환하는 경우에도 원래 제작 경로를 확인한다.

## 설치 비용과 의존성

[공식 패키지 설정](https://github.com/google/GNM/blob/main/pyproject.toml)에서 Python 3.12 이상을 요구한다. Shape는 NumPy·JAX·PyTorch·TensorFlow 구현을 제공한다. 확인한 설정에는 기본 의존성에 TensorFlow와 opencv-python이 있고 PyTorch·JAX는 선택 항목이다. Head Prediction에는 별도 추론·피팅 의존성이 있다. 패키지 버전과 모델 파일의 v4.0은 따로 고정한다.

[태권도 추출실](https://github.com/byh-playground/bloom-taekwondo/blob/fd95d9fa09ae3e8a6c9af7858435c5151ed85c1d/training/narae/requirements.txt)은 opencv-contrib-python을 쓴다. 두 OpenCV 배포판은 [cv2 이름 공간을 공유](https://pypi.org/project/opencv-python/)하므로 한 환경에 겹쳐 설치하지 않는다. 첫 비교는 기존 영상 추출 환경을 그대로 두고 관측 결과를 파일로 전달해 별도 Python 환경에서 진행한다. 게임 브라우저에는 필요한 클립이나 학습된 컨트롤러만 보낸다.

[GNM 공식 저장소](https://github.com/google/GNM) · [Head Prediction](https://github.com/google/GNM/blob/main/gnm/prediction/README.md) · [Body 규격과 GameKit 호환 실험](gnm-body.md)
