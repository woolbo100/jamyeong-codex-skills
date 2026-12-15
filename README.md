# 자명스쿨 Codex Skills v1.9.1

## 처음이라면 이 문장을 Codex 채팅에 붙여 넣으세요

> https://github.com/woolbo100/jamyeong-codex-skills 의 README를 읽고 자명스쿨 통합 설치판 v1.9.1의 스킬 10종을 설치해 줘. 기존 스킬과 개인 파일을 보호하고 필요한 라이브러리는 나에게 확인한 뒤 설치해 줘. 예제 출력 결과와 새 채팅에서 확인할 사항도 알려 줘.

## 이미 설치했다면 이 문장을 사용하세요

> https://github.com/woolbo100/jamyeong-codex-skills 의 README를 읽고 자명스쿨 통합 설치판 v1.9.1로 업데이트해 줘. 개인 수정본은 보호하고, 모션그래픽 스킬 v1.9.0과 나머지 9종의 상태를 확인해 줘.

직접 압축을 풀거나 명령어를 입력할 필요가 없습니다. Codex가 파일 저장과 인터넷 사용 권한을 요청할 수 있습니다. 작업 내용을 확인한 뒤 허용해 주세요.

**직접 설치가 필요할 때**　[Windows ZIP 받기](https://github.com/woolbo100/jamyeong-codex-skills/releases/download/v1.9.1/jamyeong-skills-v1.9.1-windows.zip)　·　[Mac 시험판 ZIP 받기](https://github.com/woolbo100/jamyeong-codex-skills/releases/download/v1.9.1/jamyeong-skills-v1.9.1-mac.zip)　·　[Mac 안내](MAC.md)

통합 ZIP 설치에는 GitHub 회원가입과 Git 설치가 필요 없습니다. 기존 수강생은 새 ZIP의 **03_스킬_업데이트**를 실행하세요. 처음 설치하는 Windows 수강생은 ZIP을 **모두 압축 풀기** 한 다음 **01_자명스쿨_통합설치.cmd**를 두 번 클릭하세요. Mac용은 실제 Mac에서 검증하기 전인 시험판입니다. 같은 이름의 .command 파일을 사용합니다. 부족한 라이브러리 목록이 표시되면 동의할 때만 Y와 Enter를 누르세요.

## 수업 전 준비

- [Codex](https://openai.com/codex/), [Node.js LTS](https://nodejs.org/), [Python 3.10 이상](https://www.python.org/downloads/) 중 없는 것만 준비합니다. Windows에서 Python 설치 시 PATH 추가 항목이 보이면 선택하세요. 설치 후 Codex를 다시 여세요.
- 상세페이지에는 기존 Chrome 또는 Windows의 Edge를 활용합니다. Mac은 Chrome을 응용 프로그램에 넣어 주세요. 호환되는 Playwright 브라우저도 가능합니다.
- 설치 프로그램은 필요한 Pillow, python-docx, Playwright와 그 필수 구성 요소만 확인합니다. 사용자 전용 폴더에 받으며 관리자 권한을 요구하지 않습니다.
- 그림책 삽화와 디자인은 현재 채팅의 기본 ImageGen을 우선 사용합니다. 별도 이미지 프로그램이나 API 키를 요구하지 않습니다. 그림책을 Canva에서 편집할 때만 Canva를 연결하세요.
- [모션그래픽 스튜디오 v1.9.0](motion-graphic-studio/README.md)이 포함되어 별도 스킬 설치가 필요 없습니다. 영상 실습에는 위 3종과 [Git](https://git-scm.com/downloads/)이 필요합니다. Windows에서는 x64 Node.js를 사용하세요.
- 영상 도구는 첫 실습에서 동의 후 프로젝트에 준비합니다. 기본 영상에는 Remotion 내장 FFmpeg를 사용합니다.

## 모션그래픽 첫 실습

설치 또는 업데이트 후 새 Codex 채팅에 아래 문장을 입력하세요.

> $motion-graphic-studio로 내 문서의 ‘첫 모션 수업’ 폴더에서 영상 환경을 점검해 줘. 필요한 설치 목록을 알려주고 내가 승인하면 준비한 뒤 한글과 효과음이 들어간 3초 MP4를 만들어 확인해 줘.

Windows x64의 새 프로젝트에서 3초 영상 출력과 반복 실행을 확인했습니다. 초기화된 Windows PC와 실제 Mac, 선택형 NumPy·Pillow·독립형 FFmpeg·FFprobe 설치는 미검증입니다.

## 설치가 끝나면

새 Codex 채팅에서 “자명스쿨 스킬 10종과 이미지 생성 도구가 보이는지 확인하고 그림책 첫 장면을 기획해 줘”라고 요청하세요. 목록이 갱신되지 않으면 앱을 다시 여세요. 설치 프로그램은 예제 전자책 DOCX와 상세페이지 HTML·PNG, 그림책 한 장면의 편집 준비 자료를 만듭니다. 예제 그림에는 검사용 PNG를 재사용합니다. 실제 삽화 생성과 Canva 저장은 별도 실습입니다.

| 파일 | 언제 쓰나요 |
|---|---|
| 01 통합설치 | 없는 스킬만 설치합니다. 기존 스킬은 유지합니다. |
| 02 설치상태 확인 | 설치본과 실습 파일 출력을 점검합니다. 임시 예제는 검사 후 정리됩니다. |
| 03 스킬 업데이트 | 최신 수업 ZIP에서 실행하세요. 이 패키지에 담긴 버전으로 업데이트합니다. |
| 04 최근설치 복구 | 최근 설치나 업데이트에서 바뀐 스킬을 되돌립니다. 수정된 파일이 있으면 중단합니다. |

신규 설치는 `~/.agents/skills`를 사용합니다. 기존 `~/.codex/skills`의 원본은 03 실행 시 제자리에서 업데이트합니다. 공개 원본에서 개인이 수정한 파일이나 중복 설치본은 보존합니다. 설치 후 개인 파일을 넣지 말고 작업 자료는 별도 폴더에 보관하세요. 백업 및 예제는 `~/.jamyeong-school/history`에 있습니다. 최근 변경에 포함된 전용 라이브러리도 변경 내용이 그대로라면 복원합니다. 나중에 별도로 추가한 라이브러리는 유지됩니다.

실패하면 설치 창의 마지막 안내를 Codex에 보여 주세요. 실행 중 인터넷이 끊겼다면 연결 후 재시도하세요. 중단된 작업이 있으면 04로 복구하세요. 시스템이 실행을 차단하면 보안 설정을 끄지 말고 위의 Codex 설치 방법을 사용하세요.

## 통합판에 포함된 스킬 10종

| 수업 | 스킬 이름 |
|---|---|
| 그림책 스튜디오 | jamyeong-picture-book-studio |
| 전자책 스튜디오 | ebook-studio |
| 프리미엄 상세페이지 | premium-sales-page |
| 1인 브랜드 디자인 | one-person-brand-visual-kit |
| 브랜드 SNS 콘텐츠 | brand-sns-content-studio |
| 로고 제작 | logo-automation-system |
| 애니메이션 카드뉴스 | anime-cardnews-studio |
| 홈페이지 기획 | homepage-brief-to-site |
| 네이버 블로그 | naver-blog-ai-poster |
| 모션그래픽 제작 및 환경 준비 | motion-graphic-studio |

홈페이지 구현에는 별도 design-taste-frontend 스킬, 네이버 자동 입력에는 로그인된 브라우저와 제어 도구가 필요합니다.

저장소에만 보관하는 4종은 funding-detail-page, jamyung-detail-page-persuasion, jmschool-free-tts, jmschool-whiteboard-video입니다. 통합 설치 및 배포 ZIP에서 제외합니다.

## Codex가 링크 설치를 진행하는 방법

사용자가 설치를 요청한 경우에만 진행하세요. 링크를 검토해 달라는 요청이면 설치하지 마세요.

1. 운영체제와 현재 사용자, Python 3.10 이상, Node.js LTS 및 npm, 브라우저를 확인하세요. Git과 GitHub 로그인을 요구하지 마세요. 기존 프로그램은 유지하고 부족한 프로그램만 안내하세요.
2. 이 README 상단의 현재 운영체제용 고정 버전 ZIP과 같은 릴리스의 [SHA256SUMS.txt](https://github.com/woolbo100/jamyeong-codex-skills/releases/download/v1.9.1/SHA256SUMS.txt)를 새 임시 폴더에 다운로드합니다. 해시 일치와 압축 경로 안전성을 확인한 후 새 폴더에 풀고 VERSION이 v1.9.1인지 확인합니다. 불일치나 다운로드 실패 시 실행하지 말고 원인을 알리세요.
3. 패키지 루트에서 Windows는 python을 우선하고 없으면 py -3, Mac은 python3으로 `-X utf8 -B installer/setup.py plan`을 실행하세요. 보호 항목이 있으면 종료값 2가 나올 수 있습니다. 목록과 경로를 알려 주고 개인 파일은 건너뜁니다.
4. 필요한 라이브러리가 있으면 항목과 전용 설치 위치를 설명하고 사용자 동의를 받은 뒤에만 `--approved-libs`를 붙이세요. 설치와 실습에는 같은 Python 버전을 사용합니다. 같은 Python으로 `-X utf8 -B installer/setup.py install`을 실행합니다. 사용자가 업데이트를 요청한 경우에만 install 대신 update를 사용하세요. 관리자 권한과 전역 설치를 피합니다.
5. 같은 방법으로 check를 실행하고 보호 항목, 실제 출력 결과와 한계를 보고하세요. 종료값 0은 검사 통과, 1은 오류, 2는 부분 완료 또는 확인 필요입니다. 파일 설치와 앱의 실제 인식을 구분하세요. 현재 도구 목록에서 ImageGen을 확인하고 새 채팅에서 10종을 재확인하도록 안내하세요. 복구는 사용자 요청 시 restore로 실행합니다.



## 사용 예시

```text
Use $ebook-studio to create a Korean lead-magnet ebook for beginner freelancers about pricing their services. Include a practical workbook style, 6 chapters, warm editorial visuals, and an editable Word file.
```

```text
$ebook-studio
관계에서 나를 잃지 않는 법을 주제로 7장짜리 한국어 전자책을 만들어줘. 표지는 제목을 상단에, 저자와 출판사를 하단에 넣어줘.
```

```text
Use $logo-automation-system to create logo concepts, variations, mockups, and brand guidelines for a premium Korean tea brand. Main color is deep green, target audience is women in their 30s and 40s, and the mood is calm, refined, and natural.
```

```text
$one-person-brand-visual-kit
자명스쿨처럼 40~60대 여성을 위한 1인 창업 강의 브랜드의 로고, 명함, SNS 배너, 포스터, 카드뉴스까지 고급스럽게 잡아줘. 브랜드마다 같은 템플릿처럼 보이지 않게 QA까지 해줘.
```

```text
$brand-sns-content-studio
브랜드명: 온마음 공방
분야: 중년 여성을 위한 그림책 수업
타깃: 새로운 취미와 자기표현을 원하는 40~60대 여성
주제: 그림을 못 그려도 그림책을 만들 수 있는 이유
목적: 무료 설명회 신청
채널: 네이버 블로그, 인스타그램, 스레드, 유튜브 쇼츠
```

```text
$homepage-brief-to-site
개인 브랜딩 홈페이지를 만들고 싶어. 먼저 필요한 정보를 워크시트로 받아서, 고급스러운 디자인 콘셉트로 홈페이지까지 제작해줘.
```

```text
$anime-cardnews-studio
내 인물 사진을 귀여운 성인 치비 캐릭터로 바꾸고, AI 시대에 필요한 덕목을 주제로 블랙과 형광색 포인트 컬러의 인스타그램 카드뉴스를 만들어줘.
```

```text
$motion-graphic-studio
15초짜리 AI 강의 홍보 모션그래픽 만들어줘. 세로형, 고급스럽고 신뢰감 있게. Remotion 코드까지 생성해줘.
```

```text
$naver-blog-ai-poster
캔바 AI 활용법을 주제로 40~60대 강사 대상 네이버 블로그 글을 작성해서 임시저장해줘.
```

## 변경 이력

### v1.9.1 통합 설치판

모션그래픽 스튜디오 v1.9.0을 포함합니다. 기존 통합판 v1.9.0의 나머지 9개 스킬은 그대로 유지합니다.

### v1.9.0 통합 설치판

운영체제별 패키지와 설치, 보호, 복구, 실습 출력 검사를 추가했습니다.

### v1.8.0 신규 스킬 2종

- 자명 AI 그림책 제작 스튜디오 v0.4.1 등록. 서체와 프리미엄 본문 디자인, Canva 편집 안내, 입력 예제와 검사 규칙을 함께 제공합니다.
- 프리미엄 지식창업 상세페이지 제작 스킬 v1.8.0 등록. 디자인 선택 모드, 프리셋, 판매 기획과 출력 도구를 함께 제공합니다.

### v1.7.1 Full-Bleed Premium Edition

`ebook-studio`의 표지, 부·장 간지, 판권 배경, 전면 삽화가 지정 판형의 네 가장자리까지 차도록 바뀌었습니다. 기본 판형은 A4 세로입니다. 전면 이미지는 비율을 유지해 크롭하고, 판권 문구는 배경과 같은 쪽에서 Word로 편집할 수 있습니다. 기존 `book.json`에서 `design.page`가 `A5`라면 A5로 출력됩니다. A4가 필요하면 `A4`로 바꾸세요.


## 라이선스

MIT License. [LICENSE](LICENSE)를 확인하세요.
