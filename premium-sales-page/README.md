# 프리미엄 지식창업 상세페이지 스킬

**v1.8.0 · `premium-sales-page`**

전자책, 강의, VOD, 디지털 상품의 상세페이지를 기획하고 고해상도 PNG, 플랫폼용 분할 이미지, 편집 가능한 HTML 원본을 만듭니다. 상품에 맞게 디자인을 추천하는 AUTO, 기존 테마를 고르는 PRESET, 원하는 색·글꼴·레이아웃을 적용하는 CUSTOM을 지원합니다.

## 설치 및 시작

1. 저장소에서 `premium-sales-page` 폴더 전체를 복사합니다. Codex 사용자는 `~/.agents/skills`에 넣고 새 채팅에서 `$premium-sales-page`를 선택합니다. [플랫폼별 설치 위치](references/install.md)
2. 상품 종류, 독자, 제공 자료, 판매 플랫폼과 원하는 디자인을 알려줍니다. 예를 들어 “초보 강사용 전자책 상세페이지를 만들고, 네이비와 아이보리를 써서 360px 미리보기와 편집 원본을 만들어줘”라고 요청합니다.
3. 이미지 출력에는 Node.js, Playwright와 호환되는 Chromium 계열 브라우저, Pillow가 있는 Python이 필요합니다. GIF·MP4를 만들 때는 FFmpeg도 사용합니다. [입력 형식, 실행 방법과 검수](references/production.md) · [디자인 설정](references/themes.md)

확정된 상품 정보와 플랫폼 규격으로 판매용 파일을 만들고, 360px·390px 미리보기에서 가독성을 확인합니다. [변경 기록](CHANGELOG.md)
