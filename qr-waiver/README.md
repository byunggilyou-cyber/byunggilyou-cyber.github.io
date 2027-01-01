# FLARE DIVE 온라인 면책서류 (독립 페이지)

손님이 만났을 때 QR로 여는 면책서류 페이지입니다. 홈페이지 메뉴에는 넣지 않고, 같은 Cloudflare에 별도 주소로 올립니다.

## 구성
- `index.html` : 화면 전체 (한·영·일, 코스 선택 → 메디컬 → 서류별 체크·서명 → PDF 생성)
- `assets/` : PADI 원본 PDF, 페이지 이미지, `forms.json` (서류 글자·서명 위치)
- `vendor/pdf-lib.min.js` : PDF를 손님 폰에서 만드는 라이브러리 (pdf-lib 1.17.1, MIT)
- `apps-script/Code.gs` : 저장·메일 담당 (padi261547@gmail.com 계정 Apps Script에 이미 배포됨, 참고용 사본)

빌드 과정 없음. 폴더를 그대로 정적 파일로 올리면 됩니다.

## 올리는 방법 (Cloudflare)
1. 이 폴더를 GitHub 저장소의 하위 폴더(예: `waiver/`)나 별도 저장소로 넣습니다.
2. Cloudflare Pages(또는 Workers 정적 자산)에 연결합니다. 빌드 명령 없음, 출력 폴더 = 이 폴더.
3. 주소 예: `waiver.<샵도메인>` 또는 `<샵도메인>/waiver/`. 검색에 안 잡히게 하려면 `<meta name="robots" content="noindex">`를 유지하세요(이미 들어 있지 않으면 추가).
4. 새 주소로 QR을 다시 만듭니다.

## 제출 흐름
- 손님 폰에서 PDF를 만든 뒤 `/api/waiver`(worker/index.js)로 POST. 서버가 확인표와 횟수를 보고 열쇠를 붙여 Apps Script에 전달합니다.
- Apps Script `doPost`가 구글 드라이브 `손님 면책서류/YYYY/YYYYMMDD_이름.pdf`로 저장하고, 손님에게 사본 메일, 10~11세면 사장에게 알림 메일(+79130K 한국어 플립차트)을 보냅니다.
- 화면은 구글에서 열리지 않으므로 "Google Apps Script 사용자가 만든" 문구가 나오지 않습니다.

## 주의
- Apps Script 코드를 고치면 "배포 관리 → 편집 → 새 버전"으로 배포해야 같은 주소가 유지됩니다.
- PADI 서류 문구는 수정 금지(Guide to Teaching).
