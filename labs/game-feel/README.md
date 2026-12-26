# 조작감 연구소와 GameKit

[실행 파일](../game-feel.html) 하나를 저장해 브라우저에서 연다. 워커가 내장된 ESM을 불러온다. 조작과 시연은 같은 모듈을 사용한다.

## 버전 갱신

1. [GameKit](https://github.com/byh-playground/bloom-gamekit)의 소스와 해당 제품 버전의 배포 태그를 각각 준비한다. 배포 디렉터리는 manifest.json과 모듈 파일이 들어 있는 루트다.
2. bloom-reference 루트에서 아래 명령으로 내장 모듈과 버전 기록을 갱신하고 검사한다. 첫 번째 경로는 소스, 두 번째는 배포 디렉터리다.

```sh
node labs/game-feel/sync-gamekit.mjs ../bloom-gamekit ../gamekit-release
node labs/game-feel/sync-gamekit.mjs --check
python tools/build-rules.py --check
```

3. [조작감 가이드](../../rules/game-feel.md)의 확인 장면을 이전 실행본과 비교한다. HTML과 gamekit.lock.json을 함께 커밋한다.

공식 gamekit-pin 도구가 모듈 URL과 버전을 만든다. 동기화 도구는 배포 manifest의 SHA-256을 대조한 뒤 HTML의 gamekit 주석 사이만 교체한다. 워커의 모듈 순서는 simulation 매개변수 순서와 일치해야 한다. 모듈 로직을 바꾸려면 GameKit에서 수정하고 새 버전으로 갱신한다.
