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

- 예약 대화 바로가기 주소: `/ai-booking` (영어 `/en/ai-booking`, 일본어 `/ja/ai-booking`). 누르면 AI 상담 창이 예약 대화로 바로 열립니다. 주소는 `tools/seo.py`의 `FORMS`에 있습니다.

## 예약 관리 앱 (/admin, 유님 전용)

- 주소: `https://(홈페이지 주소)/admin/` → 휴대폰 크롬 메뉴 ⋮ → **홈 화면에 추가** 하면 앱처럼 열립니다.
- 화면: `admin/` 폴더(index.html, admin.js, admin.css). 서버: `worker/index.js`의 `/api/admin/...`.
- 자료는 샵 구글 계정의 캘린더와 '예약 목록' 시트에서 `booking-apps-script/Code.gs`의 `admin_`이 읽어 줍니다. 캘린더는 바꾸지 않습니다.
- 일정마다 '우리 기록'(예약금 방식·금액·Square 결제 링크·결제 확인, 연락 메신저·아이디, 메모)을 같은 스프레드시트의 '관리 기록' 탭에 저장합니다. Square 링크는 저장할 때와 10분 점검 때 결제 여부를 확인합니다.
- 색은 구글 캘린더 일정 색(없으면 캘린더 색)을 씁니다. 예약 캘린더에서 바나나 색이거나 제목이 (가)로 시작하면 가예약입니다. 홈페이지 예약은 바나나 색으로 만들어지고 결제되면 원래 색으로 돌아갑니다.
- '손님' 탭은 손님 데이터베이스 자리입니다. 관리 기록의 '손님 ID'로 방문을 묶어 방문 횟수·지난 투어·대화 메모·사진 폴더를 보여 줄 예정입니다.
- 로그인 비밀번호는 Cloudflare 대시보드 → flaredive → 설정 → 변수 및 비밀에 `ADMIN_PASSWORD`(비밀)로만 넣습니다. 바꾸면 모든 기기에서 로그아웃됩니다. 로그인은 30일 유지됩니다.
- 캘린더는 이름으로 묶습니다: '공석·마감' → 마감·공석, '보트·탱크' → 배 예약, '예약' → 예약, 나머지 → 기타(처음엔 꺼짐).

## 고치는 방법 (검색·공유 설정 포함)

- 페이지 글은 `tools/` 안의 파이썬 파일에서 만듭니다. 고친 뒤 `python3 tools/build.py` → `python3 tools/bot_knowledge.py` 순서로 실행하고 올립니다.
  - 메인·가격·예약·소개·FAQ: `tools/pages_main.py`, 투어: `tools/tours.py`, 칼럼: `tools/columns.py`, 환불·건강·사업자 정보: `tools/policy.py`
  - FAQ 원본: `tools/faq_data.py` (faq.html, 메인 FAQ, 상담봇 자료가 모두 여기서 나옵니다)
  - 검색·공유 설정, 옛 주소 이동 표: `tools/seo.py`
- 주소는 `.html` 없이 씁니다(`/about`, `/tour-fun`). `about.html`처럼 들어오면 정식 주소로 301 이동합니다.
- `/sitemap.xml`, `/rss.xml`, `/llms.txt`는 `worker/site-files.js`(자동 생성)를 Workers가 바로 돌려줍니다.
- 옛 flaredive.com 주소(WordPress·Shopify)는 `worker/index.js`가 새 주소로 301 이동시킵니다.
- 기기 언어 자동 전환: 한국어 주소로 처음 들어온 손님을 `worker/lang.js`가 기기 언어에 맞는 `/en/`, `/ja/` 페이지로 보냅니다(302). 언어 메뉴에서 고른 언어는 쿠키 `fd_lang`에 기억하며, 검색 로봇은 보내지 않습니다.

## flaredive.com 정식 이전하는 날

1. `tools/seo.py`에서 `LAUNCH = True`로 바꾸고, 서치 콘솔·네이버 소유 확인 값을 `VERIFY`에 넣습니다.
2. `python3 tools/build.py && python3 tools/bot_knowledge.py` 실행 후 올립니다.
   - 모든 페이지의 noindex가 빠지고, robots.txt가 검색엔진·AI·카카오톡 봇을 허용하며 sitemap을 알립니다.
   - workers.dev·www 주소로 오면 flaredive.com 같은 경로로 301 이동합니다.
3. Cloudflare에서 flaredive.com을 이 Worker의 사용자 지정 도메인으로 연결합니다.
4. 구글 서치 콘솔·네이버 서치어드바이저에 `https://flaredive.com/sitemap.xml`, `https://flaredive.com/rss.xml`을 제출합니다.
