---
name: premium-sales-page
description: 기획·디자인·렌더링으로 전자책, 강의, VOD, 디지털 상품의 크몽 등 판매 플랫폼용 세로형 이미지 상세페이지를 만든다. 고해상도 통합 PNG, 분할 이미지와 수정 가능한 원본이 필요할 때 사용한다.
metadata:
  version: "1.8.0"
---

# 프리미엄 이미지 상세페이지

1. [판매 기획 엔진](references/strategy-engine.md)으로 상품 가치, 고객 욕구, 소구점, 근거와 구매 장벽을 분석한다. 7단계 구매 심리를 기준으로 섹션을 선택·재배치하고 카피와 이미지 계획을 저장한 뒤 렌더링한다. 확인이 필요한 정보도 기획서에 표시한다.
2. 실제 상품 이미지와 공개 가능한 근거를 먼저 확보한다. [아트 디렉팅](references/art-direction.md)을 읽고 키 비주얼, 활자 크기, 화면 간격, 결과물을 보여주는 순서를 정한다. 외부 판매 플랫폼은 PRODUCT가 기본이다. 디자인 미지정 시 STANDARD·SIGNATURE는 콘셉트 3안을 제시하고 선택을 받으며, QUICK은 적합한 안을 추천해 진행한다. 확정한 팔레트와 스타일은 [테마 설정](references/themes.md)에 따라 저장한다. [비주얼 에셋 가이드](references/visual-assets.md)로 필요한 컷, 위치, 사용자 사진 재사용과 생성 도구를 정한다.

디자인 선택은 AUTO·PRESET·CUSTOM을 사용한다. 사용자가 지정한 색, 글꼴, 레이아웃, 그래픽, 이미지 방향을 우선하고, 비어 있는 항목은 상품과 고객을 분석해 채운다. 참고 이미지가 있으면 화면에서 확인한 원리를 디자인 설정에 반영한다. 선택 방식과 참고 이미지 적용 순서는 [테마 설정](references/themes.md)을 따른다.
3. [입력·출력 가이드](references/production.md)를 따라 상품 JSON과 섹션을 작성한다. 12개 모듈 중 필요한 것만 사용한다. 새 작업에서 설명형 섹션의 강조나 비교에는 [마이크로 컴포넌트](references/micro-components.md)를 선별해 쓴다. 가격·할인·실적·후기·전후 효과는 승인된 증빙이 있을 때만 넣는다. 고객 자료는 공개 동의와 비식별 여부를 확인한다. 수익을 보장하는 카피를 만들지 않는다.
4. 기존 Node·Playwright·Chromium 계열 브라우저와 Python·Pillow로 출력한다. 실제 등록 규격을 확인한 플랫폼 설정만 등록용으로 사용한다. 검토 방향 승인이 필요한 작업에서는 대표 렌더부터 보여준다.
5. 전체 흐름과 360px·390px의 분할 이미지를 직접 연다. 자동 검사와 [시각 검수](references/production.md#시각-검수)를 모두 통과한 결과로 전달한다. 상점 등록 및 새 패키지 설치는 별도 승인을 따른다.

유료 지식상품의 판매 지면은 WHAT과 WHY를 설명하고 핵심 HOW는 보호한다. 최종 출력 전에 [핵심 노하우 공개 검수](references/knowledge-protection.md)를 본문·이미지·미리보기까지 별도로 진행한다.

지식창업·전자책·펀딩의 레이아웃, 결과물 연출, 리워드 및 모션은 [캠페인 디자인](references/campaign-design.md)을 읽는다.

기존 카피를 살린 재편집, 시스템 지도, 내지와 구매 번들은 [제품 중심 편집](references/product-showcase.md)을 참고한다.

Windows 설치 경로와 복사 검증은 [설치 가이드](references/install.md)를 참고한다.

최신 디자인을 요청받으면 [TREND MODE](references/trend-mode.md)를 사용한다. 새 효과는 개별 렌더와 사용자 검토를 거쳐 공통 라이브러리에 반영한다.

광고컷·강조 포스터·가로형 혜택·그래픽 효과를 함께 설계할 때는 [캠페인 연출과 검수](references/design-integration.md)를 참고한다.

어두운 분위기의 일관된 광고 캠페인이 필요하면 [DARK SIGNATURE](references/dark-signature.md)를 선택한다.

승인된 대표 구성이나 대체 편집을 적용할 때는 [DARK SIGNATURE 광고 편집 모듈](references/signature-editorial.md)을 참고한다.




