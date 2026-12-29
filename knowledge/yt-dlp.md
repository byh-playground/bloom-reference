# yt-dlp로 유튜브 학습 영상 수집하기

“태권도 돌려차기 학습 영상 5개 모아 줘”처럼 유튜브 영상 수집을 요청받으면 **에이전트가 직접 MP4 파일을 저장하고 확인한 뒤 저장 폴더를 알려 준다.** 사용자가 도구 이름을 말하거나 수집기에 링크를 다시 붙여 넣을 필요가 없다. 링크 목록이나 요약만 요청한 경우에는 파일을 받지 않는다.

## 영상 고르기

- 링크가 있으면 해당 영상부터 처리한다. 일반 링크와 쇼츠 링크가 같은 영상 ID를 가리키면 한 번만 받는다. 재생목록이 붙은 링크도 기본은 한 편이다.
- 주제만 주어지면 직접 검색한다. 예를 들어 돌려차기 동작을 분석할 때는 준비 자세부터 착지까지 발이 화면에 보이는 영상을 고른다. 요청한 수량과 조건에 맞춰 고르고 선정 이유를 짧게 남긴다.
- 저장과 요청한 용도의 이용이 허용된 자료를 고른다. 접근 제한을 우회하지 않는다. 모델 학습용이라면 출처와 학습에 이용할 수 있는 근거도 함께 기록한다.

## Windows에서 직접 저장하기

이 PC에서는 바탕화면의 ‘유튜브 영상 수집’과 같은 yt-dlp, FFmpeg, Node.js를 PowerShell에서 실행한다. 아래 `$url`에 실제 주소를 넣는다. 다른 PC에서는 [yt-dlp 설치 안내](https://github.com/yt-dlp/yt-dlp/wiki/Installation)에 따라 설치 위치를 확인한다.

```powershell
$url = '유튜브 개별 영상 주소'
$app = Join-Path $env:LOCALAPPDATA 'YTCollector'
$out = Join-Path $HOME 'Videos\YouTube'
$yt = Join-Path $app 'env\Scripts\yt-dlp.exe'
& $yt --ignore-config --no-playlist --no-overwrites --match-filter '!is_live' `
  --js-runtimes "node:$env:ProgramFiles\nodejs\node.exe" --ffmpeg-location $app `
  --windows-filenames -P $out -o '%(title).100s [%(id)s].%(ext)s' `
  -f 'bv[ext=mp4]+ba[ext=m4a]/b[ext=mp4]' -S 'res:1080,vcodec:h264' `
  --merge-output-format mp4 --print 'after_move:filepath' -- $url
```

1080p를 우선하고 영상과 소리가 따로 제공되면 FFmpeg로 합친다. 기본 저장 위치는 `동영상\YouTube`다. 실행 전에 파일명 끝의 `[영상 ID].mp4`를 비교하면 제목이 바뀐 영상도 찾아낼 수 있다. 기존 파일도 아래 검사를 통과하면 재사용한다.

## 저장 결과 확인하기

위 명령이 출력한 최종 경로나 기존 파일 경로를 `$file`에 넣는다.

```powershell
$file = 'MP4 파일의 전체 경로'
& "$app\ffprobe.exe" -v error -show_entries 'format=duration,size:stream=codec_type,codec_name,width,height' -of json $file
```

길이와 크기가 0보다 크고 영상 트랙이 있는지 확인한다. 소리가 필요한 자료는 음성 트랙도 확인한다. 오류가 났거나 최종 파일이 없으면 실패로 기록하고 다음 영상을 처리한다.

결과에는 저장 폴더와 새로 받은 수, 재사용한 수, 실패한 수를 적는다. 파일명과 원본 링크를 짝지어 남기고 실패한 링크에는 사유를 붙인다. 수집한 영상은 프로젝트 저장소 밖에 둔다.

[yt-dlp 공식 문서의 형식 선택과 정렬 옵션](https://github.com/yt-dlp/yt-dlp#format-selection)

발차기 분석용이라면 저장한 뒤 [영상을 골격으로 옮기는 과정](video-motion.md)에서 양발 교차와 착지를 같은 시간축으로 확인한다.
