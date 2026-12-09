# 공통 마스터와 설치

저장소에서 내려받은 `premium-sales-page` 폴더를 기준으로 설치한다. 회원 정보, 책 원고, 결과물은 별도 작업 폴더에 저장한다. 아래 안내는 로컬 실행 기준이다.

| 실행 환경 | 사용자 스킬 폴더 | 프로젝트 스킬 폴더 | 검증 |
|---|---|---|---|
| Codex | ~/.agents/skills | .agents/skills | 새 채팅의 스킬 목록 또는 $premium-sales-page |
| Antigravity App·CLI·IDE | ~/.gemini/config/skills | .agents/skills | App·CLI는 /premium-sales-page, IDE는 Customizations |
| Claude Code | ~/.claude/skills | .claude/skills | 새 로컬 세션에서 /premium-sales-page |

승인된 버전이면 스킬 폴더 전체를 목적지의 premium-sales-page 이름으로 복사한다. 동명 스킬이 이미 있으면 기존과 다른 내용부터 확인한다. 원본과 사본의 파일 지문을 비교하고 각 도구에서 안내, 테마, 입력 JSON과 생성 파일을 실제로 읽는지 확인한다. Windows의 기존 Antigravity 구 경로는 현행 사용자 폴더를 향하므로 한 곳만 사용한다. 링크는 각 환경에서 링크 대상 읽기와 소스 파일 접근 검증을 마친 경우에만 사용한다.

- [Agent Skills](https://agentskills.io/specification)
- [Codex](https://learn.chatgpt.com/docs/build-skills)
- [Antigravity](https://antigravity.google/docs/skills)
- [Claude Code](https://code.claude.com/docs/en/skills)

