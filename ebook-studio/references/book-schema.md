# book.json 스키마

```json
{
  "meta": {"title":"책 제목","subtitle":"부제","author":"저자명","brand":"브랜드","publisher":"출판사","publication_date":"2026-08-19","isbn":"","contact":"","copyright":"Copyright © 2026 저자명. All rights reserved.","disclaimer":""},
  "design": {"page":"A4","accent":"#7C5AA6","text":"#2C2630","muted":"#F2ECF6","font":"Malgun Gothic","cover_image":"images/cover.png","copyright_background":"images/copyright.png"},
  "front_matter": [{"type":"heading","text":"프롤로그"},{"type":"paragraph","text":"본문"},{"type":"quote","text":"강조 문장"}],
  "chapters": [{"number":1,"title":"장 제목","subtitle":"장 부제","part_image":"images/part01.png","image":"images/ch01.png","blocks":[{"type":"heading","level":2,"text":"소제목"},{"type":"paragraph","text":"본문"},{"type":"quote","text":"핵심 문장"},{"type":"callout","title":"실천","text":"오늘 해볼 일"},{"type":"checklist","title":"점검","items":["항목 1","항목 2"]},{"type":"full_page_image","image":{"path":"images/plate.png","crop":[0.5,0.35]}}]}],
  "back_matter": [{"type":"heading","text":"에필로그"},{"type":"paragraph","text":"본문"}]
}
```

- `design.page`의 기본값은 `A4`다. `A3`, `A4`, `A5`, `A6`, `B5`(ISO), `Letter` 또는 `{"width_mm":160,"height_mm":230}`을 쓸 수 있다. 기존 JSON에 적힌 `A5`도 이제 실제 A5로 출력되므로 A4가 필요하면 `A4`로 지정한다.
- `part_image`는 새 부의 첫 장에 한 번 지정한다. 부 간지, 장 간지(`image`), 장 본문 순서로 이어지며 제공하지 않은 이미지는 건너뛴다.
- 전면 삽화는 `front_matter`, 장의 `blocks`, `back_matter`에 `full_page_image` 블록으로 넣는다. 이 블록은 자체 페이지를 차지하므로 앞뒤에 `page_break`를 더할 필요가 없다. 본문 블록 `paragraph`, `heading`, `quote`, `callout`, `checklist`, `bullets`, `page_break`도 계속 사용할 수 있다.
- 전면 이미지의 값으로 JSON 파일 기준 상대경로 또는 절대경로를 쓴다. 기본 중앙 크롭의 위치를 조정하려면 `{"path":"images/art.png","crop":[x,y]}`로 지정한다. 각 값은 0(왼쪽·위)부터 1(오른쪽·아래)까지이며 중앙은 `[0.5,0.5]`다. 여백 없이 비율을 유지하려면 잘리는 방향에서 이 값을 조정하거나 제작 단계에서 판형에 맞춰 재구성한다.
- 전면 배경은 불투명 이미지로 준비한다. 존재하지 않는 선택 이미지는 건너뛴다. `copyright_background`가 있으면 같은 페이지 위에 Word 문구를 올린다. 빈 판권 항목은 출력하지 않는다.
