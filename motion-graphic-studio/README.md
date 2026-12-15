# 자명스쿨 모션그래픽 원데이 · 수강생용 1.9.0

## 수업 전 준비

**영상 실습 전 필수 프로그램은 네 가지입니다.**

1. [Codex](https://openai.com/codex/)
2. [Node.js LTS](https://nodejs.org/)와 함께 제공되는 npm (Windows에서는 x64)
3. [Python](https://www.python.org/downloads/) 3.10 이상 권장 (단독 준비 도구는 3.9 이상)
4. [Git](https://git-scm.com/downloads/)

통합판 ZIP을 풀 때는 Git이 필요하지 않지만, 이 스킬의 영상 환경 점검에는 Git이 필요합니다. 처음에는 인터넷에 연결하세요.

## 스킬 설치 및 업데이트

[GitHub main의 수강생용 폴더](https://github.com/woolbo100/jamyeong-codex-skills/tree/main/motion-graphic-studio)를 사용하세요. **[통합 설치판 v1.9.1](https://github.com/woolbo100/jamyeong-codex-skills/releases/tag/v1.9.1)에 이 스킬이 포함됩니다.** 통합판을 사용하면 아래 단독 설치는 건너뛰고 환경 준비 프롬프트로 진행하세요. 처음에는 새 ZIP의 01 통합설치, 기존 수강생은 03 스킬 업데이트를 사용합니다.

**처음 설치할 때**

> https://github.com/woolbo100/jamyeong-codex-skills 의 main에서 motion-graphic-studio 수강생용 v1.9.0만 설치해 줘. 기존 설치본이 있으면 덮어쓰지 말고 알려 줘. 설치 후 버전을 확인해 줘.

**기존 수강생용 스킬을 업데이트할 때**

> https://github.com/woolbo100/jamyeong-codex-skills 의 main에서 motion-graphic-studio만 v1.9.0으로 업데이트해 줘. 기존 공개 원본은 백업 후 같은 위치에 갱신하고, 개인 수정본이나 중복 설치가 있으면 보존하고 알려 줘. 다른 스킬은 그대로 둬.

직접 설치할 때는 새 스킬 폴더 전체를 `~/.agents/skills/`에 복사하세요. 기존 `~/.codex/skills/` 설치본이 있으면 그 자리에서 폴더 **내용만** 갱신합니다. 폴더가 두 겹으로 생기거나 두 위치에 중복 설치되지 않도록 합니다. SKILL.md와 scripts가 같은 폴더에 있는지 확인하고 Codex를 다시 열어 새 채팅에서 요청하세요.

## 환경 준비 프롬프트

> $motion-graphic-studio로 원데이 영상 환경을 점검해 줘. 내 문서에 ‘첫 모션 수업’ 폴더를 사용해 줘. 필요한 설치 목록을 먼저 알려주고 내가 승인하면 준비한 뒤 3초 테스트 영상과 한글 화면을 확인해 줘.

스킬을 복사하면 사용 지침이 등록됩니다. 실제 다운로드는 환경 준비를 요청하고 동의한 뒤 시작합니다. 기본 과정에는 유료 API, 별도 FFmpeg, Python 추가 패키지가 필요하지 않습니다. 새 프로젝트에 Remotion과 React, TypeScript, 렌더링용 브라우저를 준비합니다. npm과 브라우저의 일반 캐시가 사용될 수 있습니다. 관리자 권한이나 시스템 설정 변경은 자동으로 시도하지 않습니다.

## 정상 출력 확인

작업 폴더의 **studio-check.mp4**를 재생하세요. 3초 동안 움직이는 원과 함께 ‘한글 모션 테스트’에서 ‘영상 준비 완료’로 바뀌고 짧은 전자음이 들립니다. 검사 도구가 90프레임, 1280×720, 초당 30프레임, 영상과 음성 길이, 세 시점의 화면 변화와 효과음을 확인합니다. studio-preview-1.png와 studio-preview-3.png에서 한글이 네모로 깨지지 않는지도 눈으로 확인하세요.

다음에는 같은 프로젝트에서 영상 제작을 요청하세요. 작품은 src/index.tsx에서 작업하고 별도 MP4 이름을 사용합니다. src/studio-check.tsx, public/studio-tone.wav, studio-check.mp4, studio-preview-1~3.png는 검사 전용입니다. 다시 검사하면 테스트 MP4와 미리보기만 교체합니다. 패키지 설정이 다른 기존 프로젝트는 덮어쓰지 않습니다.

## v1.9.0 검증 범위

- **Windows x64에서 확인** — 시스템 FFmpeg와 FFprobe를 검색 경로에서 제외하고 한글과 공백이 있는 새 폴더에서 패키지와 브라우저를 설치했습니다. 내장 도구로 3초 MP4를 출력하고 한글 표시, 전환, 90프레임과 효과음 세 번을 확인했습니다. 반복 실행 후 패키지 잠금 파일, 브라우저 버전 파일, 학생용 소스와 효과음 파일이 바뀌지 않았습니다.
- **미검증** — 실제 macOS 기기, 초기화된 Windows PC, 선택형 NumPy·Pillow 및 독립형 FFmpeg·FFprobe의 신규 설치입니다. macOS는 경로만 모의 검사했습니다.

## 진행자용 실행 안내

아래 경로는 실제 위치로 바꿉니다. Windows는 python 또는 py -3, macOS는 python3를 사용합니다.

| 목적 | 실행 |
|---|---|
| 점검만 | `python -X utf8 -B "<스킬 경로>/scripts/setup.py" "<프로젝트 경로>"` |
| 설치 없이 테스트 | 점검 명령 끝에 `--prepare` 추가 |
| 설치 동의 후 환경 준비와 테스트 | 점검 명령 끝에 `--prepare --approve` 추가 |
| 수치 계산이나 이미지 처리가 필요한 경우 | 점검과 준비 모두에 필요한 옵션만 `--numpy`, `--pillow` 추가 |
| 외부 명령을 직접 호출해야 하는 경우 | 점검과 준비 모두에 `--standalone` 추가 |

기본 점검은 파일을 만들지 않습니다. 종료 코드 0은 요청 단계 통과, 2는 준비 대기, 1은 작업 오류입니다. 설치에 동의하지 않으면 승인 옵션을 사용하지 마세요. 먼저 요청한 범위가 달라지면 변경된 목록을 다시 안내하세요.

- 기본 패키지 버전은 [starter.json](scripts/starter.json)에 고정했습니다. 설치한 패키지를 다시 사용하고 버전이 다르면 자동 변경 없이 중단합니다.
- NumPy와 Pillow는 필요한 경우에만 프로젝트의 .studio-venv에 준비합니다. 도구가 알려주는 해당 가상환경의 Python으로 실행하세요. 기본 pip가 없더라도 기본 영상은 제작할 수 있습니다.
- 독립형 모드는 기존 FFmpeg와 FFprobe를 먼저 찾고 없는 항목만 .studio-media에 준비합니다. 출력된 실행 파일 경로를 사용합니다. 전역 PATH는 수정하지 않습니다. 기본 Remotion 자체의 설치 오류는 독립형 도구만 설치해도 해결되지 않을 수 있습니다.
- 정상적인 기존 프로젝트의 설정을 변경하지 않습니다. 기존 프로젝트에 다른 파일이나 다른 패키지 구성이 있으면 새 빈 폴더에서 검사하세요.

## 문제가 생길 때

| 증상 | 해결 방법 |
|---|---|
| python 또는 node를 찾지 못함 | 설치 후 Codex를 다시 열고 Windows는 py -3, macOS는 python3도 확인하세요. |
| npm 또는 브라우저 다운로드 실패 | 인터넷과 학교망의 registry.npmjs.org, storage.googleapis.com 접속 제한을 확인하세요. 인증서 검사를 끄지 마세요. |
| 설치가 중간에 멈춤 | 같은 폴더를 다시 점검하세요. 기존 버전 충돌이나 손상으로 중단되면 원본을 보존하고 새 폴더를 선택하세요. |
| 한글이 깨짐 | Windows 맑은 고딕 또는 macOS Apple SD Gothic Neo 등 한국어 글꼴을 확인하세요. |
| 실행 권한 오류 | 개인 문서 아래 쓰기 가능한 폴더를 사용하세요. 보안 설정 변경이나 관리자 실행은 임의로 하지 마세요. |
| 내장 영상 도구가 예기치 않게 종료됨 | 격리 실행 제한과 설치 누락을 구분하세요. 일반 환경 재검사는 허용된 경우에만 진행하세요. |

[변경 내역](CHANGELOG.md) · [Remotion 프로젝트 안내](https://www.remotion.dev/docs/) · [내장 FFmpeg](https://www.remotion.dev/docs/cli/ffmpeg) · [내장 FFprobe](https://www.remotion.dev/docs/cli/ffprobe)
