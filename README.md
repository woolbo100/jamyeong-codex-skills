# jamyeong-codex-skills

Version: v1.8.0

`jamyeong-codex-skills` is a collection of Codex skills for Korean content, design, and brand asset production.

- `jamyeong-picture-book-studio`: 자명 AI 그림책 제작 스튜디오. 이야기, 캐릭터, 장면별 원고와 삽화 프롬프트부터 판형, 펼침면, Canva 편집용 파일까지 구성합니다.
- `premium-sales-page`: 프리미엄 지식창업 상세페이지 스킬. 전자책, 강의, VOD, 디지털 상품의 판매 기획, 디자인, 고해상도 통합·분할 이미지와 편집 원본을 만듭니다.
- `ebook-studio`: plans and produces Korean ebooks from a topic, outline, or draft. It helps with editorial structure, manuscript writing, editable Word output, cover direction, copyright-page background imagery, and chapter opener image planning.
- `brand-sns-content-studio`: turns one topic into brand-aligned Korean content tailored for multiple SNS channels, including channel-specific copy, captions, carousel scripts, short-form video scripts, titles, CTAs, hashtags, and repurposing plans.
- `logo-automation-system`: creates logo concepts, logo variations, brand-fit mockup prompts/assets, and concise brand guidelines from a brand brief and optional reference images.
- `one-person-brand-visual-kit`: builds a premium Korean one-person brand system from a founder brief, including Brand DNA, differentiated visual directions, logo, business card, SNS assets, poster, carousel, and motion storyboard guidance.
- `homepage-brief-to-site`: guides users through a homepage worksheet, turns answers into a design brief, and builds a polished homepage using `design-taste-frontend`.
- `anime-cardnews-studio`: turns a person photo into a consistent cute adult chibi character and creates Korean Instagram carousel card news with headline/body copy, locked palette, and consistent card-by-card visuals.
- `motion-graphic-studio`: plans and builds premium motion-graphic videos and Remotion projects for course promos, brand intros, SNS shorts, card-news videos, product explainers, and elegant text-led brand films.
- `naver-blog-ai-poster`: plans and writes Naver Blog posts, then uses a logged-in browser to enter title/body/tags, insert provided images when possible, and save drafts or publish only when explicitly requested.

## 주요 기능

- 그림책의 캐릭터 일관성, 장면별 한영 프롬프트, 판형과 페이지 구성, 요청 시 삽화 생성과 Canva 편집
- 지식상품의 구매 흐름 설계, AUTO·PRESET·CUSTOM 디자인 선택, DARK SIGNATURE, 모바일 검수와 판매 플랫폼용 이미지 분할
- 주제 입력을 바탕으로 제목, 부제, 독자 정의, 한 문장 약속, 목차 설계
- 한국어 전자책 원고 작성과 장별 학습 목표 구성
- 사례, 자기점검, 실천 박스, 체크리스트가 포함된 본문 구조화
- 표지, 판권 배경, 장별 오프너 이미지를 위한 통일된 아트디렉션
- `book.json` 입력을 편집 가능한 `.docx` 파일로 변환하는 빌드 스크립트
- Word 스타일 기반 제목, 본문, 인용, 실천 박스, 자동 목차 안내 생성
- 브랜드 브리프를 바탕으로 9개의 로고 콘셉트 방향 제안
- 선택한 로고 콘셉트의 9개 세부 변형 제작 워크플로우
- 브랜드 성격에 맞는 목업 추천과 브랜드 가이드라인 작성
- 1인 브랜드의 업종, 타깃, 가격대, 고객 감정에 맞는 프리미엄 비주얼 시스템 설계
- Generic AI 템플릿 느낌을 줄이기 위한 100점 기준 QA 점수표와 88점 품질 게이트
- 로고, 명함, SNS 프로필/배너, 포스터, 카드뉴스, 모션 스토리보드를 하나의 Brand DNA로 연결
- 한 주제를 네이버 블로그, 인스타그램, 스레드, 유튜브 쇼츠 등 채널별 원고로 재기획
- 브랜드 말투, 타깃 감정, 콘텐츠 목적, CTA를 유지한 멀티채널 SNS 콘텐츠 제작
- 홈페이지 제작 전 필요한 브랜드, 타깃, 전환 목표, 콘텐츠, 자산, 디자인 방향 워크시트 수집
- 워크시트 답변을 디자인 브리프로 정리하고 `design-taste-frontend` 기반 고급 홈페이지 제작
- 인물 사진을 바탕으로 동일한 치비/SD 캐릭터가 등장하는 인스타그램 카드뉴스 기획 및 이미지 생성
- 카드별 제목, 작은 본문, 캐릭터 포즈, 시각 단서를 구성하고 일관된 색상/레이아웃 콘셉트 유지
- 강의 홍보, 브랜드 인트로, 제품 소개, 쇼츠/릴스용 모션그래픽 기획 및 Remotion 프로젝트 생성
- 장면 구성표, 카피, 디자인/모션 가이드, 렌더링 가능한 코드 구조까지 한 번에 정리
- 네이버 블로그용 제목, 본문, CTA, 해시태그를 기획하고 로그인된 브라우저에서 편집기에 입력
- 기본은 임시저장, 사용자가 명시적으로 요청한 경우에만 공개 발행 또는 예약발행 수행

## 저장소 구조

```text
jamyeong-picture-book-studio/
premium-sales-page/

brand-sns-content-studio/
|-- SKILL.md
|-- agents/
`-- references/

ebook-studio/
|-- SKILL.md
|-- agents/
|-- assets/
|-- references/
|-- scripts/
`-- templates/

logo-automation-system/
`-- SKILL.md

one-person-brand-visual-kit/
|-- SKILL.md
|-- agents/
`-- references/

homepage-brief-to-site/
|-- SKILL.md
|-- agents/
`-- references/

anime-cardnews-studio/
|-- SKILL.md
|-- agents/
`-- references/

motion-graphic-studio/
|-- SKILL.md
|-- agents/
`-- references/

naver-blog-ai-poster/
|-- SKILL.md
|-- agents/
`-- references/
```

## 설치 방법

Codex 스킬 폴더에 이 저장소의 원하는 스킬 폴더를 복사합니다.

```powershell
git clone https://github.com/woolbo100/jamyeong-codex-skills.git
cd .\jamyeong-codex-skills
Copy-Item -Recurse -Force .\ebook-studio "$env:USERPROFILE\.codex\skills\ebook-studio"
Copy-Item -Recurse -Force .\brand-sns-content-studio "$env:USERPROFILE\.codex\skills\brand-sns-content-studio"
Copy-Item -Recurse -Force .\logo-automation-system "$env:USERPROFILE\.codex\skills\logo-automation-system"
Copy-Item -Recurse -Force .\one-person-brand-visual-kit "$env:USERPROFILE\.codex\skills\one-person-brand-visual-kit"
Copy-Item -Recurse -Force .\homepage-brief-to-site "$env:USERPROFILE\.codex\skills\homepage-brief-to-site"
Copy-Item -Recurse -Force .\anime-cardnews-studio "$env:USERPROFILE\.codex\skills\anime-cardnews-studio"
Copy-Item -Recurse -Force .\motion-graphic-studio "$env:USERPROFILE\.codex\skills\motion-graphic-studio"
Copy-Item -Recurse -Force .\naver-blog-ai-poster "$env:USERPROFILE\.codex\skills\naver-blog-ai-poster"
```

macOS 또는 Linux에서는 다음처럼 복사할 수 있습니다.

```bash
git clone https://github.com/woolbo100/jamyeong-codex-skills.git
cd jamyeong-codex-skills
mkdir -p ~/.codex/skills
cp -R ebook-studio ~/.codex/skills/ebook-studio
cp -R brand-sns-content-studio ~/.codex/skills/brand-sns-content-studio
cp -R logo-automation-system ~/.codex/skills/logo-automation-system
cp -R one-person-brand-visual-kit ~/.codex/skills/one-person-brand-visual-kit
cp -R homepage-brief-to-site ~/.codex/skills/homepage-brief-to-site
cp -R anime-cardnews-studio ~/.codex/skills/anime-cardnews-studio
cp -R motion-graphic-studio ~/.codex/skills/motion-graphic-studio
cp -R naver-blog-ai-poster ~/.codex/skills/naver-blog-ai-poster
```

설치 후 새 Codex 작업에서 `$ebook-studio`, `$brand-sns-content-studio`, `$logo-automation-system`, `$one-person-brand-visual-kit`, `$homepage-brief-to-site`, `$anime-cardnews-studio`, `$motion-graphic-studio`, 또는 `$naver-blog-ai-poster`로 호출할 수 있습니다.

### 그림책과 프리미엄 상세페이지 설치

[저장소 ZIP](https://github.com/woolbo100/jamyeong-codex-skills/archive/refs/heads/main.zip)을 내려받아 압축을 풀거나 위의 Git 명령으로 저장소를 받습니다. 내려받은 저장소 폴더에서 다음 명령을 실행합니다.

Windows PowerShell

```powershell
$skillDir = Join-Path $env:USERPROFILE '.agents\skills'
New-Item -ItemType Directory -Force $skillDir | Out-Null
Copy-Item -Recurse -Force .\jamyeong-picture-book-studio, .\premium-sales-page -Destination $skillDir
```

macOS 또는 Linux

```bash
mkdir -p ~/.agents/skills
cp -R jamyeong-picture-book-studio premium-sales-page ~/.agents/skills/
```

새 Codex 채팅에서 `$jamyeong-picture-book-studio` 또는 `$premium-sales-page`를 선택합니다. 이미지 생성·Canva 도구와 상세페이지 렌더링 준비는 각 스킬의 안내를 참고하세요. [그림책 사용 안내](jamyeong-picture-book-studio/README.md) · [상세페이지 사용 안내](premium-sales-page/README.md)

`motion-graphic-studio` GitHub 폴더 링크:

<https://github.com/woolbo100/jamyeong-codex-skills/tree/main/motion-graphic-studio>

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

### v1.8.0 신규 스킬 2종

- 자명 AI 그림책 제작 스튜디오 v0.4.1 등록. 서체와 프리미엄 본문 디자인, Canva 편집 안내, 입력 예제와 검사 규칙을 함께 제공합니다.
- 프리미엄 지식창업 상세페이지 제작 스킬 v1.8.0 등록. 디자인 선택 모드, 프리셋, 판매 기획과 출력 도구를 함께 제공합니다.

### v1.7.1 Full-Bleed Premium Edition

`ebook-studio`의 표지, 부·장 간지, 판권 배경, 전면 삽화가 지정 판형의 네 가장자리까지 차도록 바뀌었습니다. 기본 판형은 A4 세로입니다. 전면 이미지는 비율을 유지해 크롭하고, 판권 문구는 배경과 같은 쪽에서 Word로 편집할 수 있습니다. 기존 `book.json`에서 `design.page`가 `A5`라면 A5로 출력됩니다. A4가 필요하면 `A4`로 바꾸세요.

기존 설치본을 업데이트할 때는 저장소에서 `ebook-studio` 폴더의 **내용**을 기존 스킬 폴더 안에 덮어씁니다. 기존 폴더 안에 `ebook-studio`가 한 겹 더 생기지 않도록 확인하세요. 새 설치는 위와 같이 스킬 폴더를 통째로 복사합니다.

## DOCX 빌드

`ebook-studio/scripts/build_ebook.py`에는 `python-docx`와 `Pillow`가 필요합니다.

```bash
python -m pip install python-docx Pillow
python ebook-studio/scripts/build_ebook.py book.json output.docx
```

입력 스키마는 `ebook-studio/references/book-schema.md`에서 확인할 수 있습니다. 시작 템플릿은 `ebook-studio/assets/book-template.json`입니다.

## 라이선스

MIT License. 자세한 내용은 [LICENSE](LICENSE)를 확인하세요.
