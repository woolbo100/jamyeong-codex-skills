# 테마 설정과 재사용

테마는 색상, 스타일, 디자인 적용 모드의 조합이다. 상품 JSON의 `design`에서 선택하거나 렌더 명령의 `--design 디자인.json`으로 적용한다. 이 인수는 상품의 디자인 선택을 교체하며 본문과 섹션 배열을 보존한다. QUICK·STANDARD·SIGNATURE에서 동일하게 사용한다.

## 선택 방식과 우선순위

| `design.selection` | 동작 |
| --- | --- |
| `AUTO` | 상품명, 상품 유형, 기획 정보의 가치·고객·욕구·채널을 바탕으로 기본 조합을 고른다. 명시한 설정은 우선한다. |
| `PRESET` | `preset`에 지정한 디자인으로 시작한다. 별도로 지정한 색, 글꼴, 배치, 그래픽과 이미지 연출을 적용한다. |
| `CUSTOM` | 사용자 입력을 우선한다. 지정한 프리셋이 있으면 빈 항목만 그 설정에서 가져오고, 없으면 상품과 기획 정보에 맞는 기본값으로 채운다. |

신규 작업에서 먼저 요청 요소를 개별 필드에 반영하고, 참고 이미지나 트렌드에서 파악한 원리로 아직 비어 있는 설계만 보완한다. 상품과 고객 유형에 따른 자동 추천은 초안의 출발점이다. 판매 기획, 증거 확인, 실제 모바일 출력 검수는 세 가지 선택 방식에서 동일하다.

`mode`는 브랜드나 작업 맥락을 기록한다. 예를 들어 `mode: TREND`와 `selection: CUSTOM`을 함께 쓴다. 간단한 입력은 `mode: AUTO`, `mode: PRESET`, `mode: CUSTOM`으로도 선택할 수 있다. `selection`이 함께 있으면 그 선택을 우선한다. 새 선택을 지정한 작업은 상품 최상위의 예전 CSS를 기본으로 불러오지 않는다. 사용자 맞춤 CSS를 함께 적용할 때는 `projectCss: true`를 명시하고 실제 화면에서 충돌을 확인한다. 선택값 없는 기존 PRODUCT·BRAND·TREND·REFERENCE 입력은 이전 방식으로 유지한다.

## 참고 이미지와 트렌드 적용

사용자 이미지를 직접 열고 배경과 강조색 비율, 활자 위계, 레이아웃, 패턴, 질감, 조명, 제품의 구도와 크롭을 살핀다. `inspiration`에 파일명 또는 공개 출처와 실제로 관찰한 원리를 기록한다. 적용할 특성을 `colors`, `typography`, `layout`·`art.layout`, `texture`·`effects`, `imageTreatment`·`art.visual`로 나누고 촬영 및 분위기는 `direction`에 적는다. 사용자가 별도로 지정한 값은 유지한다. 원본의 카피나 식별 가능한 그래픽은 그대로 옮기지 않는다.

최신 디자인을 요청한 경우 [TREND MODE](trend-mode.md)로 원작 화면과 공개 시점을 확인하고, 근거를 남긴 디자인 원리를 사용한다. 렌더러는 에이전트가 기록한 관찰과 선택값을 적용한다.

| 프리셋 ID | 이름 | 기본 스타일 |
| --- | --- | --- |
| premium-business | PREMIUM BUSINESS | editorial |
| luxury-oriental | LUXURY ORIENTAL | luxury |
| tech-future | TECH FUTURE | tech |
| emotional-editorial | EMOTIONAL EDITORIAL | emotional |
| modern-minimal | MODERN MINIMAL | minimal |
| vivid-creative | VIVID CREATIVE | cinematic |
| natural-healing | NATURAL HEALING | natural |
| premium-black-gold | PREMIUM BLACK GOLD | luxury |

6개 신규 프리셋과 모듈별 배치 선택은 [캠페인 디자인 가이드](campaign-design.md)를 참고한다.

기본 PREMIUM BUSINESS는 기존 PREMIUM BUSINESS MASTERCLASS 방향에서 가져온 크림·브라운 계열이다. `preset`은 색상의 출발점이고, `style`은 활자·여백·이미지 연출의 출발점이다. 예를 들어 premium-business 색에 tech 스타일을 적용할 수 있다. 기본 스타일 외에 cinematic(시네마틱), editorial(에디토리얼), minimal(미니멀), luxury(럭셔리), tech(테크), emotional(감성), natural(내추럴)을 자유롭게 지정한다.

| 설정 | 입력값 |
| --- | --- |
| `mode` | BRAND, PRODUCT, CUSTOM, TREND, REFERENCE. BRAND에는 `brand.name`과 `brand.guide`가 필요하다. |
| `preset`, `style` | 위 목록의 ID. 개별 지정을 생략한 경우 프리셋과 선택한 스타일의 기본값을 사용한다. |
| `colors` | 메인 `primary`, 보조 `secondary`, 포인트 `accent`, 배경 `background`, 본문 `text`, 강조 `highlight`. 각 항목에 3자리·6자리 HEX, 표준 영문 색상명 또는 등록된 한국어 색상명(예: 세이지 그린, 더스티 로즈, 아이보리)을 사용한다. 저장할 때는 6자리 HEX로 통일한다. |
| `typography` | `heading`, `body`에는 serif, sans, system-kr 또는 설치된 글꼴 이름을 입력한다. `heroSize`, `bodySize`, `headingWeight`, `headingLineHeight`도 선택적으로 바꾼다. 렌더 기록에서 실제 사용한 글꼴을 본다. |
| `texture`, `decoration` | 질감은 plain, paper, grid. 장식은 none, line, frame. |
| `layout`, `imageTreatment` | 레이아웃은 asymmetric, centered, immersive, airy. 이미지 연출은 plain, matte, outlined, full-bleed, organic. |
| `tones` | paper, ivory, ink, brown 구간의 background 또는 text에 같은 색상 형식을 쓴다. 직접 입력한 구간 색이 해당 구간에서 우선한다. |
| `themeFile` | 현재 작업 폴더 안의 테마 JSON을 상대 경로로 가리킨다. 개별 색상·스타일 필드가 있으면 그 값이 불러온 테마보다 우선한다. |
| `name`, `direction` | 사용자 지정 테마 이름과 비주얼 콘셉트 메모. |

새 테마는 상품 데이터와 함께 두거나 별도 보관한다. 출력 폴더의 `source/theme.json`에는 확정된 설정 전체, `source/theme.css`에는 생성된 CSS 변수, `source/art-direction.css`에는 공통 스타일 규칙이 있다. 다른 프로젝트에는 theme.json을 복사해 `design.themeFile` 또는 `--design`으로 적용한다. 팀 공용 프리셋을 추가할 때는 `assets/themes/presets`에 새 ID로 테마 JSON을 둔다. 모듈이나 상품 데이터는 수정할 필요가 없다. 기존 상품 최상위 `themeFile`의 CSS는 호환용이며 새 작업에는 `design.themeFile`의 JSON을 사용한다.

자체 제작 SVG에 `themeable: true`를 지정하면 `{{surface}}`, `{{panel}}`, `{{stroke}}`, `{{accent}}`, `{{panel-text}}`, `{{panel-stroke}}`, `{{accent-text}}`, `{{grid}}`를 치환한다. 테마 적용 전 템플릿과 적용한 SVG를 각각 보존한다. 사진·제품 표지·증빙 이미지의 색은 자동으로 바꾸지 않는다. 인라인 진행 도식, 목업 배경, 장식과 캡션은 선택한 테마 변수로 바뀐다.

토큰 대비와 실제 HTML의 단색 배경 위 글자 대비에 4.5:1 기준을 사용한다. 본문색이 낮으면 수정 요청을 표시하고, 장식에 쓰는 색의 읽기용 값은 필요한 경우 명도를 보정한다. 360px 열람 기준 본문·캡션 14px 미만도 출력 전에 점검한다. 사진 위 글자, SVG에 직접 넣은 문구, 질감의 영향은 360px·390px 실제 출력으로 확인한다. [W3C WCAG 2.2 대비 기준](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)



