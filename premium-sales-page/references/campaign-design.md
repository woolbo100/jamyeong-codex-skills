# 지식창업·펀딩 아트 디렉팅

판매 목적, 고객이 먼저 확인하려는 자료, 장면을 지탱할 실제 자산을 정한 후 디자인을 선택한다. 첫 화면에서 상품이 무엇인지 이해하고, 다음 장면에서 실제 작업이나 결과물을 살펴볼 수 있어야 한다. 제목·실물·근거가 한 화면에서 서로 경쟁하면 우선순위를 정하고 나머지는 다음 장면으로 옮긴다.

## 네 가지 시스템

| 시스템 | 설정 | 역할 |
| --- | --- | --- |
| 색상 | design.colors, design.tones | 메인·보조·포인트·배경·본문·강조와 구간 명암 |
| 레이아웃 | design.art.layout, design.art.layouts, sections[].art.layout | 전체 배치의 기본값, 모듈별 배치, 개별 섹션 배치 |
| 타이포그래피 | design.typography, design.art.typography, sections[].art.typography | 글꼴·크기와 표시 위계. display-serif, display-sans, magazine, technical은 크기·굵기·자간의 출발점 |
| 비주얼 | design.art.visual, sections[].art.visual, 개별 이미지 | studio는 조명·사진, device는 기기 중심, paper는 인쇄물, flat은 담백한 정면 연출 |

색상은 기존 설정대로 바꾼다. 배치 적용 우선순위는 개별 섹션, 모듈별, 공통 기본값이다. 프리셋을 선택한 뒤에도 상품마다 다른 배치를 조합할 수 있다. 캠페인 레이아웃은 아래 모듈을 조합할 때 효과가 뚜렷하다.

| 배치 | 시각 구조 |
| --- | --- |
| cinematic | 제목과 배경 이미지가 겹치는 풀폭 장면, 초점 물체는 한쪽으로 배치 |
| editorial-split | 텍스트와 비주얼의 비대칭 좌우 배치, 읽는 방향에 맞춘 활자 폭 |
| type-led | 큰 제목이 지면을 주도하고 이미지가 다음 장면에서 이어짐 |
| layering | 앞쪽 상품, 옆·뒤 보조 자료, 원근과 그림자가 다른 층으로 구성 |
| collage | 서로 다른 크기와 각도의 표지, 내지, 화면을 여백과 함께 크게 배치 |
| swiss | 정렬선과 일관된 열 폭으로 항목·숫자·패키지 관계를 보여줌 |
| diagonal | 사선 명암 경계와 방향이 있는 상품 배치 |
| minimal-space | 섹션 사이에 깊은 여백을 두고 핵심 제목이나 이미지 하나를 강조 |
| showcase | 실물과 기기 화면의 비중을 확대하고 캡션을 읽는 순서에 맞춤 |

## 6개 프리셋

| 이름 | ID | 주요 구성 |
| --- | --- | --- |
| BLACK SIGNATURE | black-signature | 블랙·샴페인, 명조 대제목, 풀폭 조명 무대와 원근 목업 |
| NEON FUNDING | neon-funding | 블랙·라임, 굵은 고딕, 사선과 스위스 정렬 |
| TECH BLUE | tech-blue | 블루·퍼플, 기술 정보 배치와 디바이스·원근 목업 |
| BOLD BUSINESS | bold-business | 블랙·오렌지, 타이포 주도 첫 장과 사선 목업 |
| MODERN FUNDING | modern-funding | 화이트·코발트, 두 열 소개와 패키지 정렬 |
| PREMIUM EDITORIAL | premium-editorial | 크림·브라운, 잡지식 두 열, 종이 질감과 내지 콜라주 |

기존 PREMIUM BUSINESS를 포함한 8개 프리셋 및 세 가지 적용 모드와 함께 쓴다. 상품 마케팅 문구에서 보장·가짜 후기·가짜 매출·가짜 수량을 배제한다. 일반 출시 정보나 할인 기간은 확인 근거에 연결한다.

## 모듈 사용

| 표현 | 기존 모듈과 새로운 배치 |
| --- | --- |
| 초대형 후킹, 블랙 시네마틱 | hero의 campaign. cover, stage, 선택 sheets. kinetic도 같은 입력을 사용 |
| 입체 상품 세트 | mockup의 bundle-stage. cover와 선택적 stage, 앞뒤에 놓을 sheets 최대 3개 |
| 화면·내지 | gallery의 device와 inside-pages. 개별 자산의 presentation이 page이면 종이 크기로 표현한다. 임시 자료는 캡션과 검토 상태로 표시 |
| 전후 비교, 대형 숫자 | comparison의 matrix와 metrics의 billboard. 측정 전후와 실적은 기존 근거 조건 유지 |
| 흐름 그래픽 | process의 funnel, cycle, roadmap, architecture. 순서가 중요하면 기존 timeline, 수치·비교라면 billboard나 matrix |
| 구성, 비교, 스토리 | bundle의 value-stack, reward-table, expert의 maker-story. 비교표는 features 배열과 2~3개 items를 사용하며 각 패키지는 이름, 선택 설명, 항목별 includes 참·거짓, evidence를 가진다. |
| 얼리버드 | offer의 earlybird. 실제 price, terms, evidence, funding.start·end·delivery가 필요하며 quantity는 확인된 양의 정수일 때 선택적으로 입력한다. |
| GIF | 첫 hero에 kinetic을 고르고 --motion을 추가한다. 별도 MP4, GIF, 정적 포스터를 motion에 생성한다. 기존 영상은 motion.py를 사용한다. |

설득 순서는 고정하지 않는다. 제목 다음에 독자가 막힌 지점을 구체화하고, 실제 작업물이나 해결 방식을 가능한 앞에서 보여준다. 구성·전문가·가격·배송·자주 묻는 질문은 구매자가 가장 불안해하는 순서로 둔다. 혜택 이름은 독자가 어떤 작업에 쓰는지 연결한다.

**기능 및 디자인 검수.** 토큰·문자 대비·분할 출력을 먼저 확인한다. 그다음 360px·390px PNG에서 첫 장만 보고 상품을 이해할 수 있는지, 목업과 원본을 구분할 수 있는지, 이미지 안 설명이 읽히는지, 반복되는 박스나 프레임이 구매 포인트를 덮는지 확인한다. 사진 위 글자는 배경과 실제로 겹치는 곳의 대비를 본다. 핵심 세 장의 방향을 검토받고 본편을 제작한다.

