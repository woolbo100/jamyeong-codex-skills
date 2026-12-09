# 비주얼 에셋 기획 및 제작

수강생용 `ecommerce-detail-page`의 사진 분석·컷 기획·레퍼런스 기반 제작과 `funding-detail-page`의 자산 분류 방식을 재사용한다. 실물의 형태, 소재, 패키지, 색, 식별 문구를 먼저 확인한다. 저해상도와 심하게 잘린 사진은 위치를 바꾸거나 추가 원본을 요청한다. 근거 이미지가 필요한 구간에는 공개 허락과 출처가 있는 원본을 배치한다.

## 기획과 생성

`node scripts/visual-plan.cjs 상품.json 이미지-기획.json 디자인.json`으로 컷별 기획과 생성 프롬프트를 만든다. 각 컷에 피사체, 콘셉트, 구도, 조명, 색, 비율, 배경, 배치 목적과 사용 자산을 기록한다. 섹션의 `visualPlan`에 한 컷 또는 여러 컷을 지정하고, `false`로 해당 섹션 기본 기획을 끌 수 있다. `proof: true`는 실물 근거가 필요한 컷에 쓴다.

| 유형 | 설정값 |
| --- | --- |
| 제품 연출컷 | `product-shot` |
| 라이프스타일 설정컷 | `lifestyle` |
| 상품 콘셉트 이미지 | `concept` |
| 입체 상품 목업 | `3d-mockup` |
| 전자책 표지 및 내지 목업 | `ebook-preview` |
| 광고용 배경 이미지 | `background` |
| 상품 디테일컷 | `detail` |
| 상품 패키지 및 번들 이미지 | `bundle` |
| 시네마틱 풀폭 이미지 | `cinematic` |
| 추상 가치 및 시스템 이미지 | `abstract` |

사용 가능한 사용자 원본을 먼저 선택한다. 추가 연출이 필요하면 Codex의 기본 이미지 생성 기능 또는 Antigravity·Claude Code에 연결된 이미지 도구를 이용해 생성한다. 도구가 없으면 기획 JSON과 컷별 프롬프트를 전달한다. 이미지 생성 도구는 렌더러 실행 조건에 포함되지 않는다.

실물 합성이 필요한 광고 이미지는 렌즈 높이, 그림자 방향, 재질, 시선이 향하는 위치를 맞춘다. 배경은 합성할 제품과 카피 공간을 비워 만든다. 카피는 한글을 수정할 수 있게 HTML에 배치한다. 생성 및 합성 이미지는 `kind: generated` 또는 `kind: composite`와 화면에 읽히는 `caption`을 사용한다. 최종 표지와 실제 결과를 확인할 수 없는 이미지는 검토용으로 표시한다.

## 이미지 교체와 배치

- 단일 이미지의 `assets.<ID>.file`을 같은 프로젝트 안의 PNG, JPG, WebP, SVG로 교체한다. `alt`와 필요한 화면 표기 `caption`을 적는다.
- `treatment`에 `ratio: [16,9]`, `fit: cover` 또는 `contain`, `focus: [50,50]`, `mask: none`, `rounded`, `circle` 또는 `soft-angle`을 선택해 크롭과 마스크를 지정한다. `focus` 숫자는 0과 100 사이에서 가로·세로 백분율을 뜻한다.
- 별도 이미지 배치는 `section.visual`에서 `asset`과 `placement: full` 또는 `contained`를 선택한다. 섹션 기본 이미지는 기존 `image`, `cover`, `images`를 계속 사용한다.
- 합성은 자산의 `composition.size`에 캔버스 너비와 높이를 넣고, `composition.layers`에 배경부터 앞 소품까지 겹칠 순서로 파일을 적는다. 각 층에 `file`, `x`, `y`, `width`, `height`가 필요하며, `fit`, `focus`, `mask`, `opacity`, `rotate`, `shadow`를 선택할 수 있다. 레이어의 `focus`는 `center`, `left`, `right`, `top`, `bottom` 중 하나를 쓴다. 원본과 합성 결과를 렌더링 폴더에 함께 복사하므로 교체 후 재출력할 수 있다.
- 합성 결과를 좌우로 다시 잘랐을 때 제품, 화면 표기, 출처가 유지되는지 본다. 실물과 배경의 크기, 방향, 조명, 그림자도 검수한다.
