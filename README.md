# 플레어다이브 홈페이지 시안 (미리보기)

미리보기 주소: https://byunggilyou-cyber.github.io

- 한국어 시안입니다. 최종 공개 전 미리보기용이라 검색엔진 수집은 막아 두었습니다(`robots.txt`).
- 공석 달력은 견본 데이터(`avail-sample.json`), 면책서류는 저장되지 않는 연습 모드입니다.
- `tools/` 폴더는 시안을 만든 스크립트이며 공개되지 않습니다.
- main에 올리면 1~2분 뒤 위 주소에 자동 반영됩니다. 진행 상황은 저장소 **Actions** 탭에서 볼 수 있습니다.

## AI 상담봇

- 화면: `chat.js` (모든 페이지 오른쪽 아래 "AI 상담" 버튼). 서버: `worker/index.js` (Cloudflare Workers의 `/api/chat`).
- 모델: Claude Haiku 5.5. API 키는 Cloudflare 대시보드 → flaredive → 설정 → 변수 및 비밀에 `ANTHROPIC_API_KEY`(비밀)로만 넣습니다. 코드에는 넣지 않습니다.
- 답변 자료: `worker/knowledge.js`는 홈페이지 본문과 FAQ에서 자동으로 만듭니다. 가격·규정·FAQ를 바꾼 뒤에는 `python3 tools/bot_knowledge.py`를 다시 실행해 함께 올려 주십시오.
- 공석 질문은 공석 달력 자료(`avail-sample.json`)를 읽습니다. 견본 자료일 때는 카카오톡 확인을 안내합니다.
- GitHub Pages 미리보기 주소에서는 상담봇 서버가 없어 "준비 중" 안내만 나옵니다.
