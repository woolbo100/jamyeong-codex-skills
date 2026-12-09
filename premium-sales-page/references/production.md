# 입력과 출력

위치에 상관없이 Windows에서 스킬 루트의 scripts/render.cjs를 Node로 실행한다. 인수는 상품 JSON, 아직 없는 출력 폴더, 선택적 채널 JSON이다. 상품과 채널 규격이 모두 승인된 경우 마지막 인수로 --publish를 붙인다. 기존 프로젝트의 Playwright 설치 경로는 PREMIUM_PLAYWRIGHT, 브라우저 실행 파일은 PREMIUM_BROWSER, Python은 PREMIUM_PYTHON 환경 변수로 지정할 수 있다. Windows에서 Chrome, Edge 순으로 설치 파일을 찾는다. Pillow가 있는 Python이 필요하다.

상품 JSON에서 name, type, status, mode, sections를 입력한다. status는 review 또는 approved이며 type은 ebook, oneday, trend, vod, program, certificate, digital, free 중 하나다. 구매층·고민·제공물 분석은 product.brief에 기록한다. 첫 섹션은 hero다. 그 뒤의 순서는 설득 가이드에 맞춰 정한다. 모든 섹션에는 title, type, variant, tone이 필요하다. 선택 필드는 kicker, body다. tone은 paper, ivory, ink, brown을 사용한다. 상품별 색상과 스타일은 design으로 선택한다. 기존 상품의 최상위 themeFile CSS는 호환용이다. [테마 설정](themes.md)에서 JSON 설정, --design 인수, 저장과 재사용을 확인한다.

| type | variant 두 가지 | 주요 필드 |
|---|---|---|
| hero | split, poster | body, image 또는 cover, 선택 logo, review에서 coverText |
| problem | statement, ledger | statement, 선택 items |
| mockup | perspective, flatlay | cover, caption |
| gallery | feature, stack | images 배열 |
| comparison | duo, sequence | items 2개와 comparisonKind=workflow 또는 measured, 각 항목에 image 선택 가능, 측정 비교는 evidence 필요 |
| process | diagram, timeline | items, diagram은 최대 8단계 |
| metrics | grid, single | items의 title·value·evidence, 선택 body |
| curriculum | numbered, syllabus | items |
| expert | profile, bio | items, evidence, 선택 image |
| trust | quotes, sources | items의 title·body·evidence |
| bundle | inventory, checklist | items |
| offer | offer-left, offer-centered | action, 선택 price·terms·items. 금액이 있으면 evidence |

items의 일반 필드는 title과 body다. 이미지 필드는 assets의 키를 참조한다. 각 asset은 file, alt, 선택 caption을 담는다. 승인 상품에 쓰는 이미지는 approved=true와 공개 가능 여부를 확인하고, 갤러리는 kind=actual, public=true, source를 기록한다. 개인 식별 정보 없는 공개 사본을 쓴다. 근거는 evidence의 키로 연결한다. 각 근거에는 approved=true, public=true, label, source, checkedOn(YYYY-MM-DD)이 필요하다. 검토용 예시 이미지도 캡션으로 표시한다. 자동 검사와 별도로 전체 광고 문구와 실물 자료를 대조한다.

추가 지식창업·펀딩 입력 및 배치는 [캠페인 디자인 가이드](campaign-design.md)의 모듈 사용 절을 참고한다.

## 출력

- source/index.html, base.css, art-direction.css, theme.css, theme.json, media, product.json은 편집 가능한 내부 제작 원본이다. SVG는 원본에 포함되거나 별도 이미지 파일로 제공된다.
- sections는 720px 디자인을 두 배 해상도로 캡처한 PNG다. master.png 또는 번호가 붙은 통합 권은 픽셀 예산에 맞춰 생성된다.
- platform 아래에는 설정에 지정한 각 형식의 분할본을 제공한다. PNG·JPG·WebP를 각각 따로 정렬하며 폴더마다 업로드 순서가 있다.
- preview.html은 전체·360px·390px 검수 보기다. render-info.json은 브라우저, 사용 글꼴, 이미지 크기, 분할 위치, 파일 수·크기를 기록한다.
- 크몽 설정의 미확인 값은 null로 유지한다. 판매자 화면에서 폭·높이·용량·파일 개수·허용 형식·GIF 여부를 확인한 뒤 작업용 설정을 채운다. 승인용 출력에는 확인 날짜·출처가 필요하다.
- 섹션별 원본 캡처 한도는 CSS 기준 높이 5,500px 또는 실제 캡처 1,600만 픽셀이다. 통합본은 최대 30,000px 및 6,000만 픽셀의 작은 쪽에서 섹션 경계로 분권한다. 채널용 변환은 WebP 한 변 16,383px과 캔버스 2,400만 픽셀을 상한으로 설정했다. 출력 실패 시 글자를 자르지 않고 섹션을 줄이거나 안전 분할 지점을 추가한다.
- GIF·MP4가 필요하면 별도 승인 소재의 정적 첫 장과 타임라인을 만든다. 기존 FFmpeg는 프레임이나 영상의 GIF·MP4 변환에, 더 복잡한 움직임은 기존 Remotion·모션 제작 환경에 넘긴다. 별도 scripts/motion.py에는 기존 동영상, 출력 폴더, 시작과 길이(초)를 인수로 넘길 수 있다. 정적 렌더와 별도로 GIF·MP4·첫 프레임 PNG를 만든다. 16:9와 SNS 재배치는 후속 정적 파생 작업에서 같은 테마와 원본을 사용한다.

## 시각 검수

1. 360px·390px에서 첫 화면만 보고 상품과 결과를 이해할 수 있는지 본다.
2. 실물·실습물 확대에서 글자가 읽히는지 확인한다. 한글 글꼴, 띄어쓰기, 줄바꿈, 대비를 확인한다.
3. 전체 이미지에서 명암, 큰 사진과 글의 간격, 정렬, 색과 시각적 강조를 점검한다.
4. 판매용 분할 파일의 절단부를 실제 순서대로 읽는다. 캡션, 이미지, 글자, 도형이 겹치거나 잘리는지 본다.
5. 업로드 파일의 포맷과 크기를 결과 기록에서 확인하고, 원고·가격·후기·자격·할인 근거를 직접 대조한다. 이미지 속 외부 연락처·결제 링크·개인정보와 채널 제한을 확인한다.





