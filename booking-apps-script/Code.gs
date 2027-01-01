/**
 * 플레어다이브 예약 접수 (샵 구글 계정 padi261547 의 Apps Script)
 *
 * 하는 일
 *  1) 홈페이지 예약 양식(/booking-form)에서 온 예약을 '예약 목록' 시트에 한 줄로 저장합니다.
 *     AI 상담에서 시작한 예약도 같은 양식으로 제출되므로 같은 시트에 쌓입니다(접수 경로 칸으로 구분).
 *  2) 예약 캘린더에 가예약 일정 "(가)이름+인원+코스"를 만듭니다. (공석 달력이 바로 반영)
 *  3) 점검을 통과하면 예약금 Square 결제 링크(상품명은 영문, 예약번호 포함)를 만들어 손님에게 메일로 보냅니다.
 *     확인이 필요한 예약은 유님께 사유와 [승인] 버튼이 담긴 메일을 보내고, 승인하면 그때 링크를 보냅니다.
 *  4) 10분마다 Square에서 결제 여부를 확인해, 결제되면 확정 메일(준비물·코스 안내)을 보내고
 *     캘린더 제목의 "(가)"를 뗍니다. 24시간 안에 결제가 없으면 가예약을 정리하고 손님께 알립니다.
 *     예약 메일의 [이 예약 취소하기]로 취소하면 사유를 고르고, Square로 받은 예약금은 그 자리에서 환불하고, 손님께 안내 메일을 보냅니다.
 *     취소한 일정은 지우지 않고 제목에 '(캔슬)'을 붙여 회색으로 남깁니다(공석 계산은 이런 일정을 셈하지 않습니다).
 *  5) 예약 확인: 예약번호와 이메일이 둘 다 맞을 때만 상태를 돌려주고, 나중에 입력하기로 한 렌탈 사이즈·숙소를 받습니다.
 *  6) 매일 아침: 렌탈 사이즈·숙소가 비어 있으면 접수 다음 날부터 손님께 입력 요청 메일,
 *     투어 7일 전까지도 비어 있으면 유님께 한 번 알립니다.
 *  7) 예약 관리 앱(/admin, 유님 전용): 캘린더 목록·일정·예약 한 건을 읽어 주고, 앱에서 적은 예약금·결제 링크·연락 메신저·메모를
 *     '관리 기록' 탭에 저장합니다. Square 결제 링크는 10분 점검 때 결제 여부를 확인합니다. 캘린더는 바꾸지 않습니다.
 *
 *  8) 새 예약·결제·확정·기한 만료·카톡 연결·면책서류 도착·투어 7일 전 미입력(렌탈 사이즈·숙소)을 유님 텔레그램으로 알립니다. 건강 내용·연락처는 넣지 않습니다.
 *
 * 홈페이지 서버(Cloudflare Worker)만 이 스크립트를 부를 수 있도록, 요청마다 비밀 값(WORKER_KEY)을 확인합니다.
 * 비밀 값과 Square 열쇠는 코드가 아니라 '프로젝트 설정 → 스크립트 속성'에 넣습니다.
 *   WORKER_KEY     : setup()이 자동으로 만듭니다. 실행 로그에 나온 값을 Cloudflare 비밀 값 BOOKING_KEY 에 넣습니다
 *   SQUARE_TOKEN   : Square 개발자 화면에서 발급한 Production 액세스 토큰
 *   APPROVE_SECRET : 승인 버튼 서명용 (setup()이 자동으로 만듭니다)
 *   AVAIL_URL      : 공석 자동 계산 웹 앱 주소 (…/exec)
 *   TELEGRAM_TOKEN : 텔레그램 봇 토큰 (유님이 BotFather에서 받아 직접 입력). 없으면 텔레그램 알림만 보내지 않습니다
 *   TELEGRAM_CHAT  : 알림을 받을 대화방 번호 (telegramConnect()가 자동으로 넣습니다)
 *   IG_TOKEN       : 인스타그램 연결 열쇠 (유님이 Meta 개발자 화면에서 받아 직접 입력). 없으면 인스타그램 게시만 하지 않습니다
 */
var CFG = {
  TZ: 'Asia/Tokyo',
  OWNER_EMAIL: 'padi261547@gmail.com',
  SHOP: '플레어다이브',
  KAKAO: 'https://pf.kakao.com/_zFlZd/chat',
  WHATSAPP: 'https://wa.me/818022206583',
  LINE: 'https://page.line.me/203zwhso',
  SITE: 'https://flaredive.padi261547.workers.dev',   // flaredive.com 이전 후 바꾸기
  WAIVER_URL: 'https://flaredive.padi261547.workers.dev/qr-waiver/',
  DEPOSIT: 20000,
  TEAM_MIN: 4,          // 이 인원 이상은 팀: 예약금을 한국 계좌 원화로 받고 투어 후 돌려 드림
  KRW_DEPOSIT: 50000,   // 팀 예약금 1인당 원화
  HOLD_HOURS: 24,
  SQUARE_LOCATION: '0VH1W8D0QT1M2',
  SQUARE_API: 'https://connect.squareup.com/v2',
  SQUARE_VERSION: '2025-10-16',
  CAL: { scuba: 'padi261547@gmail.com', free: 'd80662fe5a6b37b79ff8f9d48f6f6214c3360a3ba855034347d32cb49eca4c09@group.calendar.google.com' },
  SHEET_NAME: '예약 목록'
};

var COURSES = {
  kerama: { n: '케라마 제도 펀다이빙', cal: 'scuba', word: '펀', need: 'scuba', fixed: 0, min: 1 },
  ow:     { n: 'PADI 오픈워터 다이버', cal: 'scuba', word: '오픈워터', need: 'none', fixed: 2, min: 1 },
  aow:    { n: 'PADI 어드밴스드 오픈워터', cal: 'scuba', word: 'AOW', need: 'scuba', fixed: 2, min: 1 },
  free:   { n: '보트 프리다이빙 종일', cal: 'free', word: '프리', need: 'free', fixed: 0, min: 4 },
  special:{ n: '본섬 특별 투어 (상담)', cal: 'scuba', word: '펀', need: 'aow', fixed: 0, min: 2 }
};
// 영어(/en/)·일본어(/ja/) 페이지에서 온 예약: 손님 메일과 안내를 그 언어로 보냅니다. 유님께 가는 메일은 한국어 그대로.
// 외국어 손님은 4인 이상 팀도 한국 계좌가 아니라 1인 ¥20,000 카드 결제 링크로 받습니다.
var LANG_OK = { en: 1, ja: 1 };
var COURSE_L = {
  kerama: { en: 'Kerama Islands fun diving', ja: '慶良間諸島ファンダイビング' },
  ow: { en: 'PADI Open Water Diver', ja: 'PADIオープンウォーター・ダイバー' },
  aow: { en: 'PADI Advanced Open Water', ja: 'PADIアドバンスド・オープンウォーター' },
  free: { en: 'Boat freediving (full day)', ja: 'ボートフリーダイビング(1日)' },
  special: { en: 'Okinawa main island special tour', ja: '沖縄本島スペシャルツアー' }
};
function L_(lang, o) { return o[lang] || o.ko; }
// 손님 메일 언어 = 손님이 작성한 양식의 언어(유님 12/27). 이름이나 전화번호로 짐작하지 않습니다. AI 대화 예약은 대화한 언어(worker talkLang).
// 12/19~12/27 영어·일본어 양식이 언어를 빠뜨리고 보낸 예약은 그 양식에만 있는 접수 경로 글자로 구분합니다.
var SRC_LANG = { 'Direct': 'en', 'AI chat': 'en', 'Availability calendar': 'en', 'Price estimator': 'en', '直接': 'ja', 'AIチャット': 'ja', '空き状況カレンダー': 'ja', '料金計算': 'ja' };
function pickLang_(lang, src) {
  if (LANG_OK[lang]) return lang;
  return SRC_LANG.hasOwnProperty(String(src || '')) ? SRC_LANG[src] : 'ko';
}
function langOf_(v) {
  var o; try { o = JSON.parse(v['원본'] || '{}') || {}; } catch (x) { o = {}; }
  return pickLang_(o.lang, o.src);
}
// PADI 강습은 예약금이 아니라 교재 대금(¥20,000/인, 등록 후 환불 불가). 팀 원화 예약금도 적용하지 않습니다.
function padi_(cn) { return /^PADI/.test(String(cn || '')); }
function bank_(n, lang, cn) { return n >= CFG.TEAM_MIN && lang === 'ko' && !padi_(cn); }
function depWord_(cn, lang) { return padi_(cn) ? L_(lang, { ko: '교재 대금', en: 'eLearning materials fee', ja: '教材費' }) : L_(lang, { ko: '예약금', en: 'deposit', ja: '予約金' }); }
// 안전 우선 진행 판단과 당일 취소 기준 (유님 12/22). 결제 안내 메일은 짧게, 확정 메일은 full=true로 전체를 씁니다. 칼럼·환불 정책과 같은 문구입니다.
// PADI 강습은 예약금이 아니라 교재 대금이라 예약금 환불 문장을 뺍니다.
function seaText_(lang, cn, full) {
  var a = padi_(cn)
    ? { ko: '투어 진행 여부는 손님의 안전을 최우선으로 판단합니다. 당일 일기 예보와 현장의 실제 바다 상황을 함께 확인하고, 안전하게 진행하기 어렵다고 판단되면 저희가 먼저 일정을 취소합니다.', en: 'We decide whether a tour goes ahead with your safety as the top priority. We check that day\'s forecast together with the actual sea on site, and if we judge that it cannot be done safely, we cancel it ourselves.', ja: 'ツアー実施の可否は、お客様の安全を最優先に判断します。当日の天気予報と現地の実際の海況をあわせて確認し、安全な実施が難しいと判断した場合は、当店から中止をご案内します。' }
    : { ko: '투어 진행 여부는 손님의 안전을 최우선으로 판단합니다. 당일 일기 예보와 현장의 실제 바다 상황을 함께 확인하고, 안전하게 진행하기 어렵다고 판단되면 저희가 먼저 투어를 취소하고 예약금을 전액 환불해 드립니다.', en: 'We decide whether a tour goes ahead with your safety as the top priority. We check that day\'s forecast together with the actual sea on site, and if we judge that it cannot be done safely, we cancel the tour ourselves and refund your full deposit.', ja: 'ツアー実施の可否は、お客様の安全を最優先に判断します。当日の天気予報と現地の実際の海況をあわせて確認し、安全な実施が難しいと判断した場合は、当店からツアーを中止し、予約金を全額返金します。' };
  var b = { ko: '날씨 앱이나 AI의 답변은 넓은 지역의 예보를 바탕으로 하므로 그날 포인트의 실제 바다와 다를 수 있습니다. 예보를 보고 걱정되실 때는 취소를 결정하시기 전에 먼저 문의해 주십시오. 현장 상황과 판단 이유를 설명해 드리겠습니다.', en: 'Weather apps and AI answers are based on forecasts for a wide area, so they can differ from the actual sea at that day\'s dive site. If a forecast worries you, please ask us before you decide to cancel. We will explain the conditions on site and the reasons for our decision.', ja: '天気アプリやAIの回答は広い地域の予報をもとにしているため、当日のポイントの実際の海とは異なることがあります。予報を見てご心配なときは、キャンセルを決める前にまずお問い合わせください。現地の状況と判断の理由をご説明します。' };
  var d = { ko: '투어를 진행하기로 한 날에는 보트와 강사가 이미 준비되어 있습니다. 이때 ⟦개인 판단으로 당일 취소하시면 투어 요금 100%가 청구⟧되니 양해 부탁드립니다.', en: 'On a day we have decided to go ahead, the boat and instructor are already prepared. ⟦If you cancel that day by your own decision, 100% of the tour fee is charged.⟧ Thank you for your understanding.', ja: 'ツアーの実施を決めた日は、ボートとインストラクターの準備がすでに整っています。その際にお客様のご判断で⟦当日キャンセルされた場合は、ツアー料金の100%を申し受けます⟧ので、ご理解をお願いいたします。' };
  return (full ? [a, b, d] : [a, d]).map(function (o) { return L_(lang, o); }).join(lang === 'ja' ? '' : ' ');
}
function padiNote_(cn, lang) { return padi_(cn) ? '<p style="background:#fff6e0;padding:10px 12px;border-radius:8px"><b>' + L_(lang, { ko: '⚠️ 교재 대금 안내', en: '⚠️ About the materials fee', ja: '⚠️ 教材費について' }) + '</b><br>' + L_(lang, { ko: 'PADI 강습은 예약금 대신 1인 ¥20,000의 교재 대금(PADI eLearning)을 받습니다. 결제가 확인되면 교재를 등록해 드리며, ⟦교재 특성상 등록한 뒤에는 환불되지 않습니다.⟧ 등록한 교재는 다른 PADI 샵이나 강사와 강습할 때도 그대로 사용할 수 있습니다.', en: 'For PADI courses we charge a ¥20,000 eLearning materials fee per person instead of a deposit. Once payment is confirmed we register your eLearning, and because of the nature of digital materials ⟦it cannot be refunded after registration.⟧ You can still use it with any other PADI dive shop or instructor.', ja: 'PADIコースでは予約金の代わりに、お一人様¥20,000の教材費(PADI eLearning)をいただきます。お支払い確認後に教材を登録し、デジタル教材の性質上、⟦登録後は返金できません。⟧登録した教材は他のPADIショップ・インストラクターでの講習にもそのままお使いいただけます。' }) + '</p>' : ''; }
function shop_(lang) { return lang === 'ko' ? CFG.SHOP : 'FLARE DIVE'; }
function site_(lang) { return CFG.SITE + (lang === 'ko' ? '' : '/' + lang); }
function courseL_(name, lang) {
  if (lang === 'ko') return name;
  for (var k in COURSES) if (COURSES[k].n === name) return COURSE_L[k][lang];
  return name;
}
function hi_(name, lang) { return L_(lang, { ko: esc_(name) + '님, ', en: 'Dear ' + esc_(name) + ', ', ja: esc_(name) + ' 様、' }); }
function line_(id, course, date, n, lang) {
  return L_(lang, { ko: '<p>예약번호 <b>' + id + '</b><br>' + esc_(course) + ' · ' + date + ' · ' + n + '명</p>',
    en: '<p>Booking number <b>' + id + '</b><br>' + esc_(courseL_(course, lang)) + ' · ' + date + ' · ' + n + (n > 1 ? ' people' : ' person') + '</p>',
    ja: '<p>予約番号 <b>' + id + '</b><br>' + esc_(courseL_(course, lang)) + ' · ' + date + ' · ' + n + '名</p>' });
}
function btn_(url, label) { return '<p><a href="' + url + '" style="display:inline-block;background:#1c244b;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">' + label + '</a></p>'; }

// 건강 사전확인 (PADI 다이버 메디컬 질문서 10346K 기준 요약). 하나라도 해당하면 의사 소견서 필요.
// PADI 강습(오픈워터·어드밴스드)은 만 60세 이상이면 해당 항목이 없어도 소견서 필수, 만 65세까지 (유님 12/22). 펀다이빙은 PADI 기준 그대로.
var MED = { heart: '심장·폐·호흡 질환, 천식, 흉통', diabetes: '당뇨(약·식이 조절)', surgery: '최근 12개월 수술, 눈·귀·부비동 질환이나 수술',
  neuro: '의식 상실·실신·간질·발작·머리 부상·편두통', mental: '정신 건강·중독 치료, 공황, 학습·발달 장애', back: '허리·척추 질환, 탈장, 궤양, 위장 질환(역류·장염·탈수 등)', meds: '처방약 복용(피임약 제외)',
  fitness: '200m 수영·1.6km 걷기가 어렵거나, 최근 12개월 건강 문제로 운동을 못 함', pregnant: '임신 중', smoke: '흡연(만 45세 이상)', chol: '고콜레스테롤(만 45세 이상)', bp: '고혈압(만 45세 이상)', family: '50세 이전 심장 질환 가족력(만 45세 이상)' };
var MED45 = ['smoke', 'chol', 'bp', 'family'];
var AGE = { u45: '만 45세 미만', '45': '만 45~59세', '60': '만 60세 이상' };
var GEAR = { mask: '마스크', snorkel: '스노클', fins: '오리발', boots: '부츠', suit: '웻슈트', bcd: 'BCD', reg: '호흡기', comp: '다이브 컴퓨터', light: '수중 라이트' };
var COLS = ['접수 시각', '예약번호', '접수 경로', '상태', '점검', '확인 사유', '코스', '시작일', '일수', '인원',
  '대표자', '이메일', '전화', '참가자', '렌탈', '숙소', '건강 확인', '요청 사항', '알게 된 경로', '예약금',
  '결제 링크', '주문 ID', '결제 시각', '캘린더 일정 ID', '추가 입력 필요', '미입력 알림', '원본', '확정 메일'];

// ===================== 진입점 =====================
function doPost(e) {
  var req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad_request' }); }
  if (!req || req.key !== prop_('WORKER_KEY')) return out_({ ok: false, error: 'forbidden' });
  try {
    if (req.action === 'submit') return out_(submit_(req.booking || {}));
    if (req.action === 'lookup') return out_(lookup_(req.id, req.email));
    if (req.action === 'update') return out_(update_(req.id, req.email, req.update || {}));
    if (req.action === 'handoff') return out_(handoff_(req.handoff || {}));
    if (req.action === 'pairs') return out_({ ok: true, pairs: pairs_() });
    if (req.action === 'admin') return out_(admin_(req));
    if (req.action === 'waiver') return out_(waiverDone_(req.waiver || {}));
    return out_({ ok: false, error: 'bad_action' });
  } catch (err) {
    MailApp.sendEmail(CFG.OWNER_EMAIL, '[예약 양식 오류] ' + String(err).slice(0, 80), String(err && err.stack || err));
    tg_('[시스템 오류] 예약 접수 처리 중 오류가 났습니다. 자세한 내용은 메일을 확인해 주십시오.');
    return out_({ ok: false, error: 'server' });
  }
}

// 유님 메일의 [승인] 버튼
function doGet(e) {
  var p = (e && e.parameter) || {};
  // 승인·입금 확인도 두 단계입니다: actinfo는 확인 화면에 보일 내용만 돌려주고, go=1(화면의 버튼)이 실제로 처리합니다.
  if (p.a === 'actinfo' && p.id && (p.w === 'approve' || p.w === 'paid') && p.t === sign_(p.w === 'paid' ? 'paid:' + p.id : p.id)) return out_(actInfo_(p.id, p.w));
  if ((p.a === 'approve' || p.a === 'paid') && p.go !== '1') return html_('아직 처리하지 않았습니다. 메일의 버튼을 다시 눌러 주십시오.');
  if (p.a === 'approve' && p.id && p.t === sign_(p.id)) {
    var r = findRow_(p.id);
    if (!r) return html_('예약을 찾지 못했습니다.');
    if (r.v['상태'] !== '확인 필요') return html_('이미 처리된 예약입니다. 현재 상태: ' + r.v['상태']);
    var link = sendPayLink_(r);
    if (+r.v['인원'] >= CFG.TEAM_MIN) return html_(r.v['상태'] === '입금 대기' ? '승인했습니다. 손님께 한국 계좌 입금 안내를 보냈습니다. 입금이 확인되면 [입금 대기] 메일의 확정 버튼을 눌러 주십시오.' : '계좌 정보(KRW_ACCOUNT)가 없어 입금 안내를 보내지 못했습니다.');
    return html_(link ? '승인했습니다. 손님께 결제 링크를 보냈습니다.' : '결제 링크를 만들지 못했습니다. Square 열쇠(SQUARE_TOKEN)를 확인해 주십시오.');
  }
  if (p.a === 'paid' && p.id && p.t === sign_('paid:' + p.id)) {
    var q = findRow_(p.id);
    if (!q) return html_('예약을 찾지 못했습니다.');
    if (q.v['상태'] !== '입금 대기') return html_('입금 대기 상태가 아닙니다. 현재 상태: ' + q.v['상태']);
    confirm_(q, false, '입금 확인 · 예약 확정');
    return html_('입금을 확인했습니다. 예약 ' + p.id + '을(를) 확정하고 손님께 확정 메일을 보냈습니다.');
  }
  // 취소는 두 단계입니다: cancelinfo는 확인 화면에 보일 내용만 돌려주고, cancel(go=1)이 실제로 취소합니다.
  if ((p.a === 'cancelinfo' || p.a === 'cancel') && p.id && p.t === sign_('cancel:' + p.id)) {
    if (p.a === 'cancelinfo') return out_(cancelInfo_(p.id));
    if (p.go !== '1') return html_('취소하지 않았습니다. 메일의 취소 링크를 다시 눌러 주십시오.');
    return html_(cancel_(p.id, p.why, p.refund, p.mail === '1', p.memo));
  }
  // 이미 취소한 예약의 예약금을 나중에 환불할 때 (같은 화면, 같은 서명)
  if (p.a === 'refund' && p.go === '1' && p.id && p.t === sign_('cancel:' + p.id)) return html_(refundLater_(p.id, p.mail === '1'));
  return html_('플레어다이브 예약 접수');
}

function actInfo_(id, w) {
  var r = findRow_(id); if (!r) return { ok: false, msg: '예약을 찾지 못했습니다.' };
  var v = r.v, st = String(v['상태']);
  if (st !== (w === 'paid' ? '입금 대기' : '확인 필요')) return { ok: false, msg: '이미 처리된 예약입니다. 현재 상태: ' + st };
  return { ok: true, name: String(v['대표자']), course: String(v['코스']), date: fmt_(v['시작일']), n: +v['인원'], email: String(v['이메일'] || ''), why: w === 'approve' ? String(v['확인 사유'] || '') : '',
    bank: w === 'approve' && bank_(+v['인원'], langOf_(v), v['코스']) };
}

// ===================== 예약 취소 (유님이 누름) =====================
// g: 손님 메일 첫 문장의 종류
var CANCEL_WHY = {
  guest: { n: '손님 사정', g: 'guest' }, health: { n: '손님 건강 문제', g: 'guest' }, sea: { n: '날씨·바다 상황', g: 'sea' }, few: { n: '최소 인원 미달', g: 'few' },
  shop: { n: '샵 사정', g: 'shop' }, dup: { n: '중복·잘못된 예약', g: 'dup' }, etc: { n: '기타', g: 'etc' }
};
// square: 지금 Square로 실제 환불 / full: 전액 환불한다고 안내만(현금·계좌로 받은 돈은 직접 돌려드림)
var CANCEL_REFUND = { square: 'Square로 전액 환불', full: '전액 환불 안내(직접 환불)', none: '환불 없음', ask: '환불은 따로 연락' };
var CANCEL_TAG = '(캔슬)', CANCEL_TITLE = /취소|캔슬|cancel|중단/i;   // 공석 자동 계산이 건너뛰는 낱말과 같습니다
function stamp_() { return Utilities.formatDate(new Date(), CFG.TZ, 'MM-dd HH:mm'); }
function addLog_(r, line) { setCell_(r, '확인 사유', (r.v['확인 사유'] ? r.v['확인 사유'] + '\n' : '') + line); }
function orderDone_(order) { return !!(order && (order.state === 'COMPLETED' || ((order.tenders || []).length && order.net_amount_due_money && order.net_amount_due_money.amount === 0))); }
function orderPaid_(oid) { var o = oid && square_('get', '/orders/' + oid); return orderDone_(o && o.order); }

// Square로 받은 예약금: 결제마다 아직 환불하지 않은 금액을 셉니다. 처리 중인 환불도 이미 환불한 것으로 봅니다.
// 돌려주는 값: { paid, err, left(환불할 수 있는 엔), done(이미 환불한 엔), pays: [{ id, left, n }] }. 조회에 실패하면 err=true이며 이때는 돈을 움직이지 않습니다.
function sqDeposit_(v) {
  var out = { paid: false, err: false, left: 0, done: 0, pays: [] }, oids = [], id = String(v['예약번호']);
  if (v['주문 ID']) oids.push(String(v['주문 ID']));
  try {   // 앱의 '우리 기록'에 따로 적은 Square 링크로 결제한 경우
    var map = notesMap_();
    Object.keys(map).forEach(function (k) { var n = map[k].v; if (n['예약번호'] === id && n['예약금 방식'] === 'Square' && n['주문 ID'] && oids.indexOf(n['주문 ID']) < 0) oids.push(n['주문 ID']); });
  } catch (x) { Logger.log(x); }
  try {
    oids.forEach(function (oid) {
      var o = square_('get', '/orders/' + oid);
      if (!o || !o.order) { out.err = true; return; }
      if (!orderDone_(o.order)) return;
      (o.order.tenders || []).forEach(function (t) {
        var g = square_('get', '/payments/' + (t.payment_id || t.id)), pay = g && g.payment;
        if (!pay || (pay.amount_money || {}).currency !== 'JPY') { out.err = true; return; }
        if (pay.status !== 'COMPLETED') return;
        out.paid = true;
        var ids = pay.refund_ids || [], used = 0;
        ids.forEach(function (rid) {
          var f = square_('get', '/refunds/' + rid), rf = f && f.refund;
          if (!rf) { out.err = true; return; }
          if (rf.status === 'PENDING' || rf.status === 'COMPLETED') used += rf.amount_money.amount;
        });
        used = Math.max(used, (pay.refunded_money || {}).amount || 0);
        var left = Math.max(0, pay.amount_money.amount - used);
        out.left += left; out.done += used;
        out.pays.push({ id: pay.id, left: left, n: ids.length });
      });
    });
  } catch (x) { Logger.log(x); out.err = true; }
  return out;
}
var SQ_WHY = { INSUFFICIENT_PERMISSIONS_FOR_REFUND: 'Square 열쇠에 환불 권한이 없거나 잔액이 부족합니다', PAYMENT_NOT_REFUNDABLE: '환불할 수 없는 결제입니다(1년이 지난 결제 등)', PAYMENT_NOT_REFUNDABLE_DUE_TO_DISPUTE: '카드사 이의 제기 중인 결제입니다', REFUND_DECLINED: '카드사가 환불을 거절했습니다', REJECTED: 'Square 잔액이 부족해 거절되었습니다', FAILED: '카드사에서 환불에 실패했습니다' };
// 남은 예약금을 처음 결제한 카드로 전액 환불합니다. 스크립트 잠금 안에서만 부릅니다.
// idempotency_key가 결제와 지금까지의 환불 수로 정해지므로, 버튼을 두 번 누르거나 응답이 끊겨도 두 번 환불되지 않습니다.
function sqRefund_(v, dep, whyText) {
  var out = { ok: false, amount: 0, why: '', pending: false }, id = String(v['예약번호']), ids = [];
  if (dep.err) { out.why = 'Square에서 결제 내용을 확인하지 못했습니다'; return out; }
  if (!dep.left) { out.why = '환불할 금액이 없습니다'; return out; }
  for (var i = 0; i < dep.pays.length; i++) {
    var p = dep.pays[i]; if (!p.left) continue;
    var res = null;
    SQ_ERR_ = '';
    try {
      res = square_('post', '/refunds', { idempotency_key: sha_('refund|' + p.id + '|' + p.n + '|' + p.left).slice(0, 43), payment_id: p.id, amount_money: { amount: p.left, currency: 'JPY' }, reason: (id + ' ' + whyText).slice(0, 60) });
    } catch (x) { SQ_ERR_ = 'NETWORK'; Logger.log(x); }
    var rf = res && res.refund;
    if (!rf || (rf.status !== 'PENDING' && rf.status !== 'COMPLETED')) {
      var code = rf ? rf.status : SQ_ERR_;
      out.why = SQ_WHY[code] || (code === 'NETWORK' ? 'Square의 응답을 받지 못했습니다. 화면을 다시 열면 환불되었는지 보입니다' : 'Square 오류 ' + (code || '알 수 없음'));
      break;
    }
    out.amount += rf.amount_money.amount;
    if (rf.status === 'PENDING') { out.pending = true; ids.push(rf.id); }
  }
  if (ids.length) PropertiesService.getScriptProperties().setProperty('refund:' + id, JSON.stringify({ ids: ids, name: String(v['대표자']) }));
  out.ok = !out.why;
  return out;
}
// 10분마다: 처리 중이던 환불이 끝났는지 봅니다. 나중에 실패하면 손님께는 환불했다고 안내된 상태이므로 유님께 바로 알립니다.
function checkRefunds_() {
  var P = PropertiesService.getScriptProperties(), all = P.getProperties();
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('refund:') !== 0) return;
    var o; try { o = JSON.parse(all[k]); } catch (x) { P.deleteProperty(k); return; }
    var id = k.slice(7), wait = false, bad = '';
    o.ids.forEach(function (rid) {
      var f = square_('get', '/refunds/' + rid), st = f && f.refund && f.refund.status;
      if (!st || st === 'PENDING') wait = true; else if (st !== 'COMPLETED') bad = st;
    });
    if (bad) {
      var msg = o.name + '님 예약금 환불이 끝나지 못했습니다(' + (SQ_WHY[bad] || bad) + '). 예약번호 ' + id + '. 취소 화면을 다시 열어 환불하시거나 Square에서 확인해 주십시오.';
      P.deleteProperty(k);
      tg_('[환불 실패] ' + msg);
      MailApp.sendEmail(CFG.OWNER_EMAIL, '[환불 실패] ' + id + ' ' + o.name, msg);
      var r = findRow_(id); if (r) { addLog_(r, '환불 실패: ' + (SQ_WHY[bad] || bad) + ' (' + stamp_() + ')'); try { syncEvent_(r); } catch (x) {} }
    } else if (!wait) { P.deleteProperty(k); tg_('[환불 완료] ' + o.name + '님 예약금 환불이 끝났습니다.\n예약번호 ' + id); }
  });
}
function cancelInfo_(id) {
  var r = findRow_(id); if (!r) return { ok: false, msg: '예약을 찾지 못했습니다.' };
  var v = r.v, st = String(v['상태']), gone = st === '취소' || st === '기한 만료';
  var dep = sqDeposit_(v);
  if (gone && !dep.left) return { ok: false, msg: '이미 정리된 예약입니다. 현재 상태: ' + st + (dep.err ? '. Square 결제는 확인하지 못했습니다.' : dep.done ? '. 예약금 ¥' + num_(dep.done) + '은 이미 환불했습니다.' : '') };
  var start = fmt_(v['시작일']), today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
  return { ok: true, id: id, name: String(v['대표자']), course: String(v['코스']), date: start, n: +v['인원'], status: st, email: String(v['이메일'] || ''), gone: gone,
    paid: st === '확정' || dep.paid, sq: dep.err ? 0 : dep.left, sqDone: dep.done, sqErr: dep.err, padi: padi_(v['코스']), dep: depWord_(v['코스'], 'ko'), left: Math.round((Date.parse(start) - Date.parse(today)) / 864e5),
    whys: Object.keys(CANCEL_WHY).map(function (k) { return [k, CANCEL_WHY[k].n]; }) };
}
// 취소한 일정은 지우지 않고 제목에 (캔슬)을 붙여 회색으로 남깁니다.
function cancelEvent_(r) {
  var ev = getEvent_(r.v); if (!ev) return false;
  var t = String(ev.getTitle()).replace(/^\(가\)/, '');
  ev.setTitle(CANCEL_TITLE.test(t) ? t : CANCEL_TAG + ' ' + t);
  try { ev.setColor(CalendarApp.EventColor.GRAY); } catch (x) {}
  ev.setDescription(descOf_(r.v, memoOf_(ev.getDescription())));
  return true;
}
function mailCancel_(v, why, refund, amount) {
  var to = String(v['이메일'] || '').trim();
  if (!/^\S+@\S+\.\S+$/.test(to)) return '이메일 주소가 없어';
  try { sendCancelMail_(v, why, refund, amount); return ''; } catch (x) { Logger.log(x); return '메일 전송 오류로'; }
}
function mailSaid_(v, mail, bad) {
  return !mail ? ' 손님께 메일은 보내지 않았습니다.' : bad ? ' ' + bad + ' 손님께 안내 메일을 보내지 못했습니다. 직접 연락해 주십시오.' : ' 손님께 안내 메일을 보냈습니다(' + String(v['이메일']).trim() + ').';
}
function cancel_(id, why, refund, mail, memo) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var r = findRow_(id); if (!r) return '예약을 찾지 못했습니다.';
    var v = r.v, st = String(v['상태']), w = CANCEL_WHY.hasOwnProperty(why) ? CANCEL_WHY[why] : null;
    if (st === '취소' || st === '기한 만료') return '이미 정리된 예약입니다. 현재 상태: ' + st;
    if (!w) return '취소 사유를 골라 주십시오. 아직 취소하지 않았습니다.';
    var dep = sqDeposit_(v);
    // 방금 결제했을 수도 있는데 확인이 안 되면 '결제 없음'으로 안내하지 않도록 멈춥니다.
    if (dep.err && st === '결제 대기') return 'Square에서 결제 여부를 확인하지 못해 취소하지 않았습니다. 잠시 후 다시 눌러 주십시오.';
    var paid = st === '확정' || dep.paid;
    if (paid && !CANCEL_REFUND.hasOwnProperty(refund)) return '결제가 확인된 예약입니다. 취소 화면을 다시 열어 환불 방법을 골라 주십시오. 아직 취소하지 않았습니다.';
    memo = String(memo || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    var back = null;
    if (paid && refund === 'square') {
      // 이미 전액 환불된 결제(응답이 끊겼거나 Square에서 직접 환불)는 다시 환불하지 않고 취소와 안내만 합니다.
      back = !dep.err && !dep.left && dep.done ? { ok: true, amount: dep.done, done: true } : sqRefund_(v, dep, 'cancelled');
      if (!back.ok) {
        if (back.amount) addLog_(r, 'Square 일부 환불: ¥' + num_(back.amount) + ' (' + stamp_() + ')');
        return '환불하지 못해 예약도 취소하지 않았습니다. ' + back.why + '.' + (back.amount ? ' 다만 ¥' + num_(back.amount) + '은 이미 환불되었습니다.' : '') + ' 환불 없이 먼저 취소하시려면 "나중에 정하고 따로 연락"을 골라 주십시오.';
      }
    }
    setCell_(r, '상태', '취소');
    try { dropLink_(id); } catch (x) { Logger.log(x); }
    var bad = mail ? mailCancel_(v, w.g, paid ? refund : '', back && back.amount) : '';
    var log = '취소: ' + w.n + (memo ? ' - ' + memo : '') + (paid ? ', ' + CANCEL_REFUND[refund] + (back ? ' ¥' + num_(back.amount) : '') : ', 결제 전') + (mail && !bad ? ', 안내 메일 보냄' : ', 안내 메일 없음') + ' (' + stamp_() + ')';
    addLog_(r, log);
    var evNote = ' 캘린더 일정은 제목에 ' + CANCEL_TAG + '을 붙여 남겨 두었습니다.';
    try { if (!cancelEvent_(r)) evNote = ' 캘린더에서 이 예약 일정을 찾지 못했습니다.'; } catch (x) { Logger.log(x); evNote = ' 캘린더 제목은 바꾸지 못했으니 직접 "캔슬"을 붙여 주십시오.'; }
    var money = back ? ' ¥' + num_(back.amount) + (back.done ? '은 이미 환불되어 있어 다시 환불하지 않았습니다.' : '을 결제한 카드로 환불했습니다.') + (back.pending ? ' Square가 처리하는 중이며 끝나면 텔레그램으로 알려 드립니다.' : '') : paid && refund === 'full' ? ' 환불은 직접 처리해 주십시오.' : '';
    tg_('[예약 취소] ' + tgLine_(v) + '\n' + '사유 ' + w.n + (paid ? '\n' + CANCEL_REFUND[refund] + (back ? ' ¥' + num_(back.amount) : '') : ''));
    return '예약 ' + id + '을(를) 취소했습니다.' + money + evNote + mailSaid_(v, mail, bad);
  } finally { lock.releaseLock(); }
}
// 이미 취소(또는 기한 만료)한 예약의 남은 예약금을 환불합니다.
function refundLater_(id, mail) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var r = findRow_(id); if (!r) return '예약을 찾지 못했습니다.';
    var v = r.v, st = String(v['상태']);
    if (st !== '취소' && st !== '기한 만료') return '아직 취소하지 않은 예약입니다. 취소 화면에서 취소와 환불을 함께 해 주십시오.';
    var back = sqRefund_(v, sqDeposit_(v), 'refund after cancellation');
    if (back.amount) addLog_(r, 'Square 환불: ¥' + num_(back.amount) + ' (' + stamp_() + ')');
    if (!back.ok) return '환불하지 못했습니다. ' + back.why + '.' + (back.amount ? ' 다만 ¥' + num_(back.amount) + '은 환불되었습니다.' : '');
    try { syncEvent_(r); } catch (x) { Logger.log(x); }
    var bad = mail ? mailCancel_(v, 'refund', 'square', back.amount) : '';
    tg_('[예약금 환불] ' + tgLine_(v) + '\nSquare로 ¥' + num_(back.amount) + ' 환불');
    return '¥' + num_(back.amount) + '을 결제한 카드로 환불했습니다.' + (back.pending ? ' Square가 처리하는 중이며 끝나면 텔레그램으로 알려 드립니다.' : '') + mailSaid_(v, mail, bad);
  } finally { lock.releaseLock(); }
}
// refund가 비어 있으면 결제 전 예약입니다. amount: Square로 실제 환불한 엔
function sendCancelMail_(v, why, refund, amount) {
  var lang = langOf_(v), cn = v['코스'], dw = depWord_(cn, lang), amt = amount ? '¥' + num_(amount) : tgMoney_(v['예약금']).replace(/ \(.*$/, ''), pol = site_(lang) + '/refund';
  var top = {
    guest: { ko: '요청하신 대로 아래 예약을 취소했습니다.', en: 'as you requested, we have cancelled the booking below.', ja: 'ご依頼のとおり、下記のご予約をキャンセルしました。' },
    sea: { ko: '날씨와 바다 상황을 확인한 결과, 안전하게 진행하기 어렵다고 판단해 아래 예약을 취소했습니다. 기다려 주셨는데 안내해 드리지 못해 죄송합니다.', en: 'after checking the weather and sea conditions, we judged that it cannot go ahead safely and have cancelled the booking below. We are sorry that we cannot take you diving this time.', ja: '天候と海況を確認した結果、安全な実施が難しいと判断し、下記のご予約を中止とさせていただきました。楽しみにしていただいたところ、ご案内できず申し訳ございません。' },
    shop: { ko: '저희 사정으로 아래 예약을 진행하기 어려워 취소했습니다. 불편을 드려 죄송합니다.', en: 'we are unable to run the booking below for reasons on our side and have cancelled it. We apologise for the inconvenience.', ja: '当店の都合により下記のご予約の実施が難しくなり、キャンセルとさせていただきました。ご迷惑をおかけし申し訳ございません。' },
    few: { ko: '최소 진행 인원이 모이지 않아 아래 예약을 취소했습니다. 안내해 드리지 못해 죄송합니다.', en: 'the minimum number of participants was not reached, so we have cancelled the booking below. We are sorry that we cannot take you diving this time.', ja: '最少催行人数に達しなかったため、下記のご予約をキャンセルとさせていただきました。ご案内できず申し訳ございません。' },
    dup: { ko: '중복되거나 잘못 접수된 아래 예약을 취소했습니다. 다른 예약에는 영향이 없습니다.', en: 'we have cancelled the booking below because it was a duplicate or was entered by mistake. Any other booking you have is not affected.', ja: '重複または誤って受け付けた下記のご予約をキャンセルしました。ほかのご予約には影響ありません。' },
    etc: { ko: '아래 예약을 취소했습니다.', en: 'we have cancelled the booking below.', ja: '下記のご予約をキャンセルしました。' },
    refund: { ko: '취소하신 아래 예약의 환불을 안내해 드립니다.', en: 'this is about the refund for your cancelled booking below.', ja: 'キャンセルとなった下記のご予約の返金についてご案内いたします。' }
  }[why];
  var money = !refund ? { ko: '결제하신 금액이 없으므로 따로 하실 일은 없습니다. ⟦이전에 받으신 결제·입금 안내로는 결제하지 말아 주십시오.⟧', en: 'You have not been charged, so there is nothing you need to do. ⟦Please do not pay using any payment link we sent earlier.⟧', ja: 'お支払いは発生していませんので、お手続きは不要です。⟦以前お送りした決済リンクからはお支払いにならないようお願いいたします。⟧' }
    : refund === 'square' ? { ko: '💳 ⟦' + dw + ' ' + amt + '을 결제하신 카드로 전액 환불 처리했습니다.⟧ 카드사에 따라 반영까지 10영업일 정도 걸릴 수 있습니다.', en: '💳 ⟦We have refunded your ' + dw + ' of ' + amt + ' in full to the card you paid with.⟧ It can take about 10 business days to appear, depending on your card company.', ja: '💳 ⟦' + dw + ' ' + amt + 'を、お支払いのカードへ全額返金する手続きをいたしました。⟧カード会社により、反映まで10営業日ほどかかることがあります。' }
    : refund === 'full' ? { ko: '💳 ⟦' + dw + ' ' + amt + '은 전액 환불해 드립니다.⟧ 카드로 결제하신 경우 카드사에 따라 반영까지 며칠 걸릴 수 있습니다.', en: '💳 ⟦We will refund your ' + dw + ' of ' + amt + ' in full.⟧ If you paid by card, it can take several days to appear, depending on your card company.', ja: '💳 ⟦' + dw + ' ' + amt + 'は全額返金いたします。⟧カードでお支払いの場合、カード会社により反映まで数日かかることがあります。' }
    : refund === 'none' ? { ko: '💳 ⟦' + dw + ' ' + amt + '은 환불되지 않습니다.⟧ 기준은 <a href="' + pol + '">환불 정책</a>에서 확인하실 수 있습니다.', en: '💳 ⟦Your ' + dw + ' of ' + amt + ' is not refundable.⟧ You can read the terms in our <a href="' + pol + '">refund policy</a>.', ja: '💳 ⟦' + dw + ' ' + amt + 'は返金の対象外となります。⟧基準は<a href="' + pol + '">キャンセルポリシー</a>をご確認ください。' }
    : { ko: '💳 결제하신 ' + dw + ' ' + amt + '의 환불 여부는 확인한 뒤 따로 연락드리겠습니다.', en: '💳 We will check the refund of your ' + dw + ' (' + amt + ') and contact you separately.', ja: '💳 お支払いいただいた' + dw + ' ' + amt + 'の返金については、確認のうえ別途ご連絡いたします。' };
  MailApp.sendEmail({ to: v['이메일'], name: shop_(lang), replyTo: CFG.OWNER_EMAIL, subject: '[' + shop_(lang) + '] ' + L_(lang, why === 'refund' ? { ko: '환불 안내 ', en: 'Refund ', ja: '返金のご案内 ' } : { ko: '예약 취소 안내 ', en: 'Booking cancelled ', ja: 'ご予約キャンセルのお知らせ ' }) + v['예약번호'],
    htmlBody: wrap_('<p>' + hi_(v['대표자'], lang) + L_(lang, top) + '</p>' + line_(v['예약번호'], cn, fmt_(v['시작일']), +v['인원'], lang) + '<p>' + L_(lang, money) + '</p>' +
      '<p>' + L_(lang, { ko: '다른 날짜로 다시 예약하시거나 궁금하신 점이 있으면 이 메일에 답장하시거나 카카오톡으로 문의해 주십시오.', en: 'To book another date, or if you have any questions, please reply to this email or message us on WhatsApp.', ja: '別の日程でのご予約やご不明な点は、このメールへの返信またはLINEでお問い合わせください。' }) + '</p>', lang) });
}

// ===================== AI 상담 → 카카오톡 연결 =====================
// 손님이 AI 상담 창에서 "카카오톡으로 강사에게 문의"를 누르면, 누가 무엇을 물었는지 시트와 메일로 먼저 남깁니다.
function handoff_(h) {
  var code = String(h.code || '').slice(0, 20), name = String(h.name || '').trim().slice(0, 40);
  var bid = String(h.bookingId || '').trim().toUpperCase();
  if (!/^C-\d{4}-[A-Z0-9]{4}$/.test(code) || !name) return { ok: false, error: 'bad_request' };
  if (!dayCap_('상담 연결', 60)) return { ok: false, error: 'busy' };
  var info = '';
  if (/^FD-\d{6}-[A-Z0-9]{4}$/.test(bid)) {
    var r = findRow_(bid);
    info = r ? [r.v['상태'], r.v['코스'], fmt_(r.v['시작일']), r.v['인원'] + '명', '대표자 ' + r.v['대표자'], r.v['전화']].join(' · ') : '예약번호를 찾지 못함';
  }
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID')), sh = ss.getSheetByName('상담 연결');
  if (!sh) { sh = ss.insertSheet('상담 연결'); sh.appendRow(['시각', '상담번호', '이름', '예약번호', '예약 정보', '문의 요약', '대화 내용']); sh.setFrozenRows(1); }
  var summary = String(h.summary || '').slice(0, 1500), log = String(h.transcript || '').slice(0, 20000);
  sh.appendRow([new Date(), code, name, bid, info, summary, log].map(cell_));
  MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: '[카톡 연결] ' + code + ' ' + name + (bid ? ' / ' + bid : ''),
    htmlBody: wrap_('<p>AI 상담 중인 손님이 카카오톡으로 강사 연결을 요청했습니다. 카카오톡 첫 메시지에 상담번호 <b>' + code + '</b>가 들어 있습니다.</p>' +
      '<p><b>이름</b> ' + esc_(name) + (bid ? '<br><b>예약번호</b> ' + esc_(bid) + '<br><b>예약 정보</b> ' + esc_(info) : '<br>(예약번호 없음)') + '</p>' +
      '<p><b>문의 요약</b><br>' + esc_(summary).replace(/\n/g, '<br>') + '</p>' +
      '<details><summary>대화 전체</summary><pre style="white-space:pre-wrap;font:inherit">' + esc_(log) + '</pre></details>') });
  tg_('[카톡 연결] ' + name + '\n상담번호 ' + code + (bid ? '\n예약번호 ' + bid : '') + '\nAI 상담 중 카카오톡 문의를 요청했습니다. 요약은 메일에 있습니다.');
  return { ok: true, info: info ? true : false };
}

// 하루에 받는 수의 한도. 자동 프로그램이 가짜 접수를 쏟아부어도 메일 발송 한도와 캘린더가 차지 않게 막습니다. 처음 넘었을 때 한 번만 알립니다.
function dayCap_(name, max) {
  var P = PropertiesService.getScriptProperties(), k = 'CAP_' + name, today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd'), o = {};
  try { o = JSON.parse(P.getProperty(k) || '{}'); } catch (x) {}
  if (o.d !== today) o = { d: today, n: 0 };
  o.n++;
  if (o.n <= max + 1) P.setProperty(k, JSON.stringify(o));
  if (o.n === max + 1) tg_('[주의] 오늘 ' + name + '이(가) ' + max + '건을 넘어 잠시 멈췄습니다. 가짜 접수일 수 있으니 예약 시트를 확인해 주십시오. 내일 자동으로 다시 받습니다.');
  return o.n <= max;
}

// ===================== 접수 =====================
function submit_(b) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var c = COURSES[b.course];
    var lang = pickLang_(b.lang, b.src);
    if (!c) return { ok: false, error: L_(lang, { ko: '코스를 다시 골라 주십시오.', en: 'Please choose the course again.', ja: 'コースをもう一度お選びください。' }) };
    var errs = [], reasons = [];
    var n = Math.max(1, Math.min(8, parseInt(b.n, 10) || 0));
    var days = c.fixed || Math.max(1, Math.min(10, parseInt(b.days, 10) || 1));
    var start = String(b.date || '');
    var people = (b.people || []).slice(0, n);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start)) errs.push('시작일');
    if (!/^\S+@\S+\.\S+$/.test(b.email || '')) errs.push('이메일');
    if (!b.name || !b.phone) errs.push('대표자 이름·전화');
    else { var ph = String(b.phone).replace(/[^0-9]/g, ''); if (ph.length < 9 || ph.length > 15 || /^(\d)\1+$/.test(ph.slice(-8))) errs.push('전화번호 형식'); }
    if (people.length !== n) errs.push('참가자 ' + n + '명 정보');
    var blocks = [];
    people.forEach(function (p, i) { personCheck_(p, i, b.course, n, errs, reasons, blocks, start); });
    if (!b.hotel) errs.push('숙소 (모르면 "나중에 입력")');
    if (b.hotel === 'other' && !String(b.hotelOther || '').trim()) errs.push('숙소 이름');
    if (!b.agree) errs.push('환불 정책·개인정보 처리방침 동의');
    if (padi_(c.n) && !b.padiAgree) errs.push('PADI 교재 대금 환불 불가 확인');
    if (errs.length) return { ok: false, error: L_(lang, { ko: '다음 항목을 확인해 주십시오: ' + errs.join(', '),
      en: 'Some required details are missing (' + errs.length + '). Please check every participant and try again.',
      ja: '未入力の項目があります(' + errs.length + '件)。参加者ごとの入力をご確認ください。' }), missing: errs };
    if (blocks.length) return { ok: false, error: lang === 'ko' ? blocks.join(' ') : blocks.map(function (x) { return blockL_(x, lang); }).join(' ') };

    var today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
    if (start <= addDays_(today, 1)) return { ok: false, error: L_(lang, { ko: '투어 전날과 당일 예약은 받지 않습니다. 카카오톡으로 문의해 주십시오.',
      en: 'We cannot take online bookings for today or tomorrow. Please message us on WhatsApp.', ja: '前日・当日のご予約はオンラインでは受け付けていません。LINEでお問い合わせください。' }) };
    if (n < c.min) return { ok: false, error: L_(lang, { ko: c.n + '은 ' + c.min + '명부터 진행합니다.',
      en: courseL_(c.n, 'en') + ' needs at least ' + c.min + ' people.', ja: courseL_(c.n, 'ja') + 'は' + c.min + '名様から催行します。' }) };

    if (b.hotel === 'other' && !b.selfMeet) reasons.push('픽업 범위 밖 숙소 (' + (b.hotelOther || '미기재') + ')');
    if (b.course === 'special') reasons.push('본섬 특별 투어: 지역·일정 상담 필요');

    if (!dayCap_('예약 접수', 40)) return { ok: false, error: L_(lang, { ko: '오늘은 온라인 접수가 몰려 잠시 멈췄습니다. 카카오톡으로 문의해 주십시오.', en: 'Online booking is paused for today because of unusually high volume. Please message us on WhatsApp.', ja: '本日はアクセス集中のためオンライン受付を一時停止しています。LINEでお問い合わせください。' }) };
    // 공석 확인 (공석 자동 계산 웹 앱 자료와 같은 기준)
    var av = availability_();
    for (var d = 0; d < days; d++) {
      var day = av[addDays_(start, d)];
      var key = b.course === 'free' ? 'free' : (c.fixed ? (d === 0 ? 'courseStart' : 'course') : 'fun');
      var st = day ? day[key] : 'ask';
      if (st === 'closed') return { ok: false, error: L_(lang, { ko: addDays_(start, d) + '은(는) 마감입니다. 공석 달력에서 다른 날짜를 골라 주십시오.',
        en: addDays_(start, d) + ' is fully booked. Please choose another date on the availability calendar.', ja: addDays_(start, d) + 'は満席です。空き状況カレンダーで別の日をお選びください。' }) };
      if (st === 'ask' || !st) { reasons.push(addDays_(start, d) + ' 공석 확인 필요'); }
    }

    var id = newId_();
    var status = reasons.length ? '확인 필요' : '결제 대기';
    var sh = sheet_();
    var row = {
      '접수 시각': new Date(), '예약번호': id, '접수 경로': (lang === 'ko' ? '' : '[' + lang.toUpperCase() + '] ') + String(b.src || '직접').slice(0, 30), '상태': status,
      '점검': reasons.length ? '확인 필요' : '통과', '확인 사유': reasons.join('\n'), '코스': c.n, '시작일': start,
      '일수': days, '인원': n, '대표자': b.name, '이메일': b.email, '전화': b.phone,
      '참가자': people.map(personText_).join('\n'), '렌탈': people.map(rentText_).join('\n'),
      '숙소': hotelText_(b), '건강 확인': people.map(medText_).join('\n'), '요청 사항': b.note || '',
      '알게 된 경로': b.ref || '', '예약금': depText_(n, lang, c.n), '결제 링크': '', '주문 ID': '', '결제 시각': '', '캘린더 일정 ID': '',
      '추가 입력 필요': missingText_(people, b), '미입력 알림': '', '원본': JSON.stringify({ src: String(b.src || ''), people: people, hotel: b.hotel, hotelOther: b.hotelOther || '', selfMeet: !!b.selfMeet, lang: lang, pair: b.course === 'ow' && n === 1 && b.pair === true })
    };
    sh.appendRow(HEAD_.map(function (k) { return row[k] === undefined ? '' : cell_(row[k]); }));
    var r = findRow_(id);
    setCell_(r, '캘린더 일정 ID', makeEvent_(b, c, start, days, n, id, row));

    MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: (reasons.length ? '[예약 확인 필요] ' : '[새 예약] ') + id + ' ' + b.name + ' ' + n + '명 ' + c.n + ' ' + start,
      htmlBody: ownerMail_(row, id) });
    var payUrl = '';
    if (!reasons.length) payUrl = sendPayLink_(findRow_(id), true);   // 접수 안내와 결제 안내를 한 통으로 보냅니다 (유님 12/29)
    if (bank_(n, lang, c.n) && !reasons.length) status = findRow_(id).v['상태'];
    else if (!payUrl) MailApp.sendEmail({ to: b.email, name: shop_(lang), replyTo: CFG.OWNER_EMAIL, subject: '[' + shop_(lang) + '] ' + L_(lang, { ko: '예약 접수 ', en: 'Booking received ', ja: 'ご予約受付 ' }) + id,
      htmlBody: wrap_('<p>' + hi_(b.name, lang) + L_(lang, { ko: '예약을 접수했습니다.', en: 'we have received your booking.', ja: 'ご予約を受け付けました。' }) + '</p>' + line_(id, c.n, start, n, lang) +
        L_(lang, { ko: '<p>강사가 내용을 확인한 뒤 ' + (bank_(n, lang, c.n) ? '예약금 입금 안내를' : depWord_(c.n, 'ko') + ' 결제 링크를') + ' 메일로 보내 드립니다. 투어 중에는 답변이 오후 늦게 갈 수 있습니다. ⏰ ⟦안내 메일을 받은 때부터 24시간 안에 ' + (bank_(n, lang, c.n) ? '입금' : '결제') + '⟧하시면 예약이 확정됩니다.</p>',
            en: '<p>The instructor will check the details and then email you the ' + depWord_(c.n, 'en') + ' payment link. During tours, replies may come late in the afternoon. ⏰ ⟦Pay within 24 hours of receiving that email⟧ to confirm your booking.</p>',
            ja: '<p>インストラクターが内容を確認したあと、' + depWord_(c.n, 'ja') + 'の決済リンクをメールでお送りします。ツアー中は返信が夕方になることがあります。⏰ ⟦案内メールを受け取ってから24時間以内にお支払い⟧いただくとご予約が確定します。</p>' }) +
        padiNote_(c.n, lang) + (people.some(needDoctor_) ? L_(lang, { ko: '<p>🩺 ⟦의사 소견서가 필요한 참가자가 있습니다.⟧ 건강 질문서를 병원에 가져가 다이빙 가능 소견을 받아 투어 당일 반드시 지참해 주십시오. 소견서는 한국어·일본어·영어로 받으시고, 그 밖의 언어는 PADI 메디컬 양식에 받아 주십시오. ⟦소견서가 없으면 당일 참가하실 수 없습니다.⟧ <a href="' + site_(lang) + '/health">다이버 건강 체크리스트</a></p>',
          en: '<p>🩺 ⟦At least one participant needs a doctor\'s clearance.⟧ Please take the medical questionnaire to a doctor and be sure to bring the signed form on the tour day. It must be in Korean, Japanese or English; for any other language, please have the PADI medical form signed. ⟦Without it, you cannot take part on the day.⟧ <a href="' + site_(lang) + '/health">Diver health checklist</a></p>',
          ja: '<p>🩺 ⟦医師の診断書が必要な参加者がいます。⟧病歴診断書を医療機関にお持ちいただき、ダイビング可の署名を受けてツアー当日に必ずご持参ください。診断書は日本語・韓国語・英語のものに限り、その他の言語の場合はPADIの病歴診断書の書式で受けてください。⟦お持ちでない場合、当日ご参加いただけません。⟧<a href="' + site_(lang) + '/health">ダイバー健康チェックリスト</a></p>' }) : ''), lang) });
    tg_((reasons.length ? '[새 예약 · 확인 필요] ' : '[새 예약] ') + tgLine_(findRow_(id).v) + '\n' +
      (reasons.length ? '확인하실 내용이 있습니다. 메일에서 내용을 보시고 승인해 주십시오.'
        : bank_(n, lang, c.n) ? (status === '입금 대기' ? '팀 예약금 입금 안내를 보냈습니다. 입금을 확인하신 뒤 [입금 대기] 메일의 버튼을 눌러 주십시오.' : '계좌 정보가 없어 입금 안내를 보내지 못했습니다. 메일을 확인해 주십시오.')
        : payUrl ? '결제 링크를 보냈습니다. 결제를 기다리는 중입니다.' : '결제 링크를 만들지 못했습니다. 예약을 확인해 주십시오.'));
    return { ok: true, id: id, status: status, payUrl: payUrl, team: bank_(n, lang, c.n), depositText: depText_(n, lang, c.n), reasons: reasons.length ? reasons.length : 0 };
  } finally { lock.releaseLock(); }
}

// ===================== 결제 링크 =====================
function num_(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

function depText_(n, lang, cn) { return bank_(n, lang || 'ko', cn) ? '₩' + num_(CFG.KRW_DEPOSIT * n) + ' (한국 계좌, 투어 후 반환)' : CFG.DEPOSIT * n; }
// 팀(4인 이상): Square 대신 한국 계좌 원화 예약금 안내. 계좌는 스크립트 속성 KRW_ACCOUNT(유님이 직접 입력)에서 읽습니다.
function sendBankInfo_(r) {
  var v = r.v, n = +v['인원'], krw = CFG.KRW_DEPOSIT * n, acct = prop_('KRW_ACCOUNT');
  if (!acct) {
    MailApp.sendEmail(CFG.OWNER_EMAIL, '[계좌 정보 없음] ' + v['예약번호'] + ' 팀 예약금 안내를 보내지 못했습니다',
      'Apps Script 프로젝트 설정 > 스크립트 속성에 KRW_ACCOUNT(은행·계좌번호·예금주)를 넣은 뒤, 예약 메일의 [승인] 버튼을 다시 눌러 주십시오.');
    setCell_(r, '상태', '확인 필요');
    return '';
  }
  var payer = v['예약번호'].slice(-4) + ' ' + v['대표자'];
  setCell_(r, '상태', '입금 대기');
  PropertiesService.getScriptProperties().setProperty('link:' + v['예약번호'], JSON.stringify({ at: Date.now(), bank: true }));
  MailApp.sendEmail({ to: v['이메일'], name: CFG.SHOP, replyTo: CFG.OWNER_EMAIL, subject: '[' + CFG.SHOP + '] 팀 예약금 입금 안내 ' + v['예약번호'],
    htmlBody: wrap_('<p>' + esc_(v['대표자']) + '님, 예약 내용을 확인했습니다.</p><p>예약번호 <b>' + v['예약번호'] + '</b><br>' + esc_(v['코스']) + ' · ' + fmt_(v['시작일']) + ' · ' + n + '명</p>' +
      '<p>4인 이상 팀은 예약금을 한국 계좌로 받습니다. 아래 계좌로 <b>' + num_(krw) + '원</b>(' + n + '명 × 50,000원)을 ⏰ ⟦' + CFG.HOLD_HOURS + '시간 안에 입금⟧해 주십시오. 입금이 확인되면 예약이 확정됩니다.</p>' +
      '<p style="background:#f4f7f8;padding:12px 14px;border-radius:8px">' + esc_(acct).replace(/\n/g, '<br>') + '<br>입금자명: <b>' + esc_(payer) + '</b></p>' +
      '<p>투어 요금은 다이빙을 마친 뒤 엔화로 전액 결제해 주십시오. 예약금은 투어가 끝나면 입금하신 한국 계좌로 그대로 돌려 드립니다. 다른 계좌로 받으시려면 알려 주십시오.</p>' +
      '<p style="color:#666;font-size:13px">⟦' + CFG.HOLD_HOURS + '시간 안에 입금이 확인되지 않으면 가예약이 취소됩니다.⟧ 취소와 환불 기준은 홈페이지 환불 정책을 따릅니다.</p><p>' + seaText_('ko', v['코스']) + '</p>') });
  MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: '[입금 대기] ' + v['예약번호'] + ' ' + v['대표자'] + ' ' + n + '명 ' + num_(krw) + '원',
    htmlBody: wrap_('<p>팀 예약금 입금 안내를 보냈습니다. 입금자명 <b>' + esc_(payer) + '</b>, 금액 <b>' + num_(krw) + '원</b>.</p>' +
      '<p>은행 앱에서 입금을 확인하신 뒤 아래 버튼을 눌러 주십시오. 손님께 확정 메일과 면책서류 링크가 갑니다.</p>' +
      '<p><a href="' + actUrl_() + '?a=paid&id=' + v['예약번호'] + '&t=' + sign_('paid:' + v['예약번호']) + '" style="display:inline-block;background:#1c244b;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">입금 확인, 예약 확정하기</a></p>') });
  return '';
}
// 스퀘어 결제 화면의 상품명. 손님 언어와 관계없이 항상 영문입니다(유님 12/27). 대표자 이름은 payment_note에만 남기고, 예약번호는 상품명에도 둡니다.
// 펀다이빙은 당일 다른 지역으로 갈 수도 있어 지역 이름을 넣지 않습니다. 예) Booking deposit - Fun diving, 2 people (FD-261227-ABCD)
function payName_(v) {
  var cn = v['코스'], n = +v['인원'], c = courseOf_(cn), en = !c ? 'Okinawa diving tour' : c.word === '펀' ? 'Fun diving' : courseL_(cn, 'en');
  return (padi_(cn) ? 'PADI eLearning materials fee' : 'Booking deposit') + ' - ' + en + ', ' + n + (n > 1 ? ' people' : ' person') + ' (' + v['예약번호'] + ')';
}
// first: 접수하자마자 보내는 경우(접수 안내를 겸함). 유님이 승인한 뒤 보낼 때는 비웁니다.
function sendPayLink_(r, first) {
  var v = r.v, n = +v['인원'], amount = CFG.DEPOSIT * n, lang = langOf_(v), cn = v['코스'], dw = depWord_(cn, lang);
  if (bank_(n, lang, cn)) return sendBankInfo_(r);
  var res = square_('post', '/online-checkout/payment-links', {
    idempotency_key: v['예약번호'] + '-' + Date.now(),
    quick_pay: { name: payName_(v), price_money: { amount: amount, currency: 'JPY' }, location_id: CFG.SQUARE_LOCATION },
    payment_note: v['예약번호'] + ' ' + v['대표자'] + ' ' + v['코스'] + ' ' + fmt_(v['시작일']),
    pre_populated_data: { buyer_email: v['이메일'] }
  });
  if (!res || !res.payment_link) return '';
  var url = res.payment_link.url;
  setCell_(r, '결제 링크', url); setCell_(r, '주문 ID', res.payment_link.order_id); setCell_(r, '상태', '결제 대기');
  // 결제 기한은 링크를 보낸 때부터 계산하고, 기한이 지나면 이 링크를 지워 결제할 수 없게 합니다.
  PropertiesService.getScriptProperties().setProperty('link:' + v['예약번호'], JSON.stringify({ id: res.payment_link.id, at: Date.now() }));
  if (lang !== 'ko') {
    MailApp.sendEmail({ to: v['이메일'], name: shop_(lang), replyTo: CFG.OWNER_EMAIL, subject: '[' + shop_(lang) + '] ' + (first ? L_(lang, { en: 'Booking received: ', ja: 'ご予約受付・' }) : '') + (padi_(cn) ? L_(lang, { en: 'Materials fee payment ', ja: '教材費のお支払い ' }) : L_(lang, { en: 'Deposit payment ', ja: '予約金のお支払い ' })) + v['예약번호'],
      htmlBody: wrap_('<p>' + hi_(v['대표자'], lang) + (first ? L_(lang, { en: 'we have received your booking.', ja: 'ご予約を受け付けました。' }) : L_(lang, { en: 'we have checked your booking.', ja: 'ご予約内容を確認しました。' })) + '</p>' + line_(v['예약번호'], v['코스'], fmt_(v['시작일']), n, lang) +
        L_(lang, { en: '<p>Please pay the ' + dw + ' of <b>¥' + num_(amount) + '</b> (' + n + ' × ¥20,000) at the link below to confirm your booking. ⏰ ⟦If we do not receive payment within ' + CFG.HOLD_HOURS + ' hours, the provisional booking is cancelled.⟧' + (n >= CFG.TEAM_MIN ? ' The rest of the tour fee is paid in yen after diving.' : '') + '</p>',
          ja: '<p>下のリンクから' + dw + ' <b>¥' + num_(amount) + '</b>(' + n + '名 × ¥20,000)をお支払いいただくと、ご予約が確定します。⏰ ⟦' + CFG.HOLD_HOURS + '時間以内にお支払いがない場合、仮予約はキャンセルとなります。⟧' + (n >= CFG.TEAM_MIN ? '残りのツアー料金はダイビング後に日本円でお支払いください。' : '') + '</p>' }) +
        padiNote_(cn, lang) + btn_(url, L_(lang, { en: 'Pay the ' + dw, ja: dw + 'を支払う' })) +
        L_(lang, { en: '<p style="color:#666;font-size:13px">The card holder does not need to match the booking name; we match payments by booking number. Refunds follow the refund policy on our website.</p>',
          ja: '<p style="color:#666;font-size:13px">カード名義がご予約者と異なっても問題ありません。予約番号で確認します。返金はホームページのキャンセルポリシーに従います。</p>' }) + '<p>' + seaText_(lang, cn) + '</p>', lang) });
    return url;
  }
  MailApp.sendEmail({ to: v['이메일'], name: CFG.SHOP, replyTo: CFG.OWNER_EMAIL, subject: '[' + CFG.SHOP + '] ' + (first ? '예약 접수 · ' : '') + dw + ' 결제 안내 ' + v['예약번호'],
    htmlBody: wrap_('<p>' + esc_(v['대표자']) + '님, ' + (first ? '예약을 접수했습니다.' : '예약 내용을 확인했습니다.') + '</p><p>예약번호 <b>' + v['예약번호'] + '</b><br>' + esc_(v['코스']) + ' · ' + fmt_(v['시작일']) + ' · ' + n + '명</p>' +
      '<p>아래 링크에서 ' + dw + ' <b>¥' + num_(amount) + '</b>(' + n + '명 × ¥20,000)을 결제하시면 예약이 확정됩니다. ⏰ ⟦' + CFG.HOLD_HOURS + '시간 안에 결제가 없으면 가예약이 취소됩니다.⟧</p>' +
      '<p><a href="' + url + '" style="display:inline-block;background:#1c244b;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">' + dw + ' 결제하기</a></p>' + padiNote_(cn, lang) +
      '<p style="color:#666;font-size:13px">카드 명의가 예약자와 달라도 괜찮습니다. 예약번호로 확인합니다. 환불 규정은 홈페이지 환불 정책을 따릅니다.</p><p>' + seaText_('ko', v['코스']) + '</p>') });
  return url;
}

// 10분마다: 결제 확인과 기한 지난 가예약 정리
function checkPayments() {
  // 유님이 봇 토큰을 넣으면 다음 점검 때 자동으로 대화방을 연결하고 시험 알림을 보냅니다.
  if (prop_('TELEGRAM_TOKEN') && !prop_('TELEGRAM_CHAT')) { try { telegramConnect(); } catch (x) { Logger.log('텔레그램 연결 실패'); } }
  try { checkNoteLinks_(); } catch (x) { Logger.log(x); }
  try { checkRefunds_(); } catch (x) { Logger.log(x); }
  try { pairPost_(); } catch (x) { Logger.log(x); }
  try { igConnect_(); igPost_(); } catch (x) { Logger.log('인스타그램 게시 점검 실패'); }
  var sh = sheet_(), data = sh.getDataRange().getValues(), head = data[0];
  var ix = {}; head.forEach(function (h, i) { ix[h] = i; });
  for (var i = 1; i < data.length; i++) {
    var st = data[i][ix['상태']], oid = data[i][ix['주문 ID']];
    if (st === '입금 대기') {
      var rb = { row: i + 1, v: rowObj_(head, data[i]) }, lb = linkInfo_(rb.v['예약번호']);
      if ((Date.now() - (lb.at || new Date(rb.v['접수 시각']).getTime())) / 36e5 > CFG.HOLD_HOURS) expire_(rb);
      continue;
    }
    if (st !== '결제 대기' || !oid) continue;
    var r = { row: i + 1, v: rowObj_(head, data[i]) };
    if (orderPaid_(oid)) { confirm_(r, false, '결제 완료 · 예약 확정'); continue; }
    var lk = linkInfo_(r.v['예약번호']);
    var age = (Date.now() - (lk.at || new Date(r.v['접수 시각']).getTime())) / 36e5;
    if (age > CFG.HOLD_HOURS) expire_(r);
  }
}

function confirm_(r, quiet, label) {
  var v = r.v, lang = langOf_(v), team = bank_(+v['인원'], lang, v['코스']), dw = depWord_(v['코스'], lang);
  setCell_(r, '상태', '확정'); setCell_(r, '결제 시각', new Date());
  PropertiesService.getScriptProperties().deleteProperty('link:' + v['예약번호']);
  var ev = getEvent_(v);
  if (ev) {
    ev.setTitle(ev.getTitle().replace(/^\(가\)/, ''));
    clearColor_(ev);   // 확정 = 캘린더 원래 색
  }
  tg_('[' + (label || '예약 확정') + '] ' + tgLine_(v) + '\n' + depWord_(v['코스'], 'ko') + ' ' + tgMoney_(v['예약금']) + (padi_(v['코스']) ? '\nPADI eLearning 교재를 등록해 주십시오.' : ''));
  try { pairMatched_(r); } catch (x) { Logger.log(x); }
  if (quiet) return;   // 앱에서 '메일 없이 확정'을 고른 경우 (나중에 앱에서 보낼 수 있음)
  sendConfirmMail_(r);
  MailApp.sendEmail(CFG.OWNER_EMAIL, '[예약 확정] ' + v['예약번호'] + ' ' + v['대표자'] + ' ' + v['인원'] + '명 ' + fmt_(v['시작일']), (lang !== 'ko' ? '(' + lang.toUpperCase() + ' 손님) ' : '') + dw + '이 확인되어 확정 메일을 보냈습니다.' + (padi_(v['코스']) ? ' PADI eLearning 교재를 등록해 주십시오.' : '') + (team ? ' 투어 후 예약금 ' + num_(CFG.KRW_DEPOSIT * v['인원']) + '원을 손님 계좌로 돌려 드려야 합니다.' : ''));
}
// 손님 확정 메일: 시트에 적힌 지금 이메일 주소로 보내고, '확정 메일' 칸에 보낸 시각·주소를 한 줄씩 남깁니다.
// 확정 메일 본문 (12/19 유님 확인: '플레어 안내 문구 양식' 바탕). 공통 본문 + 코스별 부분 + 아래쪽 버튼.
function kindOf_(cn) {
  cn = String(cn || '');
  if (/어드밴스드/.test(cn)) return 'aow';
  if (/오픈워터/.test(cn)) return 'ow';
  if (/프리다이빙/.test(cn)) return 'free';
  return 'fun';
}
function ul_(items) { return '<ul style="padding-left:20px;margin:6px 0 14px">' + items.map(function (x) { return '<li style="margin-bottom:6px">' + x + '</li>'; }).join('') + '</ul>'; }
function h_(t) { return '<p style="margin:18px 0 4px"><b>' + t + '</b></p>'; }
function smallBtn_(url, label) { return '<a href="' + url + '" style="display:inline-block;border:1px solid #54C4D0;color:#1c7c86;padding:8px 14px;border-radius:8px;text-decoration:none;margin:0 6px 6px 0;font-size:14px">' + label + '</a>'; }
function confirmHtml_(v, lang) {
  var cn = v['코스'], k = kindOf_(cn), n = +v['인원'], team = bank_(n, lang, cn), padi = padi_(cn), site = site_(lang);
  var T = function (o) { return L_(lang, o); };
  var chat = T({ ko: CFG.KAKAO, en: CFG.WHATSAPP, ja: CFG.LINE }), chatName = T({ ko: '카카오톡', en: 'WhatsApp', ja: 'LINE' });
  var a = function (url, t) { return '<a href="' + url + '">' + t + '</a>'; };
  var h = '';
  h += '<p>' + T({ ko: esc_(v['대표자']) + '님, 안녕하세요. 플레어다이브입니다.', en: 'Dear ' + esc_(v['대표자']) + ',', ja: esc_(v['대표자']) + ' 様<br>FLARE DIVEです。' }) + '</p>';
  h += '<p>' + '✅ ' + (team ? '예약금 입금을 확인했습니다. 예약이 확정되었습니다.' : T({ ko: depWord_(cn, 'ko') + ' 결제를 확인했습니다. 예약이 확정되었습니다.', en: 'We have received your ' + depWord_(cn, 'en') + '. Your booking is confirmed.', ja: depWord_(cn, 'ja') + 'のお支払いを確認しました。ご予約が確定しました。' })) + '</p>';
  h += h_('📋 ' + T({ ko: '예약 내용', en: 'Your booking', ja: 'ご予約内容' }));
  var dep = tgMoney_(v['예약금']);  // 시트에는 숫자(20000)로 저장되므로 ¥와 쉼표를 붙입니다.
  h += ul_([
    T({ ko: '예약번호: ', en: 'Booking number: ', ja: '予約番号: ' }) + '<b>' + esc_(v['예약번호']) + '</b>',
    T({ ko: '코스: ', en: 'Course: ', ja: 'コース: ' }) + esc_(courseL_(cn, lang)),
    T({ ko: '날짜: ', en: 'Date: ', ja: '日程: ' }) + fmt_(v['시작일']) + (+v['일수'] > 1 ? T({ ko: ' (' + v['일수'] + '일)', en: ' (' + v['일수'] + ' days)', ja: '(' + v['일수'] + '日間)' }) : ''),
    T({ ko: '인원: ' + n + '명', en: 'Guests: ' + n, ja: '人数: ' + n + '名' }),
    (dep ? T({ ko: '결제한 금액: ', en: 'Paid: ', ja: 'お支払い済み: ' }) + esc_(dep) : ''),
    team ? '잔금: 다이빙을 마친 뒤 엔화 현금 또는 한국 계좌 이체로 전액 정산해 주십시오. 팀 투어는 카드 결제를 받지 않으며, 예약금(원화)은 투어가 끝나면 입금하신 한국 계좌로 돌려 드립니다.'
      : T({ ko: '잔금: 다이빙을 마친 뒤 엔화 현금 또는 신용카드로 정산합니다.', en: 'Balance: paid after the dives, in yen cash or by credit card.', ja: '残金: ダイビング終了後、日本円の現金またはクレジットカードでお支払いください。' })
  ].filter(String));
  // 코스별 부분
  var c = [];
  if (k === 'fun' || k === 'free') {
    c.push(T({ ko: '<b>라이센스 확인</b>: 참가자 모두의 ' + (k === 'free' ? '프리다이빙 ' : '다이빙 ') + '라이센스 앞뒷면 사진(또는 앱 화면 캡처)을 이 메일에 답장하시거나 카카오톡으로 보내 주십시오. 투어 당일 현장에서 보여 주셔도 됩니다.',
      en: '<b>Certification</b>: please reply to this email with a photo of the front and back of each guest\'s ' + (k === 'free' ? 'freediving ' : '') + 'certification card (or an app screenshot), or show it to us on the day.',
      ja: '<b>認定証の確認</b>: 参加者全員の' + (k === 'free' ? 'フリーダイビング' : 'ダイビング') + '認定証の表裏の写真(またはアプリ画面)をこのメールへの返信かLINEでお送りください。ツアー当日に現地でご提示いただいても構いません。' }));
  }
  if (k === 'fun') {
    c.push(T({ ko: '<b>픽업</b>: 나하 국제거리 주변 숙소는 ⟦오전 7시 전후에 숙소 앞에서 픽업⟧합니다. 그 밖의 숙소나 렌터카로 오시는 분은 집합 장소로 직접 오시면 됩니다. 케라마는 나하 미에구스쿠(三重城) 항구에서 모입니다.',
      en: '<b>Pickup</b>: ⟦we pick you up at your hotel around 7:00⟧ if you stay near Kokusai-dori in Naha. Otherwise please come straight to the meeting point. Kerama tours meet at Miegusuku (三重城) port in Naha.',
      ja: '<b>送迎</b>: 那覇・国際通り周辺のホテルは⟦朝7時前後にホテル前までお迎え⟧に伺います。それ以外の宿泊先やレンタカーの方は集合場所へ直接お越しください。慶良間は那覇・三重城港集合です。' }));
    c.push(T({ ko: '<b>오키나와 탱크</b>: 요크 타입 밸브의 스틸 탱크를 주로 씁니다. DIN 호흡기는 어댑터를 꼭 준비해 주십시오. 스틸 탱크는 알루미늄보다 무거워 웨이트를 3~4kg 적게 차시면 됩니다.',
      en: '<b>Tanks in Okinawa</b>: mostly steel tanks with yoke valves. Bring an adapter if your regulator is DIN. Steel tanks are heavier, so you need about 3-4 kg less weight than with aluminium.',
      ja: '<b>沖縄のタンク</b>: ヨークバルブのスチールタンクが主流です。DINレギュレーターの方はアダプターをご用意ください。スチールはアルミより重いため、ウエイトは3〜4kg少なめで大丈夫です。' }));
    c.push(T({ ko: '<b>보트</b>: 케라마 투어는 하루 종일 보트에서 지내며, 점심도 보트에서 드십니다.', en: '<b>Boat</b>: on Kerama tours you spend the whole day on the boat, lunch included.', ja: '<b>ボート</b>: 慶良間ツアーは一日中ボートで過ごし、昼食もボートでとります。' }));
  }
  if (k === 'free') c.push(T({ ko: '<b>집합</b>: 나하 지역 항구로 직접 오시는 것이 기본입니다. 정확한 장소는 전날 알려 드립니다.', en: '<b>Meeting</b>: we usually meet directly at a port in the Naha area. We will send the exact place the day before.', ja: '<b>集合</b>: 那覇エリアの港に直接お越しいただくのが基本です。詳しい場所は前日にご案内します。' }));
  if (padi) {
    c.push(T({ ko: '<b>교재 등록에 필요한 정보</b>: 아래 내용을 이 메일에 답장으로 보내 주시면 PADI eLearning 교재를 등록해 드립니다.<br>① 영문 이름 (라이센스에 들어갑니다) ② 생년월일 ③ 교재를 받을 이메일 주소 ④ 영문 집주소와 우편번호' + (k === 'aow' ? ' ⑤ 지금 가지고 계신 라이센스 사진' : ''),
      en: '<b>To register your eLearning</b>, please reply with: (1) full name in English (as on your certification), (2) date of birth, (3) email address for the eLearning, (4) home address in English with postcode' + (k === 'aow' ? ', (5) a photo of your current certification card' : '') + '.',
      ja: '<b>教材登録に必要な情報</b>: 以下をこのメールへの返信でお送りください。PADI eLearningを登録します。<br>① ローマ字の氏名(認定証に記載) ② 生年月日 ③ 教材を受け取るメールアドレス ④ 英語表記のご住所と郵便番号' + (k === 'aow' ? ' ⑤ お持ちの認定証の写真' : '') }));
    c.push(T({ ko: '<b>이론 공부</b>: 오키나와에 오시기 전에 eLearning 이론과 최종 시험까지 마쳐 주십시오. ⟦마치지 않으면 바다 실습을 시작할 수 없습니다.⟧ 보통 5~10시간 걸립니다.',
      en: '<b>Theory</b>: please finish the eLearning, including the final exam, before you arrive. ⟦We cannot start the in-water training otherwise.⟧ It usually takes 5-10 hours.',
      ja: '<b>学科</b>: 沖縄に来られる前にeLearningの学科と最終試験まで修了してください。⟦修了していないと海洋実習を始められません。⟧通常5〜10時間かかります。' }));
    c.push(k === 'aow'
      ? T({ ko: '<b>일정</b>: 2일 동안 5회 다이빙합니다(1일차 비치 3회, 2일차 보트 2회).', en: '<b>Schedule</b>: 5 dives over 2 days (3 beach dives on day 1, 2 boat dives on day 2).', ja: '<b>日程</b>: 2日間で5ダイブです(1日目ビーチ3本、2日目ボート2本)。' })
      : T({ ko: '<b>일정</b>: 2일 동안 비치에서 4회 다이빙합니다. 체력 소모가 큰 편이니 오키나와 일정은 여유 있게 잡아 주십시오.', en: '<b>Schedule</b>: 4 beach dives over 2 days. It can be tiring, so keep the rest of your schedule relaxed.', ja: '<b>日程</b>: 2日間でビーチ4ダイブです。体力を使うため、沖縄での予定はゆとりを持ってお組みください。' }));
    c.push(T({ ko: '<b>장비</b>: 다이빙 장비 일체가 강습 요금에 포함되어 있습니다.', en: '<b>Equipment</b>: all diving equipment is included in the course fee.', ja: '<b>器材</b>: ダイビング器材一式は講習料金に含まれています。' }));
    if (k === 'ow' && n === 1 && pairOk_(v)) c.push(T({ ko: '<b>함께할 분 모집</b>: 같은 날짜에 1명을 더 모집합니다(날짜만 공개). 짝이 정해지면 알려 드리며, 싱글차지 ¥10,000을 받지 않습니다. 원하지 않으시면 답장으로 알려 주십시오.',
      en: '<b>Finding you a partner</b>: we are looking for one more student for the same dates (only the dates are made public). If someone joins, we will let you know and the ¥10,000 single charge will not apply. If you would rather not, just reply to this email.',
      ja: '<b>一緒に受講する方の募集</b>: 同じ日程であと1名様を募集します(公開するのは日程のみです)。決まりましたらお知らせし、シングルチャージ¥10,000はいただきません。ご希望でない場合は、このメールにご返信ください。' }));
    if (k === 'ow') c.push(T({ ko: '<b>라이센스 사진</b>: 과정을 마치면 라이센스용 증명사진(얼굴이 가려지지 않은 JPG, 350KB 이하)을 받습니다. 미리 준비해 두시면 편합니다.', en: '<b>Photo</b>: after the course we need a passport-style photo for your card (JPG, face clearly visible, under 350 KB).', ja: '<b>認定証用写真</b>: コース修了後、認定証用の顔写真(顔がはっきり写ったJPG、350KB以下)をいただきます。' }));
  }
  if (c.length) { h += h_('🤿 ' + T({ ko: '코스 안내', en: 'About your course', ja: 'コースのご案内' })); h += ul_(c); }
  h += h_('🎒 ' + T({ ko: '준비물', en: 'What to bring', ja: '持ち物' }));
  h += ul_([
    T({ ko: '수영복: 평상복 안에 미리 입고 오십시오. 현장에서 바로 웻슈트를 입습니다.', en: 'Swimwear: wear it under your clothes so you can put on a wetsuit straight away.', ja: '水着: 服の下に着てきてください。現地ですぐにウェットスーツを着ます。' }),
    T({ ko: '수건과 갈아입을 옷: 다이빙 슈트를 착용하고 차량에 탑승할 수 없습니다. 갈아입을 옷을 준비해 주세요.', en: 'Towel and a change of clothes: you cannot ride in the car wearing a dive suit, so please bring clothes to change into.', ja: 'タオルと着替え: ダイビングスーツを着たままのご乗車はできません。着替えをご用意ください。' }),
    T({ ko: '아침·점심과 음료: 픽업이 이른 편이라 전날 편의점에서 미리 준비해 두시길 권합니다.', en: 'Breakfast, lunch and drinks: pickup is early, so buy them at a convenience store the day before.', ja: '朝食・昼食と飲み物: お迎えが早いので前日にコンビニでご用意ください。' }),
    T({ ko: '개인 장비(있는 분만): 차량과 보트에 캐리어를 둘 공간이 없으니 망가방(메시 백)에 담아 오십시오.', en: 'Your own gear (if any): please bring it in a mesh bag. There is no space for suitcases in the car or on the boat.', ja: 'ご自身の器材(お持ちの方のみ): 車やボートにスーツケースを置く場所がないため、メッシュバッグに入れてお持ちください。' }),
    T({ ko: '멀미약: 배에 익숙하지 않으시면 미리 드시고 오십시오. 오키나와에서는 드럭스토어의 아네론(アネロン), 편의점의 토라베루민(トラベルミン)을 구할 수 있습니다.', en: 'Seasickness tablets if you are not used to boats (e.g. Aneron or Travelmin, sold in Okinawa).', ja: '酔い止め: 船に慣れていない方は事前にお飲みください(アネロン、トラベルミンなど)。' })
  ]);
  h += h_('⚠️ ' + T({ ko: '꼭 알아 두실 점', en: 'Good to know', ja: 'ご確認いただきたいこと' }));
  var notes = [];
  if (!padi) notes.push(T({ ko: '장비 렌탈 추가: 투어 당일에는 숙소에서 바로 항구로 가며 샵에 들르지 않습니다. 렌탈을 추가하시려면 ⟦늦어도 투어 전날 정오(12:00)까지 연락⟧해 주십시오.', en: 'Adding rental gear: on the day we go straight to the port. ⟦Please tell us by noon the day before at the latest.⟧', ja: 'レンタル追加: 当日はお宿から直接港へ向かいます。⟦前日の正午(12:00)までにご連絡⟧ください。' }));
  notes.push(padi
    ? T({ ko: '수온이 낮은 시기(26℃ 미만)에는 5mm 웻슈트를 준비해 드립니다. 방풍 자켓(보트코트)은 무료로 빌려 드리지만 수량이 정해져 있으니 미리 말씀해 주십시오.', en: 'When the water is below 26°C we provide a 5 mm wetsuit. Boat coats are free to borrow but limited, so let us know in advance.', ja: '水温26℃未満の時期は5mmウェットスーツをご用意します。ボートコートは無料でお貸ししますが数に限りがあるため事前にお知らせください。' })
    : T({ ko: '수온이 낮은 시기(26℃ 미만)에는 5mm 웻슈트 렌탈 가능합니다. 방풍 자켓(보트코트)은 무료로 빌려 드리지만 수량이 정해져 있으니 미리 말씀해 주십시오.', en: 'When the water is below 26°C, 5 mm wetsuits are available to rent. Boat coats are free to borrow but limited, so let us know in advance.', ja: '水温26℃未満の時期、5mmウェットスーツのレンタルが可能です。ボートコートは無料でお貸ししますが数に限りがあるため事前にお知らせください。' }));
  notes.push(T({ ko: '건강: 예약 후 건강에 변화가 있었다면 ' + a(site + '/health', '다이버 건강 체크리스트') + '를 다시 확인해 주십시오. 해당 항목이 있으면 ⟦투어 전에 의사 소견서가 필요합니다.⟧', en: 'Health: if anything has changed, please check the ' + a(site + '/health', 'diver medical checklist') + ' again. If any item applies, ⟦you need a doctor\'s sign-off before diving.⟧', ja: '健康: ご予約後に体調の変化があった場合は' + a(site + '/health', 'ダイバー健康チェックリスト') + 'を再度ご確認ください。該当項目があれば⟦医師の診断書が必要です。⟧' }));
  notes.push(T({ ko: '보험: 투어 요금에는 손님 개인의 다이빙 보험이 포함되어 있지 않습니다. 만에 하나 있을 수 있는 사고에 대비해 개인 다이빙 보험(DAN 등) 가입을 강력히 권장합니다.', en: 'Insurance: personal dive insurance is not included. We strongly recommend your own dive insurance (DAN or similar).', ja: '保険: ツアー料金にお客様個人のダイビング保険は含まれていません。万一に備え、個人のダイビング保険(DANなど)へのご加入を強くおすすめします。' }));
  notes.push(T({ ko: '취소·환불: 투어일 8일 전까지 취소하시면 전액 환불, ⟦7일 전부터는 ' + depWord_(cn, 'ko') + '이 환불되지 않습니다' + (padi ? '(교재 대금은 등록 후 환불 불가)' : '') + '. 전날·당일 취소와 연락 없는 불참은 투어 요금 전액이 청구됩니다.⟧ ' + a(site + '/refund', '환불 규정 보기'), en: 'Cancellation: full refund up to 8 days before the tour; ⟦from 7 days before, the ' + depWord_(cn, 'en') + ' is not refunded' + (padi ? ' (the eLearning fee is non-refundable once registered)' : '') + '. Cancelling the day before or on the day, or not showing up, is charged the full tour fee.⟧ ' + a(site + '/refund', 'Cancellation policy'), ja: 'キャンセル: ツアー8日前までは全額返金、⟦7日前からは' + depWord_(cn, 'ja') + 'は返金できません' + (padi ? '(教材費は登録後返金不可)' : '') + '。前日・当日のキャンセルと無断不参加はツアー料金の全額を申し受けます。⟧' + a(site + '/refund', 'キャンセル規定') }));
  notes.push(T({ ko: '안전과 당일 취소: ', en: 'Safety and same-day cancellation: ', ja: '安全と当日キャンセル: ' }) + seaText_(lang, cn, true));
  h += ul_(notes);
  h += h_('📅 ' + T({ ko: '다음 안내', en: 'What happens next', ja: '今後のご案内' }));
  h += '<p>' + T({ ko: '집합 시간과 장소는 투어 전날 다시 알려 드립니다. 궁금한 점은 이 메일에 답장하시거나 ', en: 'We will send the meeting time and place the day before. For any questions, reply to this email or message us on ', ja: '集合時間と場所はツアー前日に改めてご案内します。ご不明な点はこのメールへの返信か' }) + a(chat, chatName) + T({ ko: '으로 연락해 주십시오.', en: '.', ja: 'でご連絡ください。' }) + '</p>';
  h += '<p>' + T({ ko: '오키나와 바다에서 뵙겠습니다.<br>플레어다이브 유병길 드림', en: 'See you in the Okinawa sea!<br>YOU BYUNGGIL, FLARE DIVE', ja: '沖縄の海でお会いしましょう。<br>FLARE DIVE ユ・ビョンギル' }) + '</p>';
  // 아래쪽 버튼 (유님: 스페셜티 추천·리프레시 안내는 버튼 정도로)
  var b = [];
  if (k === 'fun') b.push(smallBtn_(site + '/tour-fun', T({ ko: '오랜만이라면: 리프레시 프로그램', en: 'Been a while? Refresher program', ja: '久しぶりの方: リフレッシュプログラム' })));
  if (k !== 'free') b.push(smallBtn_(chat, T({ ko: '스페셜티 추천 상담', en: 'Ask about PADI specialties', ja: 'スペシャルティのご相談' })));
  if (b.length) h += '<p style="margin-top:18px;border-top:1px solid #eee;padding-top:14px">' + b.join('') + '</p>';
  return h;
}
function sendConfirmMail_(r) {
  var v = r.v, lang = langOf_(v);
  var to = String(v['이메일'] || '').trim();
  if (!/^\S+@\S+\.\S+$/.test(to)) return { ok: false, error: 'bad_email' };
  var subject = '[' + shop_(lang) + '] ' + L_(lang, { ko: '예약이 확정되었습니다 ', en: 'Booking confirmed ', ja: 'ご予約確定 ' }) + v['예약번호'];
  var body = wrap_(confirmHtml_(v, lang), lang);
  MailApp.sendEmail({ to: to, name: shop_(lang), replyTo: CFG.OWNER_EMAIL, subject: subject, htmlBody: body });
  var line = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd HH:mm') + ' ' + to;
  // 유님께 같은 원문 사본 (유님 12/26): "확정메일을 보냈습니다" 아래에 손님이 받은 메일을 그대로 붙입니다.
  try {
    MailApp.sendEmail({ to: CFG.OWNER_EMAIL, name: CFG.SHOP, replyTo: to,
      subject: '[확정 메일 보냄] ' + v['예약번호'] + ' ' + v['대표자'] + ' ' + v['인원'] + '명 ' + fmt_(v['시작일']),
      htmlBody: '<div style="font:15px/1.7 sans-serif;color:#222;max-width:560px"><p><b>확정메일을 보냈습니다.</b><br>받는 사람: ' + esc_(to) + '<br>보낸 시각: ' + line.slice(0, 16) + '<br>제목: ' + esc_(subject) + '</p>'
        + '<p style="color:#888;font-size:13px">아래는 손님이 받은 메일 원문입니다. 이 메일에 답장하면 손님께 갑니다.</p></div>'
        + '<div style="border:1px solid #ddd;border-radius:8px;padding:16px;margin-top:8px">' + body + '</div>' });
  } catch (x) {}
  setCell_(r, '확정 메일', (v['확정 메일'] ? v['확정 메일'] + '\n' : '') + line);
  return { ok: true, sent: line };
}

function linkInfo_(id) { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('link:' + id) || '{}'); } catch (x) { return {}; } }
function dropLink_(id) {
  var lk = linkInfo_(id);
  if (lk.id) square_('delete', '/online-checkout/payment-links/' + lk.id);
  PropertiesService.getScriptProperties().deleteProperty('link:' + id);
}
function expire_(r) {
  var v = r.v, lang = langOf_(v);
  dropLink_(v['예약번호']);
  setCell_(r, '상태', '기한 만료');
  var ev = getEvent_(v); if (ev) ev.deleteEvent();
  tg_('[기한 만료] ' + tgLine_(v) + '\n' + CFG.HOLD_HOURS + '시간 안에 결제가 없어 가예약을 취소했습니다.');
  MailApp.sendEmail({ to: v['이메일'], name: shop_(lang), replyTo: CFG.OWNER_EMAIL, subject: '[' + shop_(lang) + '] ' + L_(lang, { ko: '가예약 취소 안내 ', en: 'Provisional booking cancelled ', ja: '仮予約キャンセルのお知らせ ' }) + v['예약번호'],
    htmlBody: wrap_('<p>' + hi_(v['대표자'], lang) + L_(lang, { ko: CFG.HOLD_HOURS + '시간 안에 ' + depWord_(v['코스'], 'ko') + ' ' + (bank_(+v['인원'], lang, v['코스']) ? '입금' : '결제') + '이 확인되지 않아 가예약을 취소했습니다. 다시 예약하시려면 홈페이지 예약 양식이나 카카오톡으로 문의해 주십시오.',
      en: 'we did not receive the deposit within ' + CFG.HOLD_HOURS + ' hours, so the provisional booking has been cancelled. To book again, please use the booking form on our website or message us on WhatsApp.',
      ja: CFG.HOLD_HOURS + '時間以内に予約金のお支払いが確認できなかったため、仮予約をキャンセルしました。改めてご予約の際は、ホームページの予約フォームまたはLINEからお問い合わせください。' }) + '</p>', lang) });
}

// ===================== 예약 확인 =====================
function lookup_(id, email) {
  id = String(id || '').trim().toUpperCase(); email = String(email || '').trim().toLowerCase();
  if (!/^FD-\d{6}-[A-Z0-9]{4}$/.test(id) || !email) return { ok: false, error: 'not_found' };
  var r = findRow_(id);
  if (!r || String(r.v['이메일']).trim().toLowerCase() !== email) return { ok: false, error: 'not_found' };
  var v = r.v;
  return { ok: true, id: id, status: v['상태'], course: v['코스'], date: fmt_(v['시작일']), days: v['일수'], n: v['인원'],
    deposit: v['예약금'], depositText: typeof v['예약금'] === 'number' ? '¥' + num_(v['예약금']) : String(v['예약금']), team: bank_(+v['인원'], langOf_(v), v['코스']), padi: padi_(v['코스']), courseKey: (function () { for (var k in COURSES) if (COURSES[k].n === v['코스']) return k; return ''; })(), payUrl: v['상태'] === '결제 대기' ? v['결제 링크'] : '', missing: missingOf_(v) };
}
// 나중에 입력하기로 한 항목 (예약 확인 화면에서 채울 칸)
function missingOf_(v) {
  var o; try { o = JSON.parse(v['원본'] || '{}'); } catch (x) { o = {}; }
  var people = o.people || [];
  return { rent: people.map(function (p, i) { return { i: i, name: p.name, open: p.rent === 'later' }; }).filter(function (x) { return x.open; }),
    hotel: o.hotel === 'later' };
}
function missingText_(people, b) {
  var m = people.filter(function (p) { return p.rent === 'later'; }).map(function (p) { return p.name + ' 렌탈 사이즈'; });
  if (b.hotel === 'later') m.push('숙소');
  return m.join(', ');
}
function update_(id, email, u) {
  var lk = lookup_(id, email); if (!lk.ok) return lk;
  var r = findRow_(lk.id), v = r.v, o = JSON.parse(v['원본'] || '{}'), notes = [];
  (u.people || []).forEach(function (x) {
    var p = o.people && o.people[+x.i]; if (!p || p.rent !== 'later') return;
    if (x.rent === 'no') p.rent = 'no';
    else if ((x.rent === 'yes' || x.rent === 'part') && +x.h && +x.w && shoeRaw_(x.s)) {
      p.rent = x.rent; p.h = +x.h; p.w = +x.w; p.s = shoeRaw_(x.s); p.items = String(x.items || '').slice(0, 80);
      if (p.w > 110 || p.h < 140 || p.h > 195 || shoe_(p).out) notes.push(p.name + ': 렌탈 사이즈 규격 확인 (' + p.h + 'cm, ' + p.w + 'kg, 신발 ' + shoeText_(p) + ')');
      else if (!shoe_(p).cm) notes.push(p.name + ': 신발 ' + shoeText_(p));
    }
  });
  if (o.hotel === 'later' && u.hotel) {
    o.hotel = String(u.hotel).slice(0, 80); o.hotelOther = String(u.hotelOther || '').slice(0, 80); o.selfMeet = !!u.selfMeet;
    if (o.hotel === 'other' && !o.selfMeet) notes.push('픽업 범위 밖 숙소 (' + o.hotelOther + ')');
  }
  var b = { hotel: o.hotel, hotelOther: o.hotelOther, selfMeet: o.selfMeet };
  setCell_(r, '원본', JSON.stringify(o)); setCell_(r, '렌탈', o.people.map(rentText_).join('\n'));
  setCell_(r, '숙소', hotelText_(b)); setCell_(r, '추가 입력 필요', missingText_(o.people, b));
  try { syncEvent_(r); } catch (x) {}
  MailApp.sendEmail(CFG.OWNER_EMAIL, (notes.length ? '[추가 입력·확인 필요] ' : '[추가 입력] ') + lk.id + ' ' + v['대표자'],
    '렌탈\n' + r.v['렌탈'] + '\n숙소 ' + r.v['숙소'] + (notes.length ? '\n\n확인 필요\n' + notes.join('\n') : '') + (r.v['추가 입력 필요'] ? '\n\n아직 비어 있음: ' + r.v['추가 입력 필요'] : ''));
  return { ok: true, missing: missingOf_(r.v) };
}

// 매일 아침: 비어 있는 렌탈 사이즈·숙소 입력 요청
function dailyReminders() {
  try { igCheck_(); } catch (x) { Logger.log('인스타그램 열쇠 점검 실패'); }
  var sh = sheet_(), data = sh.getDataRange().getValues(), head = data[0];
  var today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd');
  for (var i = 1; i < data.length; i++) {
    var r = { row: i + 1, v: rowObj_(head, data[i]) }, v = r.v;
    if (!v['추가 입력 필요'] || ['결제 대기', '확정', '확인 필요'].indexOf(v['상태']) < 0) continue;
    var start = fmt_(v['시작일']), made = Utilities.formatDate(new Date(v['접수 시각']), CFG.TZ, 'yyyy-MM-dd');
    if (today <= made || today >= start) continue;
    if (today >= addDays_(start, -7)) {
      if (!v['미입력 알림']) {
        MailApp.sendEmail(CFG.OWNER_EMAIL, '[미입력 7일 전] ' + v['예약번호'] + ' ' + v['대표자'] + ' ' + start,
          '투어 7일 전인데 아직 비어 있습니다: ' + v['추가 입력 필요'] + '\n전화 ' + v['전화'] + ' / 이메일 ' + v['이메일']);
        tg_('[미입력 · 투어 7일 전] ' + tgLine_(v) + '\n아직 비어 있음: ' + v['추가 입력 필요']);
        setCell_(r, '미입력 알림', new Date());
      }
      continue;
    }
    var lang = langOf_(v), link = site_(lang) + '/booking-form?id=' + encodeURIComponent(v['예약번호']) + '#lookup';
    var need = lang === 'ko' ? v['추가 입력 필요'] : String(v['추가 입력 필요']).replace(/ 렌탈 사이즈/g, L_(lang, { en: ': rental sizes', ja: ':レンタルサイズ' })).replace(/숙소/g, L_(lang, { en: 'hotel', ja: '宿泊先' }));
    MailApp.sendEmail({ to: v['이메일'], name: shop_(lang), replyTo: CFG.OWNER_EMAIL, subject: '[' + shop_(lang) + '] ' + L_(lang, { ko: '렌탈 사이즈·숙소를 알려 주십시오 ', en: 'Please send your rental sizes and hotel ', ja: 'レンタルサイズ・宿泊先のご入力のお願い ' }) + v['예약번호'],
      htmlBody: wrap_('<p>' + hi_(v['대표자'], lang) + L_(lang, { ko: '투어 준비를 위해 아직 받지 못한 내용이 있습니다: ', en: 'we still need a few details to prepare your tour: ', ja: 'ツアー準備のため、まだいただいていない項目があります: ' }) + '📝 ⟦' + esc_(need) + '⟧</p>' +
        btn_(link, L_(lang, { ko: '지금 입력하기', en: 'Enter details now', ja: '今すぐ入力する' })) +
        '<p style="color:#666;font-size:13px">' + L_(lang, { ko: '예약번호와 예약 때 쓴 이메일로 들어갑니다. 입력하시면 이 메일은 더 가지 않습니다.', en: 'Sign in with your booking number and the email you used to book. Once you enter the details, these reminders stop.', ja: '予約番号とご予約時のメールアドレスでログインします。ご入力後はこのメールは届きません。' }) + '</p>', lang) });
  }
}

// ===================== 예약 관리 앱 (/admin, 유님 전용) =====================
// 홈페이지 서버가 유님 로그인을 확인한 뒤에만 부릅니다.
// 캘린더는 읽기만 합니다. 앱에서 쓰는 내용은 같은 스프레드시트의 '관리 기록'·'손님' 탭에만 저장합니다.
//  - 관리 기록: 일정 한 건(= 방문 한 번)마다 한 줄. 예약금 방식·결제 링크·연락 메신저·메모.
//  - 손님: 나중에 손님 데이터베이스로 쓸 탭. 관리 기록의 '손님 ID'로 방문 기록을 묶습니다(방문 횟수·지난 투어·대화 메모·사진 폴더).
var NOTE_SHEET = '관리 기록';
var NOTE_COLS = ['일정 ID', '예약번호', '손님 ID', '날짜', '제목', '예약금 방식', '예약금', '결제 링크', '결제 확인', '연락 메신저', '메신저 아이디', '메모', '수정 시각', '주문 ID', '라이센스 확인', '캘린더', '잔금', '잔금 방식', '잔금 받은 날', '잔금 결제 ID', '잔금 거래번호'];
// 잔금(투어 마지막 날 받는 돈): 앱에 적으면 이 탭과 캘린더 일정 설명 한 줄(잔금 받음: …)에 함께 남깁니다. 머니포워드에 옮길 때 이 탭을 씁니다.
var BAL_WAYS = ['현금', '카드(Square)', '계좌 이체', 'PayPay', '기타'];
var BAL_LINE = /^잔금 받음: .*$/m;
var GUEST_SHEET = '손님';
var GUEST_COLS = ['손님 ID', '이름', '영문 이름', '연락처', '이메일', '연락 메신저', '메신저 아이디', '국적·언어', '레벨·자격', '첫 방문', '메모', '사진 폴더', '만든 시각'];
var PAY_WAYS = ['Square', '현금', '계좌 이체(엔)', '한국 계좌(원)', '기타', '없음'];
var LICENSE_WAYS = ['미확인', '메일로 받음', '카카오톡으로 받음', '현장에서 확인 예정', '현장에서 확인함', '해당 없음(오픈워터)'];
var MESSENGERS = ['공식 카톡', '개인 카톡', '이메일', '왓츠앱', '인스타그램 DM', '라인', '전화', '기타'];   // 유님 12/29: 공식·개인 카톡 구분
var OLD_MESSENGERS = ['카카오톡'];   // 예전에 저장한 값도 그대로 받습니다.
// 캘린더 일정에 적는 연락 줄: "연락: 공식 카톡 · 아이디". 구글 캘린더에서 직접 적어도 앱이 읽습니다.
var CONTACT_RE = /^연락: *(.*)$/m;
function contactLine_(m, id) { return m ? '연락: ' + m + (id ? ' · ' + id : '') : ''; }
function contactParse_(t) {
  var x = String(t || '').match(CONTACT_RE); if (!x || !x[1].trim()) return null;
  var parts = x[1].split(/\s*[·|]\s*/), w = parts[0].trim(), id = parts.slice(1).join(' · ').trim();
  var k = w.replace(/\s/g, '').toLowerCase(), m = '';
  if (MESSENGERS.indexOf(w) >= 0 || OLD_MESSENGERS.indexOf(w) >= 0) m = w;
  else if (/개인/.test(k) && /카톡|카카오/.test(k)) m = '개인 카톡';
  else if (/카톡|카카오|kakao/.test(k)) m = '공식 카톡';
  else if (/왓츠|whatsapp/.test(k)) m = '왓츠앱';
  else if (/인스타|insta|dm/.test(k)) m = '인스타그램 DM';
  else if (/메일|mail/.test(k)) m = '이메일';
  else if (/라인|line/.test(k)) m = '라인';
  else if (/전화|tel|phone/.test(k)) m = '전화';
  else { m = '기타'; id = x[1].trim(); }
  return { m: m, id: id.slice(0, 200) };
}
function whenText_(d) { var t = d instanceof Date ? d : new Date(d); return isNaN(t) ? String(d || '') : Utilities.formatDate(t, CFG.TZ, 'yyyy-MM-dd HH:mm'); }

var STATS_SHEET = '1GJ8IosiLymGIDG0qm8wJtuMoDRo_JsD1fznot_fmebA';   // 'FLARE 방문 통계' 시트 (샵 계정만 열람)
// 방문 통계: 'FLARE 방문 통계' 스크립트가 1시간마다 시트에 적어 둔 자료를 그대로 돌려줍니다.
function stats_() {
  var sh = SpreadsheetApp.openById(STATS_SHEET).getSheetByName('자료');
  if (!sh || !sh.getLastRow()) return { ok: false, error: 'not_ready' };
  var t = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(function (r) { return String(r[0]).replace(/^#/, ''); }).join('');
  return { ok: true, stats: JSON.parse(t) };
}
function admin_(req) {
  if (req.op === 'calendars') {
    return { ok: true, calendars: CalendarApp.getAllCalendars().map(function (c) {
      return { id: c.getId(), name: c.getName(), color: c.getColor(), own: c.isOwnedByMe() };
    }) };
  }
  if (req.op === 'events') {
    var from = String(req.from || ''), to = String(req.to || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return { ok: false, error: 'bad_range' };
    var s = new Date(from + 'T00:00:00+09:00'), e = new Date(to + 'T00:00:00+09:00');
    if (!(e > s) || e - s > 70 * 864e5) return { ok: false, error: 'bad_range' };
    var notes = notesMap_(), list = [];
    eventsOf_((req.cals || []).slice(0, 40).map(String), s, e).forEach(function (x) {
      var t = textOf_(x.desc), bid = ((x.title + '\n' + t).match(/FD-\d{6}-[A-Z0-9]{4}/) || [])[0] || '';
      x.bid = bid;
      x.desc = bid && (t.indexOf(MEMO_LINE) >= 0 || /^예약번호 FD-/.test(t)) ? memoOf_(t) : t;
      var ct = contactParse_(x.desc);
      x.desc = x.desc.replace(/^잔금 받음: .*(\n|$)/mg, '').replace(/^연락: .*(\n|$)/mg, '').replace(/^\s+|\s+$/g, '').slice(0, 4000);
      x.note = notes[x.id] ? notes[x.id].v : null;
      // 구글 캘린더에서 직접 적은 연락 줄은 앱의 '연락 방식'에 미리 채웁니다(앱에서 저장하면 기록됨).
      if (ct && !(x.note && x.note['연락 메신저'])) { var nn = {}; if (x.note) for (var kk in x.note) nn[kk] = x.note[kk]; nn['연락 메신저'] = ct.m; nn['메신저 아이디'] = ct.id; x.note = nn; }
      list.push(x);
    });
    return { ok: true, events: list };
  }
  if (req.op === 'booking') {
    var id = String(req.id || '').trim().toUpperCase();
    if (!/^FD-\d{6}-[A-Z0-9]{4}$/.test(id)) return { ok: false, error: 'bad_id' };
    var r = findRow_(id);
    if (!r) return { ok: false, error: 'not_found' };
    var o = {};
    Object.keys(r.v).forEach(function (k) {
      if (!k) return;
      var v = r.v[k];
      if (v instanceof Date) v = Utilities.formatDate(v, CFG.TZ, 'yyyy-MM-dd HH:mm').replace(/ 00:00$/, '');
      o[k] = v === undefined || v === null ? '' : v;
    });
    var ss = SpreadsheetApp.openById(prop_('SHEET_ID'));
    var src; try { src = JSON.parse(r.v['원본'] || '{}'); } catch (x) { src = {}; }
    return { ok: true, booking: o, raw: rawView_(r.v['원본']), edit: { people: (src.people || []).map(function (p) { var c = {}; Object.keys(p).forEach(function (k) { c[k] = p[k]; }); c.sText = shoeText_(p); return c; }), hotel: hotelText_(src) || String(r.v['숙소'] || '') }, opts: editOpts_(), history: editHistory_(id), cancelUrl: ['취소', '기한 만료'].indexOf(String(r.v['상태'])) < 0 || r.v['주문 ID'] ? actUrl_() + '?a=cancel&id=' + id + '&t=' + sign_('cancel:' + id) : '', sheetUrl: ss.getUrl() + '#gid=' + sheet_().getSheetId() + '&range=A' + r.row };
  }
  if (req.op === 'stats') return stats_();
  if (req.op === 'note') return noteSave_(req.note || {});
  if (req.op === 'edit') return bookingEdit_(req.edit || {});
  if (req.op === 'confirm') return manualConfirm_(req);
  if (req.op === 'mail') {
    var mid = String(req.id || '').trim().toUpperCase();
    if (!/^FD-\d{6}-[A-Z0-9]{4}$/.test(mid)) return { ok: false, error: 'bad_id' };
    var ml = LockService.getScriptLock(); ml.waitLock(20000);
    try {
      var mr = findRow_(mid); if (!mr) return { ok: false, error: 'not_found' };
      if (mr.v['상태'] !== '확정') return { ok: false, error: 'bad_status' };
      return sendConfirmMail_(mr);
    } finally { ml.releaseLock(); }
  }
  if (req.op === 'squarefind') return squareFind_(req);
  if (req.op === 'squarelink') return squareLink_(req);
  if (req.op === 'paycheck') {
    var lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      var n = notesMap_()[String(req.eventId || '')];
      if (!n) return { ok: false, error: 'not_found' };
      payCheck_(n);
      return { ok: true, note: n.v };
    } finally { lock.releaseLock(); }
  }
  return { ok: false, error: 'bad_action' };
}

// ===================== 앱에서 예약 내용 고치기 =====================
// 시트(참가자·렌탈·건강 확인·숙소 등 칸과 원본)와 캘린더 일정(제목·날짜·설명)을 함께 고칩니다.
function editOpts_() {
  return { sex: SEXL, age: AGE, org: ORG, level: LV, logs: LOGS, last: LAST, rent: RENTL, gear: GEAR, med: MED };
}
function courseOf_(name) { for (var k in COURSES) if (COURSES[k].n === name) return COURSES[k]; return null; }
// 수정 기록 (유님 1/1): 앱에서 고친 항목마다 전·후를 '수정 기록' 탭에 한 줄씩 남깁니다.
var EDIT_LOG = '수정 기록', EDIT_LOG_COLS = ['시각', '예약번호', '항목', '전', '후'];
var EDIT_FIELDS = ['시작일', '일수', '대표자', '전화', '이메일', '숙소', '요청 사항'], EDIT_LINES = ['참가자', '렌탈', '건강 확인'];
function editSnap_(v) {
  var o = {};
  EDIT_FIELDS.forEach(function (k) { o[k] = k === '시작일' ? fmt_(v[k]) : String(v[k] == null ? '' : v[k]); });
  EDIT_LINES.forEach(function (k) { o[k] = String(v[k] == null ? '' : v[k]).split('\n'); });
  return o;
}
function editLog_(id, a, b) {
  var now = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd HH:mm'), rows = [];
  EDIT_FIELDS.forEach(function (k) { if (a[k] !== b[k]) rows.push([now, id, k, a[k], b[k]]); });
  EDIT_LINES.forEach(function (k) {
    for (var i = 0; i < Math.max(a[k].length, b[k].length); i++) {
      var x = a[k][i] || '', y = b[k][i] || '';
      if (x !== y) rows.push([now, id, k + ' ' + (i + 1) + '번째', x || '(없음)', y || '(뺌)']);
    }
  });
  if (!rows.length) return;
  var sh = tab_(EDIT_LOG, EDIT_LOG_COLS);
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, 5).setNumberFormat('@').setValues(rows);
}
function editHistory_(id) {
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID')), sh = ss.getSheetByName(EDIT_LOG);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, 5).getDisplayValues().filter(function (r) { return r[1] === id; })
    .map(function (r) { return { at: r[0], item: r[2], from: r[3], to: r[4] }; }).reverse().slice(0, 100);
}
function cleanPerson_(x, old) {
  var t = function (v, m) { return String(v == null ? '' : v).replace(/^\s+|\s+$/g, '').slice(0, m); };
  var pick = function (v, map) { return map[v] ? v : ''; };
  var p = {};
  Object.keys(old || {}).forEach(function (k) { p[k] = old[k]; });   // 모르는 칸은 그대로 둡니다
  p.name = t(x.name, 60); p.sex = pick(x.sex, SEXL); p.age = pick(x.age, AGE); p.age60 = p.age === '60';
  if (x.birth !== undefined) p.birth = birth_(x.birth);
  if (x.email !== undefined) p.email = email_(x.email);
  p.org = pick(x.org, ORG); p.level = pick(x.level, LV); p.logs = pick(x.logs, LOGS); p.last = pick(x.last, LAST);
  p.lastPlace = t(x.lastPlace, 80); p.rent = pick(x.rent, RENTL);
  var gear = (x.gear || []).filter(function (k) { return GEAR[k]; });
  if (p.rent === 'yes') gear = Object.keys(GEAR);
  if (p.rent === 'part') { p.gear = gear; p.items = gear.map(function (k) { return GEAR[k]; }).join(', '); }
  else if (p.rent === 'yes') { p.gear = gear; p.items = gear.map(function (k) { return GEAR[k]; }).join(', '); }
  else { p.gear = []; p.items = ''; }
  ['h', 'w'].forEach(function (k) { var n = Math.round(+x[k] || 0); p[k] = (p.rent === 'yes' || p.rent === 'part') && n > 0 && n < 1000 ? n : ''; });
  p.s = p.rent === 'yes' || p.rent === 'part' ? shoeRaw_(x.s) : '';
  var med = (x.med || []).filter(function (k) { return k === 'none' || MED[k]; });
  if (med.length > 1) med = med.filter(function (k) { return k !== 'none'; });
  p.med = med;
  return p;
}
function bookingEdit_(q) {
  var id = String(q.id || '').trim().toUpperCase();
  if (!/^FD-\d{6}-[A-Z0-9]{4}$/.test(id)) return { ok: false, error: 'bad_id' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var r = findRow_(id); if (!r) return { ok: false, error: 'not_found' };
    var v = r.v, o; try { o = JSON.parse(v['원본'] || '{}'); } catch (x) { o = {}; }
    var oldName = String(v['대표자']), oldN = +v['인원'], oldStart = fmt_(v['시작일']), oldDays = +v['일수'] || 1;
    var before = editSnap_(v);
    var t = function (x, m) { return String(x == null ? '' : x).replace(/^\s+|\s+$/g, '').slice(0, m); };
    var f = q.fields || {};
    if ('대표자' in f) { if (!t(f['대표자'], 60)) return { ok: false, error: 'bad_name' }; setCell_(r, '대표자', t(f['대표자'], 60)); }
    if ('전화' in f) setCell_(r, '전화', t(f['전화'], 40));
    if ('이메일' in f) { var em = t(f['이메일'], 120); if (em && !/^\S+@\S+\.\S+$/.test(em)) return { ok: false, error: 'bad_email' }; setCell_(r, '이메일', em); }
    if ('요청 사항' in f) setCell_(r, '요청 사항', t(f['요청 사항'], 2000));
    if ('숙소' in f) {
      var h = t(f['숙소'], 120);
      o.hotel = h ? h : 'later'; o.hotelOther = ''; o.selfMeet = false;
      setCell_(r, '숙소', h || '미정');
    }
    if ('시작일' in f || '일수' in f) {
      var st;
      st = '시작일' in f ? t(f['시작일'], 10) : oldStart;
      var dn = '일수' in f ? Math.max(1, Math.min(14, parseInt(f['일수'], 10) || 1)) : oldDays;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(st)) return { ok: false, error: 'bad_date' };
      setCell_(r, '시작일', st); setCell_(r, '일수', dn);
    }
    if (q.people) {
      var old = o.people || [];
      if (q.people.some(function (x) { return x && x.birth && !birth_(x.birth); })) return { ok: false, error: 'bad_birth' };
      if (q.people.some(function (x) { return x && x.email && !email_(x.email); })) return { ok: false, error: 'bad_email' };
      var people = q.people.slice(0, 12).map(function (x, i) { return cleanPerson_(x || {}, old[+x.from] || old[i] || {}); });
      if (!people.length) return { ok: false, error: 'bad_people' };
      if (people.some(function (p) { return !p.name; })) return { ok: false, error: 'bad_name' };
      if (padi_(r.v['코스'])) people.forEach(function (p) { if (p.birth) { p.age = ageBand_(ageAt_(p.birth, fmt_(r.v['시작일']))); p.age60 = p.age === '60'; } });
      people.forEach(function (p) { p.doc60 = doc60_(p, r.v['코스']); });   // 앱에서 나이를 고쳐도 강습 60세 기준을 다시 적용
      o.people = people;
      setCell_(r, '인원', people.length);
      setCell_(r, '참가자', people.map(personText_).join('\n'));
      setCell_(r, '렌탈', people.map(rentText_).join('\n'));
      setCell_(r, '건강 확인', people.map(medText_).join('\n'));
    }
    setCell_(r, '원본', JSON.stringify(o));
    setCell_(r, '추가 입력 필요', missingText_(o.people || [], { hotel: o.hotel }));
    editLog_(id, before, editSnap_(r.v));
    var ev = getEvent_(r.v), warn = '';
    if (ev) {
      var c = courseOf_(v['코스']), nv = r.v;
      if (c && (String(nv['대표자']) !== oldName || +nv['인원'] !== oldN)) {
        var tt = ev.getTitle(), was = oldName + oldN + c.word;
        if (tt === was || tt === '(가)' + was) ev.setTitle((tt.indexOf('(가)') === 0 ? '(가)' : '') + nv['대표자'] + nv['인원'] + c.word);
        else warn = 'title';
      }
      var ns = fmt_(nv['시작일']), nd = +nv['일수'] || 1;
      if (ns !== oldStart || nd !== oldDays) ev.setAllDayDates(new Date(ns + 'T00:00:00+09:00'), new Date(addDays_(ns, nd) + 'T00:00:00+09:00'));
      ev.setDescription(descOf_(nv, memoOf_(ev.getDescription())));
    } else warn = 'no_event';
    return { ok: true, warn: warn };
  } finally { lock.releaseLock(); }
}

// 앱에서 '확정으로 바꾸기': 유님이 결제(현금·계좌 등)를 직접 확인한 뒤 누릅니다.
// Square 결제 링크는 지워 두 번 결제되지 않게 하고, 확정 메일(면책서류 링크)은 고른 경우에만 보냅니다.
function manualConfirm_(req) {
  var id = String(req.id || '').trim().toUpperCase();
  if (!/^FD-\d{6}-[A-Z0-9]{4}$/.test(id)) return { ok: false, error: 'bad_id' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var r = findRow_(id); if (!r) return { ok: false, error: 'not_found' };
    var st = String(r.v['상태']);
    if (['결제 대기', '입금 대기', '확인 필요'].indexOf(st) < 0) return { ok: false, error: 'bad_status', status: st };
    try { dropLink_(id); } catch (x) {}
    var how = String(req.payWay || '').slice(0, 30);
    if (how) setCell_(r, '확인 사유', (r.v['확인 사유'] ? r.v['확인 사유'] + '\n' : '') + '앱에서 확정: ' + how + ' (' + Utilities.formatDate(new Date(), CFG.TZ, 'MM-dd HH:mm') + ')');
    confirm_(r, !req.mail);
    try { syncEvent_(findRow_(id)); } catch (x) {}
    return { ok: true, status: '확정' };
  } finally { lock.releaseLock(); }
}

// 여러 캘린더의 일정을 한 번에(동시에) 읽습니다. 구글 캘린더 API를 직접 부르고, 안 되면 하나씩 읽는 예전 방식으로 읽습니다.
function eventsOf_(ids, s, e) {
  var out = [], token = ScriptApp.getOAuthToken(), slow = [];
  var reqs = ids.map(function (id) {
    return { url: 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(id) + '/events?singleEvents=true&maxResults=2500&timeMin=' +
      encodeURIComponent(s.toISOString()) + '&timeMax=' + encodeURIComponent(e.toISOString()) + '&fields=' + encodeURIComponent('items(id,iCalUID,summary,description,location,colorId,start,end,status)'),
      headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true };
  });
  var res = [];
  try { res = UrlFetchApp.fetchAll(reqs); } catch (x) { res = []; }
  ids.forEach(function (id, k) {
    var rr = res[k], j = null;
    if (rr && rr.getResponseCode() === 200) { try { j = JSON.parse(rr.getContentText()); } catch (x) {} }
    if (!j) { slow.push(id); return; }
    (j.items || []).forEach(function (it) {
      if (it.status === 'cancelled') return;
      var all = !!(it.start && it.start.date);
      var tm = function (o) { return all ? o.date : Utilities.formatDate(new Date(o.dateTime), CFG.TZ, "yyyy-MM-dd'T'HH:mm"); };
      out.push({ cal: id, id: it.iCalUID || it.id, title: it.summary || '', all: all, color: it.colorId || '',
        start: tm(it.start), end: tm(it.end), desc: it.description || '', loc: it.location || '' });
    });
  });
  slow.forEach(function (id) {
    var cal = null;
    try { cal = CalendarApp.getCalendarById(id); } catch (x) {}
    if (!cal) return;
    cal.getEvents(s, e).forEach(function (ev) {
      var all = ev.isAllDayEvent(), color = '';
      try { color = String(ev.getColor() || ''); } catch (x) {}
      out.push({ cal: id, id: ev.getId(), title: ev.getTitle(), all: all, color: color,
        start: all ? fmt_(ev.getAllDayStartDate()) : Utilities.formatDate(ev.getStartTime(), CFG.TZ, "yyyy-MM-dd'T'HH:mm"),
        end: all ? fmt_(ev.getAllDayEndDate()) : Utilities.formatDate(ev.getEndTime(), CFG.TZ, "yyyy-MM-dd'T'HH:mm"),
        desc: String(ev.getDescription() || ''), loc: String(ev.getLocation() || '') });
    });
  });
  return out;
}

// 시트의 '원본'(손님이 입력한 그대로의 자료)을 앱에서 읽기 쉬운 한국어 표로 바꿉니다.
function rawView_(raw) {
  var o; try { o = JSON.parse(raw || '{}'); } catch (x) { return raw ? [{ title: '원본', rows: [['내용', String(raw)]] }] : []; }
  var out = [], SEX = { m: '남', f: '여' }, RENT = { yes: '풀렌탈', part: '일부 렌탈', no: '필요 없음', later: '나중에 입력', ask: '미정(상담)' };
  var known = ['name', 'sex', 'birth', 'email', 'age', 'age60', 'org', 'level', 'logs', 'last', 'lastPlace', 'rent', 'gear', 'items', 'h', 'w', 's', 'med', 'doc60'];
  (o.people || []).forEach(function (p, i) {
    var med = (p.med || []).map(function (k) { return k === 'none' ? '해당 없음' : (MED[k] || k); });
    var rows = [['이름', p.name], ['성별', SEX[p.sex] || p.sex], ['나이', AGE[p.age] || (p.age60 ? '만 60세 이상' : p.age)],
      ['생년월일', p.birth], ['이메일', p.email],
      ['자격 단체', ORG[p.org] || p.org], ['자격', LV[p.level] || p.level], ['다이빙 횟수', LOGS[p.logs] || p.logs],
      ['마지막 다이빙', LAST[p.last] || p.last], ['마지막 장소', p.lastPlace], ['렌탈', RENT[p.rent] || p.rent],
      ['렌탈 장비', p.items || (p.gear || []).map(function (k) { return GEAR[k] || k; }).join(', ')],
      ['키', p.h ? p.h + 'cm' : ''], ['몸무게', p.w ? p.w + 'kg' : ''], ['발 크기', shoeText_(p)],
      ['건강 사전확인', med.join(', ')]];
    Object.keys(p).forEach(function (k) { if (known.indexOf(k) < 0) rows.push([k, typeof p[k] === 'object' ? JSON.stringify(p[k]) : p[k]]); });
    out.push({ title: '참가자 ' + (i + 1), rows: rows });
  });
  var etc = [['숙소', hotelText_(o)], ['접수 경로', o.src === 'ai' ? 'AI 상담' : o.src]];
  Object.keys(o).forEach(function (k) { if (['people', 'hotel', 'hotelOther', 'selfMeet', 'src'].indexOf(k) < 0) etc.push([k, typeof o[k] === 'object' ? JSON.stringify(o[k]) : o[k]]); });
  out.push({ title: '그 밖의 입력', rows: etc });
  out.forEach(function (sec) { sec.rows = sec.rows.filter(function (r) { return r[1] !== undefined && r[1] !== null && String(r[1]) !== ''; }).map(function (r) { return [r[0], String(r[1])]; }); });
  return out;
}

// '관리 기록'·'손님' 탭이 없으면 만듭니다. 열이 모자라면 오른쪽에 붙입니다.
function tab_(name, cols) {
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID')), sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(cols); sh.setFrozenRows(1); return sh; }
  var head = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
  cols.forEach(function (c) { if (head.indexOf(c) < 0) { head.push(c); sh.getRange(1, head.length).setValue(c); } });
  return sh;
}
function notesMap_() {
  var sh = tab_(NOTE_SHEET, NOTE_COLS), data = sh.getDataRange().getValues(), head = data[0], map = {};
  for (var i = 1; i < data.length; i++) {
    var v = rowObj_(head, data[i]);
    Object.keys(v).forEach(function (k) { if (v[k] instanceof Date) v[k] = Utilities.formatDate(v[k], CFG.TZ, 'yyyy-MM-dd HH:mm').replace(/ 00:00$/, ''); });
    if (v['일정 ID']) map[v['일정 ID']] = { row: i + 1, head: head, v: v, sh: sh };
  }
  return map;
}
function noteSave_(n) {
  var eid = String(n.eventId || '').slice(0, 300);
  if (!eid) return { ok: false, error: 'bad_request' };
  var clip = function (x, m) { return String(x == null ? '' : x).slice(0, m); };
  var way = PAY_WAYS.indexOf(n.payWay) >= 0 ? n.payWay : '';
  var msg = MESSENGERS.indexOf(n.messenger) >= 0 || OLD_MESSENGERS.indexOf(n.messenger) >= 0 ? n.messenger : '';
  var lic = LICENSE_WAYS.indexOf(n.license) >= 0 ? n.license : '';
  var balWay = BAL_WAYS.indexOf(n.balWay) >= 0 ? n.balWay : '';
  var bal = clip(n.balance, 40).trim(), balDate = /^\d{4}-\d{2}-\d{2}$/.test(n.balDate || '') ? n.balDate : '';
  var cal = clip(n.cal, 200);
  var link = clip(n.payLink, 500).trim();
  if (link && !/^https:\/\/[\w.-]+\//.test(link)) return { ok: false, error: 'bad_link' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    tab_(GUEST_SHEET, GUEST_COLS);   // 손님 데이터베이스 자리 (아직 앱에서 쓰지 않음)
    var map = notesMap_(), cur = map[eid], sh = tab_(NOTE_SHEET, NOTE_COLS);
    var v = cur ? cur.v : {};
    var linkChanged = (v['결제 링크'] || '') !== link;
    var row = { '일정 ID': eid, '예약번호': clip(n.bookingId, 20), '손님 ID': v['손님 ID'] || '', '날짜': clip(n.date, 10), '제목': clip(n.title, 200),
      '예약금 방식': way, '예약금': clip(n.amount, 40), '결제 링크': link, '결제 확인': linkChanged ? '' : (v['결제 확인'] || ''),
      '연락 메신저': msg, '메신저 아이디': clip(n.messengerId, 200), '메모': clip(n.memo, 5000), '라이센스 확인': lic, '수정 시각': new Date(),
      '캘린더': cal || v['캘린더'] || '', '잔금': bal, '잔금 방식': bal ? balWay : '', '잔금 받은 날': bal ? (balDate || clip(n.date, 10)) : '',
      // 카드(Square)가 아니게 바뀌면 연결해 둔 스퀘어 결제를 풉니다.
      '잔금 결제 ID': bal && balWay === '카드(Square)' ? (v['잔금 결제 ID'] || '') : '', '잔금 거래번호': bal && balWay === '카드(Square)' ? (v['잔금 거래번호'] || '') : '',
      '주문 ID': linkChanged ? '' : (v['주문 ID'] || '') };
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    var arr = head.map(function (h) { return cell_(row.hasOwnProperty(h) ? row[h] : (cur ? cur.v[h] : '')); });
    if (cur) sh.getRange(cur.row, 1, 1, arr.length).setValues([arr]); else sh.appendRow(arr);
    var saved = notesMap_()[eid];
    var balText = balLine_(saved.v), oldText = cur ? balLine_(v) : '';
    var calWarn = '';
    if (balText !== oldText) { if (!balanceToEvent_(saved.v['캘린더'], eid, balText)) calWarn = 'calendar'; }
    var cText = contactLine_(saved.v['연락 메신저'], saved.v['메신저 아이디']), cOld = cur ? contactLine_(v['연락 메신저'], v['메신저 아이디']) : '';
    if (cText !== cOld && (cText || cOld)) { if (!lineToEvent_(saved.v['캘린더'], eid, /^연락: .*(\n|$)/mg, cText, true)) calWarn = 'calendar'; }
    if (way === 'Square' && link && !/^결제 완료/.test(saved.v['결제 확인'] || '')) payCheck_(saved);
    return { ok: true, note: saved.v, warn: calWarn };
  } finally { lock.releaseLock(); }
}
// 캘린더 일정 설명에 남기는 잔금 한 줄. 스퀘어 결제를 연결했으면 거래번호(머니포워드 분개의 'お取引 No.')도 붙입니다.
function balLine_(v) {
  if (!v['잔금']) return '';
  return '잔금 받음: ' + v['잔금'] + (v['잔금 방식'] ? ' · ' + v['잔금 방식'] : '') + (v['잔금 거래번호'] ? ' No.' + v['잔금 거래번호'] : '') + ' · ' + (v['잔금 받은 날'] || '');
}
// 캘린더 일정 설명에 '잔금 받음: …' 한 줄을 넣거나 바꿉니다(text가 비면 지웁니다).
// 예약 일정은 메모 표시선 바로 아래(설명을 다시 써도 남는 자리), 그 밖의 일정은 설명 맨 끝에 둡니다.
function balanceToEvent_(calId, eid, text) { return lineToEvent_(calId, eid, /^잔금 받음: .*(\n|$)/mg, text); }
// 일정 설명에서 re에 맞는 줄을 지우고 text 한 줄을 메모 표시선 바로 아래(없으면 맨 끝)에 넣습니다. first=true면 다른 줄보다 위에 둡니다.
function lineToEvent_(calId, eid, re, text, first) {
  var ev = null, ids = calId ? [calId] : Object.keys(CFG.CAL).map(function (k) { return CFG.CAL[k]; });
  for (var i = 0; i < ids.length && !ev; i++) { try { ev = CalendarApp.getCalendarById(ids[i]).getEventById(eid); } catch (x) {} }
  if (!ev) return false;
  var t = textOf_(ev.getDescription()).replace(re, '').replace(/\s+$/, '');
  var k = t.indexOf(MEMO_LINE);
  if (text) {
    if (k >= 0) t = t.slice(0, k + MEMO_LINE.length) + '\n' + text + t.slice(k + MEMO_LINE.length);
    else if (first && t) t = text + '\n\n' + t;
    else t = (t ? t + '\n\n' : '') + text;
  }
  ev.setDescription(t);
  return true;
}
// Square 결제 링크 → 주문 → 결제 여부. 결과를 '결제 확인' 칸에 적습니다.
function payCheck_(n) {
  var v = n.v, set = function (k, val) { n.sh.getRange(n.row, n.head.indexOf(k) + 1).setValue(val); v[k] = val; };
  if (v['예약금 방식'] !== 'Square' || !v['결제 링크']) return;
  if (!prop_('SQUARE_TOKEN')) { set('결제 확인', '확인 불가(Square 열쇠 없음)'); return; }
  var oid = v['주문 ID'];
  if (!oid) {
    var want = String(v['결제 링크']).replace(/[?#].*$/, '').replace(/\/$/, ''), cursor = '', found = null;
    for (var p = 0; p < 10 && !found; p++) {
      var res = square_('get', '/online-checkout/payment-links' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : ''));
      if (!res) break;
      (res.payment_links || []).forEach(function (l) {
        if ([l.url, l.long_url].some(function (u) { return u && String(u).replace(/[?#].*$/, '').replace(/\/$/, '') === want; })) found = l;
      });
      cursor = res.cursor || '';
      if (!cursor) break;
    }
    if (!found) { set('결제 확인', '링크를 Square에서 찾지 못함'); return; }
    oid = found.order_id; set('주문 ID', oid);
  }
  var o = square_('get', '/orders/' + oid), order = o && o.order;
  if (!order) { set('결제 확인', '확인 실패(다시 시도)'); return; }
  var paid = order.state === 'COMPLETED' || ((order.tenders || []).length && order.net_amount_due_money && order.net_amount_due_money.amount === 0);
  set('결제 확인', paid ? '결제 완료 ' + Utilities.formatDate(new Date(order.closed_at || order.updated_at || Date.now()), CFG.TZ, 'MM-dd HH:mm') : '미결제 (' + Utilities.formatDate(new Date(), CFG.TZ, 'MM-dd HH:mm') + ' 확인)');
}
// 10분 점검 때: 아직 결제 전인 Square 링크(투어일 14일 전 ~ 투어 후 3일)를 다시 확인합니다.
function checkNoteLinks_() {
  if (!prop_('SQUARE_TOKEN')) return;
  var map = notesMap_(), from = addDays_(fmt_(new Date()), -3), to = addDays_(fmt_(new Date()), 60), n = 0;
  Object.keys(map).forEach(function (k) {
    var x = map[k], v = x.v;
    if (n >= 20 || v['예약금 방식'] !== 'Square' || !v['결제 링크'] || /^결제 완료|찾지 못함/.test(v['결제 확인'] || '')) return;
    var d = String(v['날짜'] || '');
    if (d && (d < from || d > to)) return;
    n++; payCheck_(x);
    if (/^결제 완료/.test(v['결제 확인'] || '')) tg_('[결제 완료] ' + v['제목'] + (d ? '\n날짜 ' + d : '') + '\n관리 앱에 적어 두신 Square 링크가 결제되었습니다.' + (v['예약금'] ? ' 예약금 ' + tgMoney_(v['예약금']) : ''));
  });
}

// ===================== 캘린더 =====================
function makeEvent_(b, c, start, days, n, id, row) {
  var cal = CalendarApp.getCalendarById(CFG.CAL[c.cal]);
  var s = new Date(start + 'T00:00:00+09:00'), e = new Date(addDays_(start, days) + 'T00:00:00+09:00');
  var title = '(가)' + b.name + n + c.word;
  var ev = cal.createAllDayEvent(title, s, e, { description: descOf_(row, contactLine_('이메일', row['이메일'])) });   // 처음 연락은 메일. 바뀌면 앱이나 캘린더에서 고칩니다.
  try { ev.removeAllReminders(); } catch (x) {}   // 유님 요청: 예약 일정은 알림 없음
  try { ev.setColor(CalendarApp.EventColor.YELLOW); } catch (x) {}   // 가예약 = 바나나 (유님 캘린더 규칙)
  return ev.getId();
}

// ===================== 캘린더 일정 설명 =====================
// 예약 일정 설명은 "항목: 내용"으로 묶어 씁니다. 표시선 아래는 유님이 직접 적는 메모 자리이며, 설명을 다시 쓸 때도 그대로 둡니다.
var MEMO_LINE = '────────── 아래는 직접 적는 메모 ──────────';
var SEXL = { m: '남', f: '여' };
var RENTL = { yes: '풀렌탈', part: '일부 렌탈', no: '필요 없음', later: '나중에 입력', ask: '미정(상담)' };
function personLines_(p, i) {
  var head = (i + 1) + ') ' + (p.name || '(이름 없음)');
  var who = [SEXL[p.sex] || '', AGE[p.age] || (p.age60 ? '만 60세 이상' : '')].filter(String).join(', ');
  var out = [head + (who ? ' (' + who + ')' : '')];
  var lic = [ORG[p.org] || '', LV[p.level] || ''].filter(String).join(' ');
  if (p.birth) out.push('   생년월일: ' + p.birth);
  if (p.email) out.push('   이메일: ' + p.email);
  if (lic) out.push('   자격: ' + lic);
  var dv = [LOGS[p.logs] ? '횟수 ' + LOGS[p.logs] : '', LAST[p.last] ? '마지막 ' + LAST[p.last] : '', p.lastPlace ? '장소 ' + p.lastPlace : ''].filter(String).join(' · ');
  if (dv) out.push('   다이빙: ' + dv);
  if (p.rent) {
    var size = (p.rent === 'yes' || p.rent === 'part') ? [p.h ? p.h + 'cm' : '', p.w ? p.w + 'kg' : '', p.s ? '신발 ' + shoeText_(p) : ''].filter(String).join(' / ') : '';
    out.push('   렌탈: ' + (RENTL[p.rent] || p.rent) + (p.rent === 'part' && p.items ? ' (' + p.items + ')' : '') + (size ? ' · ' + size : ''));
  }
  if (needDoctor_(p)) out.push('   건강: 의사 소견서 필요');
  return out;
}
function descOf_(row, memo) {
  var o; try { o = JSON.parse(row['원본'] || '{}'); } catch (x) { o = {}; }
  var days = +row['일수'] || 1, start = fmt_(row['시작일']);
  var out = ['예약번호: ' + row['예약번호'], '접수: ' + whenText_(row['접수 시각']) + (row['접수 경로'] ? ' (' + row['접수 경로'] + ')' : ''), '코스: ' + row['코스'],
    '날짜: ' + start + (days > 1 ? ' ~ ' + addDays_(start, days - 1) + ' (' + days + '일)' : ''), '인원: ' + row['인원'] + '명', '',
    '대표자: ' + row['대표자'], '전화: ' + row['전화'], '이메일: ' + row['이메일'], '숙소: ' + (row['숙소'] || '미정')];
  var people = o.people || [];
  if (people.length) { out.push('', '[참가자]'); people.forEach(function (p, i) { out = out.concat(personLines_(p, i)); }); }
  else if (row['참가자']) out.push('', '[참가자]', String(row['참가자']));
  if (row['요청 사항']) out.push('', '[요청 사항]', String(row['요청 사항']));
  if (row['확인 사유']) out.push('', '[확인 사유]', String(row['확인 사유']));
  out.push('', MEMO_LINE);
  return out.join('\n') + (memo ? '\n' + memo : '');
}
// 구글 캘린더에서 고친 설명은 HTML(<br> 등)이 섞여 있어 글자만 남깁니다.
function textOf_(d) {
  d = String(d || '');
  if (!/<[a-z\/][^>]*>|&[a-z#0-9]+;/i.test(d)) return d;
  return d.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d)>/gi, '\n').replace(/<li[^>]*>/gi, '• ').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '');
}
// 설명에서 유님이 직접 적은 부분만 꺼냅니다. 옛 형식(예약번호 FD-…)은 자동 부분과 [추가 입력] 부분을 뺍니다.
function memoOf_(desc) {
  var t = textOf_(desc), i = t.indexOf(MEMO_LINE);
  if (i >= 0) return t.slice(i + MEMO_LINE.length).replace(/^\s+|\s+$/g, '');
  if (!/^예약번호 FD-/.test(t)) return t.replace(/^\s+|\s+$/g, '');
  var j = t.indexOf('\n\n'); if (j < 0) return '';
  var rest = t.slice(j).replace(/\[추가 입력 [^\]]*\]\n렌탈\n[\s\S]*?\n숙소 [^\n]*/g, '');
  return rest.replace(/^\s+|\s+$/g, '');
}
// 예약 시트 한 줄의 내용으로 캘린더 일정 설명을 다시 씁니다(메모는 그대로).
function syncEvent_(r) {
  var ev = getEvent_(r.v); if (!ev) return false;
  ev.setDescription(descOf_(r.v, memoOf_(ev.getDescription())));
  return true;
}
// 한 번만 실행: 지금까지 들어온 예약 일정의 설명을 새 형식으로 바꾸고 알림을 없앱니다. dry=true면 바꾸지 않고 기록만 남깁니다.
function fixBookingEvents(dry) {
  var sh = sheet_(), data = sh.getDataRange().getValues(), head = data[0], n = 0;
  for (var i = 1; i < data.length; i++) {
    var v = rowObj_(head, data[i]); if (!v['캘린더 일정 ID']) continue;
    var ev = getEvent_(v); if (!ev) continue;
    var memo = memoOf_(ev.getDescription());
    Logger.log(v['예약번호'] + ' | ' + ev.getTitle() + ' | 메모로 남길 내용: ' + (memo ? JSON.stringify(memo) : '(없음)'));
    if (dry === true) continue;
    ev.setDescription(descOf_(v, memo));
    try { ev.removeAllReminders(); } catch (x) {}
    n++;
  }
  Logger.log('바꾼 일정 ' + n + '개');
}
function fixBookingEventsDryRun() { fixBookingEvents(true); }

// 일정 색을 지워 캘린더 원래 색으로 되돌립니다. CalendarApp의 setColor('')는 색을 지우지 못해 Calendar REST로 colorId를 비웁니다.
function clearColor_(ev) {
  var token = ScriptApp.getOAuthToken(), uid = ev.getId(), rid = uid.replace(/@google\.com$/, '');
  var calId = '';
  try { calId = ev.getOriginalCalendarId(); } catch (x) {}
  var cals = calId ? [calId] : Object.keys(CFG.CAL).map(function (k) { return CFG.CAL[k]; });
  var opt = function (body) { return { method: 'patch', contentType: 'application/json', payload: JSON.stringify(body), headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true }; };
  for (var i = 0; i < cals.length; i++) {
    var url = 'https://www.googleapis.com/calendar/v3/calendars/' + encodeURIComponent(cals[i]) + '/events/' + encodeURIComponent(rid);
    var res = UrlFetchApp.fetch(url, opt({ colorId: null }));
    if (res.getResponseCode() === 200 && !JSON.parse(res.getContentText()).colorId) return true;
    var res2 = UrlFetchApp.fetch(url, opt({ colorId: '' }));
    if (res2.getResponseCode() === 200 && !JSON.parse(res2.getContentText()).colorId) return true;
    Logger.log('색 지우기 실패 ' + cals[i] + ' ' + res.getResponseCode() + ' / ' + res2.getResponseCode() + ' ' + res2.getContentText().slice(0, 200));
  }
  return false;
}
// 한 번만 실행: 이미 확정된 예약인데 일정이 아직 바나나 색으로 남은 것을 원래 색으로 되돌립니다.
function fixConfirmedColors() {
  var sh = sheet_(), data = sh.getDataRange().getValues(), head = data[0], n = 0;
  for (var i = 1; i < data.length; i++) {
    var v = rowObj_(head, data[i]);
    if (String(v['상태']).trim() !== '확정') continue;
    var ev = getEvent_(v);
    Logger.log(v['예약번호'] + ' ' + v['대표자'] + ' 일정 ' + (ev ? '있음, 색 ' + ev.getColor() : '없음'));
    if (ev && String(ev.getColor()) && clearColor_(ev)) n++;
  }
  Logger.log('원래 색으로 되돌린 일정: ' + n + '건');
}
function getEvent_(v) {
  var id = v['캘린더 일정 ID']; if (!id) return null;
  for (var k in CFG.CAL) { try { var ev = CalendarApp.getCalendarById(CFG.CAL[k]).getEventById(id); if (ev) return ev; } catch (x) {} }
  return null;
}

// ===================== 공석 자료 =====================
function availability_() {
  var url = prop_('AVAIL_URL');
  var map = {};
  if (!url) return map;
  try {
    var data = JSON.parse(UrlFetchApp.fetch(url, { muteHttpExceptions: true }).getContentText());
    (data.days || []).forEach(function (d) { map[d.date] = d; });
  } catch (x) {}
  return map;
}

// ===================== 오픈워터 1명 더 모집 =====================
// 혼자 예약해 확정된 오픈워터 날짜를 홈페이지(/api/pairs)와 '인스타 게시' 탭에 올립니다. 이름·연락처는 내보내지 않고 날짜와 언어만 씁니다.
//  - 양식에서 모집에 동의한 예약만 올립니다(원본의 pair). 시작 8일 전까지만 올립니다.
//  - 겹치는 날짜에 다른 PADI 강습 예약이 들어오거나 공석 달력이 마감이 되면 저절로 내려갑니다.
//  - 카카오톡 등으로 받은 예약은 캘린더 일정 설명에 '1명 모집: 한국어'(또는 영어·일본어)라고 적으면 올라갑니다. 지우면 내려갑니다.
var PAIR_AHEAD = 8, PAIR_TAB = '인스타 게시', PAIR_COLS = ['올린 시각', '키', '시작일', '언어', '사진', '글', '게시 상태', '게시 주소'];
var PAIR_LANG = { '한국어': 'ko', '영어': 'en', '일본어': 'ja' };
function pairOk_(v) { try { return JSON.parse(v['원본'] || '{}').pair === true; } catch (x) { return false; } }
function pairs_() {
  var today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd'), from = addDays_(today, PAIR_AHEAD);
  var sh = sheet_(), data = sh.getDataRange().getValues(), head = data[0], act = [], found = {};
  for (var i = 1; i < data.length; i++) {
    var v = rowObj_(head, data[i]);
    if (!padi_(v['코스']) || ['확정', '결제 대기', '확인 필요', '입금 대기'].indexOf(v['상태']) < 0) continue;
    act.push({ date: fmt_(v['시작일']), solo: v['상태'] === '확정' && v['코스'] === COURSES.ow.n && +v['인원'] === 1 && pairOk_(v), lang: langOf_(v) });
  }
  var hit = function (a, b) { return a === b || addDays_(a, 1) === b || addDays_(b, 1) === a; };
  act.forEach(function (a) {
    if (!a.solo || a.date < from) return;
    if (act.filter(function (b) { return hit(a.date, b.date); }).length === 1) found[a.date + '|' + a.lang] = 1;
  });
  eventsOf_([CFG.CAL.scuba], new Date(from + 'T00:00:00+09:00'), new Date(addDays_(from, 200) + 'T00:00:00+09:00')).forEach(function (e) {
    var m = e.all && e.start >= from && !CANCEL_TITLE.test(e.title) && textOf_(e.desc).match(/1명\s*모집\s*[:：]?\s*(한국어|영어|일본어)/);
    if (m && act.filter(function (b) { return hit(e.start, b.date); }).length <= 1) found[e.start + '|' + PAIR_LANG[m[1]]] = 1;
  });
  var av = availability_();
  return Object.keys(found).sort().map(function (k) { var p = k.split('|'); return { date: p[0], lang: p[1] }; })
    .filter(function (p) { var d = av[p.date]; return !!d && d.courseStart !== 'closed'; });
}
function pairDate_(d, lang) {
  var f = function (s) { var p = s.split('-'), w = new Date(s + 'T00:00:00Z').getUTCDay();
    return lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][w] + ', ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][p[1] - 1] + ' ' + (+p[2])
      : lang === 'ja' ? (+p[1]) + '月' + (+p[2]) + '日(' + '日月火水木金土'.charAt(w) + ')' : (+p[1]) + '월 ' + (+p[2]) + '일(' + '일월화수목금토'.charAt(w) + ')'; };
  return f(d) + (lang === 'en' ? ' - ' : ' ~ ') + f(addDays_(d, 1));
}
function pairCaption_(d, lang) {
  var when = pairDate_(d, lang);
  return L_(lang, {
    ko: '오키나와 PADI 오픈워터, 함께할 1명을 모집합니다.\n\n날짜: ' + when + '\n요금: 1인 ¥65,000 (싱글차지 없음)\n포함: PADI eLearning 교재, 라이센스 발급비, 장비 렌탈, 나하 국제거리 주변 숙소 픽업·드롭\n강습: 한국어\n\n예약은 프로필 링크의 홈페이지에서 받습니다. 모집이 끝나면 홈페이지 날짜 목록에서 사라지니, 신청 전에 확인해 주십시오.\n\n#오키나와다이빙 #오키나와오픈워터 #오픈워터 #스쿠버다이빙 #오키나와여행',
    en: 'PADI Open Water in Okinawa: one more student wanted.\n\nDates: ' + when + '\nPrice: ¥65,000 per person (no single charge)\nIncluded: PADI eLearning, certification fee, gear rental, pickup around Kokusai-dori in Naha\nTaught in English\n\nBook on our website (link in profile). Once the spot is taken, the dates disappear from the website, so please check there first.\n\n#okinawadiving #padiopenwater #learntodive #okinawa #scubadiving',
    ja: '沖縄でPADIオープン・ウォーター、一緒に受講する方をあと1名様募集します。\n\n日程: ' + when + '\n料金: お一人¥65,000(シングルチャージなし)\n含まれるもの: PADI eLearning教材、認定証発行料、器材レンタル、那覇・国際通り周辺ホテルの送迎\n講習: 日本語\n\nご予約はプロフィールのリンク先ホームページで承ります。募集が終わるとホームページの日程から消えますので、お申し込み前にご確認ください。\n\n#沖縄ダイビング #オープンウォーター #ダイビングライセンス #沖縄旅行 #スキューバダイビング'
  });
}
// 10분 점검 때 새로 모집하는 날짜를 '인스타 게시' 탭에 한 줄씩 적습니다. 이 탭의 줄을 igPost_()가 인스타그램에 올립니다. 같은 날짜·언어는 한 번만 적습니다.
function pairPost_() {
  var list = pairs_(); if (!list.length) return;
  var sh = tab_(PAIR_TAB, PAIR_COLS), old = sh.getDataRange().getValues().map(function (r) { return String(r[1]); });
  list.forEach(function (p) {
    var key = p.date + '|' + p.lang; if (old.indexOf(key) >= 0) return;
    sh.appendRow([new Date(), key, "'" + p.date, p.lang, 'https://flaredive.com/pair-image/' + p.lang + '-' + p.date + '.jpg', pairCaption_(p.date, p.lang)]);
    tg_('[1명 더 모집] 오픈워터 ' + pairDate_(p.date, 'ko') + ' · ' + { ko: '한국어', en: '영어', ja: '일본어' }[p.lang] + '\n홈페이지에 모집 날짜를 올렸습니다.');
  });
}
// 혼자 예약한 두 분이 같은 날짜로 모두 확정되면 유님께 알립니다.
function pairMatched_(r) {
  if (r.v['코스'] !== COURSES.ow.n || +r.v['인원'] !== 1) return;
  var data = sheet_().getDataRange().getValues(), head = data[0], day = fmt_(r.v['시작일']), n = 0;
  for (var i = 1; i < data.length; i++) { var v = rowObj_(head, data[i]); if (v['상태'] === '확정' && v['코스'] === COURSES.ow.n && +v['인원'] === 1 && fmt_(v['시작일']) === day) n++; }
  if (n === 2) tg_('[짝이 정해졌습니다] 오픈워터 ' + pairDate_(day, 'ko') + '\n두 분 모두 싱글차지 없이 1인 ¥65,000입니다. 먼저 예약하신 분께 알려 주십시오.');
}

// ===================== 인스타그램 자동 게시 =====================
// '인스타 게시' 탭에서 아직 올리지 않은 줄을 Instagram API로 샵 계정에 올립니다. 스크립트 속성 IG_TOKEN 이 있을 때만 움직입니다.
//  - 열쇠를 넣으면 10분 안에 계정과 게시 권한을 확인하고 텔레그램으로 결과를 알립니다. 샵 계정이 아니면 올리지 않습니다.
//  - 열쇠는 샵 비즈니스(FLARE Dive&Travel)의 시스템 사용자 토큰입니다. 매일 아침 아직 쓸 수 있는지 확인하고, 막히면 한 번 알립니다.
//  - 오류 글에 열쇠가 섞일 수 있어, 기록과 알림에는 Meta가 준 오류 번호만 남깁니다.
var IG = { API: 'https://graph.facebook.com', VER: 'v27.0', USER: 'flare_dive_travel' };
function igCall_(method, path, params) {
  var q = [], p = params || {}; p.access_token = prop_('IG_TOKEN').trim();
  for (var k in p) q.push(encodeURIComponent(k) + '=' + encodeURIComponent(p[k]));
  var opt = { method: method, muteHttpExceptions: true }, url = IG.API + path;
  if (method === 'post') opt.payload = p; else url += '?' + q.join('&');
  try {
    var res = UrlFetchApp.fetch(url, opt), j = JSON.parse(res.getContentText());
    if (res.getResponseCode() === 200 && !j.error) return j;
    return { fail: 'Meta 오류 ' + ((j.error && j.error.code) || res.getResponseCode()) };
  } catch (x) { return { fail: '연결 실패' }; }
}
function igState_() { try { return JSON.parse(prop_('IG_STATE') || '{}'); } catch (x) { return {}; } }
function igSave_(o) { PropertiesService.getScriptProperties().setProperty('IG_STATE', JSON.stringify(o)); }
function igMark_(t) { return sha_(t).slice(0, 16); }
function sha_(t) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t)); }
// 열쇠로 다룰 수 있는 계정 중 샵 계정을 찾습니다.
function igFind_() {
  var j = igCall_('get', '/' + IG.VER + '/me/assigned_instagram_accounts', { fields: 'id,username', limit: 50 });
  if (j.fail) return j;
  var hit = (j.data || []).filter(function (a) { return a.username === IG.USER; })[0];
  return hit ? { id: hit.id } : { fail: '이 열쇠에 @' + IG.USER + ' 계정이 연결되어 있지 않습니다.' };
}
// 새 열쇠가 들어오면 한 번 확인합니다.
function igConnect_() {
  var tok = prop_('IG_TOKEN').trim(); if (!tok) return;
  var mark = igMark_(tok); if (igState_().mark === mark) return;
  var st = { mark: mark, at: Date.now(), ok: false }, found = igFind_(), why = found.fail || '';
  if (why === '연결 실패') return;   // 잠깐 끊긴 것이면 다음 점검 때 다시
  if (!why) {
    var lim = igCall_('get', '/' + IG.VER + '/' + found.id + '/content_publishing_limit', { fields: 'quota_usage' });
    if (lim.fail === '연결 실패') return;
    if (lim.fail) why = '게시 권한(instagram_content_publish)이 없는 것으로 보입니다. ' + lim.fail;
  }
  if (!why) { st.ok = true; st.id = String(found.id); }
  igSave_(st);
  tg_(st.ok ? '[인스타그램 연결 완료] @' + IG.USER + ' 계정에 자동으로 올릴 수 있습니다.' : '[인스타그램 연결 안 됨] ' + why);
}
function igCheck_() {
  var st = igState_(); if (!st.ok || !prop_('IG_TOKEN')) return;
  var why = igFind_().fail || '';
  if (why === '연결 실패') return;
  if (why && !st.warned) tg_('[인스타그램 연결 끊김] ' + why + '\n열쇠를 새로 받아 IG_TOKEN 에 넣어 주십시오.');
  if (!!why !== !!st.warned) { st.warned = !!why; igSave_(st); }
}
// 한 번에 한 줄만 올립니다. 발행 직전에 '게시 중'으로 적어 두어, 도중에 끊겨도 같은 글을 두 번 올리지 않습니다.
function igPost_() {
  var st = igState_(); if (!st.ok || !prop_('IG_TOKEN')) return;
  var sh = tab_(PAIR_TAB, PAIR_COLS), data = sh.getDataRange().getValues(), head = data[0], open = null;
  var cS = head.indexOf('게시 상태') + 1, cU = head.indexOf('게시 주소') + 1;
  for (var i = 1; i < data.length; i++) {
    var v = rowObj_(head, data[i]), s = String(v['게시 상태'] || '');
    if (!v['키'] || (s && !/^다시 시도 [12]$/.test(s))) continue;
    var set = function (t) { sh.getRange(i + 1, cS).setValue(t); SpreadsheetApp.flush(); };
    if (!open) open = pairs_().map(function (p) { return p.date + '|' + p.lang; });
    if (open.indexOf(String(v['키'])) < 0) { set('모집 종료로 올리지 않음'); continue; }
    var again = function (why) {
      var n = s ? +s.slice(-1) + 1 : 1;
      set(n > 2 ? '실패: ' + why : '다시 시도 ' + n);
      if (n > 2) tg_('[인스타그램 게시 실패] 오픈워터 ' + v['키'].split('|')[0] + '\n' + why + '\n홈페이지에는 그대로 올라가 있습니다.');
    };
    var c = igCall_('post', '/' + IG.VER + '/' + st.id + '/media', { image_url: v['사진'], caption: v['글'] });
    if (!c.id) { again(c.fail || '사진 등록 실패'); return; }
    var code = '';
    for (var k = 0; k < 8 && code !== 'FINISHED' && code !== 'ERROR'; k++) { Utilities.sleep(4000); code = igCall_('get', '/' + IG.VER + '/' + c.id, { fields: 'status_code' }).status_code || ''; }
    if (code !== 'FINISHED') { again('사진 처리 ' + (code || '지연')); return; }
    set('게시 중');
    var p = igCall_('post', '/' + IG.VER + '/' + st.id + '/media_publish', { creation_id: c.id });
    if (!p.id) { set('확인 필요'); tg_('[인스타그램 확인 필요] 오픈워터 ' + v['키'].split('|')[0] + ' 모집 글이 올라갔는지 확인하지 못했습니다. ' + (p.fail || '') + '\n인스타그램에서 확인해 주십시오.'); return; }
    var url = igCall_('get', '/' + IG.VER + '/' + p.id, { fields: 'permalink' }).permalink || '';
    set('게시됨'); if (url) sh.getRange(i + 1, cU).setValue(url);
    tg_('[인스타그램 게시] 오픈워터 1명 더 모집 ' + v['키'].split('|')[0] + (url ? '\n' + url : ''));
    return;
  }
}

// ===================== Square =====================
var SQ_ERR_ = '';   // 마지막 Square 오류 코드
function square_(method, path, body) {
  var token = prop_('SQUARE_TOKEN');
  if (!token) return null;
  var opt = { method: method, muteHttpExceptions: true, contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token, 'Square-Version': CFG.SQUARE_VERSION } };
  if (body) opt.payload = JSON.stringify(body);
  var res = UrlFetchApp.fetch(CFG.SQUARE_API + path, opt);
  var j = JSON.parse(res.getContentText() || '{}');
  if (res.getResponseCode() >= 300) { Logger.log(res.getContentText()); SQ_ERR_ = ((j.errors || [])[0] || {}).code || 'HTTP ' + res.getResponseCode(); return null; }
  return j;
}

// ===================== 스퀘어 결제 찾기 · 월말 정리 =====================
// 현장 카드 결제(Square POS)에는 손님 이름이 남지 않습니다. 앱에서 잔금을 '카드(Square)'로 적을 때
// 그날 결제 중 금액이 같은 것을 보여 주고, 유님이 고르면 결제 ID·거래번호를 '관리 기록'에 저장합니다.
// 거래번호(receipt_number, 4자리)는 머니포워드 스퀘어 분개 메모의 'お取引 No.'와 같습니다.
function squarePays_(from, to) {   // from 이상 to 미만 (yyyy-MM-dd, 일본 시간)
  var out = [], cursor = '';
  var b = new Date(from + 'T00:00:00+09:00').toISOString(), e = new Date(to + 'T00:00:00+09:00').toISOString();
  for (var p = 0; p < 30; p++) {
    var res = square_('get', '/payments?location_id=' + CFG.SQUARE_LOCATION + '&begin_time=' + encodeURIComponent(b) + '&end_time=' + encodeURIComponent(e) +
      '&sort_order=ASC&limit=100' + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
    if (!res) return null;
    (res.payments || []).forEach(function (x) { if (x.status === 'COMPLETED') out.push(payView_(x)); });
    cursor = res.cursor || '';
    if (!cursor) break;
  }
  return out;
}
function payView_(x) {
  var m = x.amount_money || {}, c = x.card_details && x.card_details.card;
  return { id: x.id, no: x.receipt_number || '', amount: m.amount || 0, currency: m.currency || 'JPY', refunded: (x.refunded_money || {}).amount || 0,
    time: Utilities.formatDate(new Date(x.created_at), CFG.TZ, 'yyyy-MM-dd HH:mm'), note: String(x.note || '').slice(0, 200),
    buyer: buyer_(x), pos: x.source_type === 'CARD' && !/FD-\d{6}-/.test(x.note || ''), card: c ? ((c.card_brand || '') + ' ' + (c.last_4 || '')).trim() : (x.source_type || '') };
}
// 온라인 결제는 구매자 이름이 남습니다(카드 명의·청구지 이름·메일 순). 현장 결제는 대개 비어 있습니다.
function buyer_(x) {
  var c = x.card_details && x.card_details.card, a = x.billing_address || x.shipping_address || {};
  var n = (c && c.cardholder_name) || [a.first_name, a.last_name].filter(String).join(' ') || x.buyer_email_address || '';
  return String(n).slice(0, 80);
}
function yen_(s) { var t = String(s || ''); if (/₩|\$|원|달러/.test(t)) return NaN; var d = t.replace(/[^\d]/g, ''); return d ? Number(d) : NaN; }
function squareFind_(req) {
  var date = String(req.date || ''), eid = String(req.eventId || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: 'bad_date' };
  if (!prop_('SQUARE_TOKEN')) return { ok: false, error: 'no_square' };
  var pays = squarePays_(addDays_(date, -1), addDays_(date, 2));
  if (!pays) return { ok: false, error: 'square_failed' };
  var map = notesMap_(), used = {};
  Object.keys(map).forEach(function (k) { var v = map[k].v; if (v['잔금 결제 ID'] && k !== eid) used[v['잔금 결제 ID']] = v['제목'] || v['예약번호'] || '다른 일정'; });
  var want = yen_(req.amount);
  pays.forEach(function (p) { p.same = p.amount === want; p.usedBy = used[p.id] || ''; p.day = p.time.slice(0, 10) === date; });
  pays.sort(function (a, b) { return (b.same - a.same) || (b.day - a.day) || (a.time < b.time ? -1 : 1); });
  return { ok: true, pays: pays.slice(0, 30) };
}
function squareLink_(req) {
  var eid = String(req.eventId || ''), pid = String(req.payId || '');
  if (!/^[\w-]{10,64}$/.test(pid) && pid !== '') return { ok: false, error: 'bad_request' };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var n = notesMap_()[eid]; if (!n) return { ok: false, error: 'not_found' };
    var set = function (k, val) { n.sh.getRange(n.row, n.head.indexOf(k) + 1).setValue(val); n.v[k] = val; };
    var before = balLine_(n.v);
    if (!pid) { set('잔금 결제 ID', ''); set('잔금 거래번호', ''); }
    else {
      var j = square_('get', '/payments/' + encodeURIComponent(pid)); if (!j || !j.payment) return { ok: false, error: 'square_failed' };
      var p = payView_(j.payment);
      // 다른 예약에 연결돼 있던 같은 결제는 풉니다(한 결제 = 한 예약).
      var all = notesMap_();
      Object.keys(all).forEach(function (k) {
        var o = all[k]; if (k === eid || o.v['잔금 결제 ID'] !== p.id) return;
        ['잔금 결제 ID', '잔금 거래번호'].forEach(function (c) { o.sh.getRange(o.row, o.head.indexOf(c) + 1).setValue(''); o.v[c] = ''; });
        balanceToEvent_(o.v['캘린더'], k, balLine_(o.v));
      });
      set('잔금 결제 ID', p.id); set('잔금 거래번호', p.no);
      if (!n.v['잔금'] && p.currency === 'JPY') set('잔금', '¥' + p.amount.toLocaleString('ko-KR'));
      if (!n.v['잔금 방식']) set('잔금 방식', '카드(Square)');
      if (!n.v['잔금 받은 날']) set('잔금 받은 날', p.time.slice(0, 10));
    }
    set('수정 시각', new Date());
    var warn = '';
    if (balLine_(n.v) !== before && !balanceToEvent_(n.v['캘린더'], eid, balLine_(n.v))) warn = 'calendar';
    return { ok: true, note: notesMap_()[eid].v, warn: warn };
  } finally { lock.releaseLock(); }
}

// 매달 1일 아침: 지난달 정리 메일 (머니포워드 입력용). 이 스크립트는 머니포워드를 읽지 못하므로 비교할 숫자를 메일에 적습니다.
// 머니포워드에 이미 자동으로 들어가는 것(이중 기록 주의): 스퀘어 카드 결제(스퀘어 연동), 엔화 계좌 입금(오키나와은행 연동).
// 1) CSV 첨부에는 현금·PayPay만 (직접 입력할 것)
// 2) 엔화 계좌 입금·한국 계좌(원)는 메일에 참고로만 표시
// 3) 스퀘어 카드 결제와 앱 기록 대조: 누구 것인지 모르는 결제(온라인 결제는 구매자 이름), 결제를 연결하지 않은 카드 잔금
var BOOK_WAYS = { '현금': 1, 'PayPay': 1 };
var BANK_WAYS = { '계좌 이체': 1, '계좌 이체(엔)': 1 };
var KRW_WAYS = { '한국 계좌(원)': 1 };
function monthlyBooks() {
  var now = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM');
  var y = +now.slice(0, 4), m = +now.slice(5, 7) - 1; if (m === 0) { y--; m = 12; }
  monthlyBooksFor(y + '-' + ('0' + m).slice(-2));
}
function monthlyBooksFor(ym, noMail) {
  ym = ym || Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM');
  var from = ym + '-01', to = addDays_(Utilities.formatDate(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0), CFG.TZ, 'yyyy-MM-dd'), 1);
  var in_ = function (d) { d = String(d || '').slice(0, 10); return d >= from && d < to; };
  var map = notesMap_(), rows = [], bank = [], krw = [], cardNotes = [], linked = {};
  var put = function (way, r) { if (BOOK_WAYS[way]) rows.push(r); else if (BANK_WAYS[way]) bank.push(r); else if (KRW_WAYS[way]) krw.push(r); };
  Object.keys(map).forEach(function (k) {
    var v = map[k].v;
    if (v['잔금'] && in_(v['잔금 받은 날'])) {
      if (v['잔금 방식'] === '카드(Square)') cardNotes.push(v);
      else put(v['잔금 방식'], [v['잔금 받은 날'], '잔금', v['잔금 방식'], v['잔금'], v['예약번호'] || '', v['제목'] || '']);
    }
    if (v['잔금 결제 ID']) linked[v['잔금 결제 ID']] = v;
    if (v['예약금'] && in_(v['날짜'])) put(v['예약금 방식'], [v['날짜'], '예약금', v['예약금 방식'], v['예약금'], v['예약번호'] || '', v['제목'] || '']);
  });
  var byDate = function (a, b) { return a[0] < b[0] ? -1 : 1; };
  rows.sort(byDate); bank.sort(byDate); krw.sort(byDate);
  var pays = squarePays_(from, to), sqOk = !!pays; pays = pays || [];
  var total = 0, refund = 0, unknown = [];
  pays.forEach(function (p) {
    total += p.amount; refund += p.refunded;
    var bid = (p.note.match(/FD-\d{6}-[A-Z0-9]{4}/) || [])[0];
    if (!linked[p.id] && !bid) unknown.push(p);
  });
  var noLink = cardNotes.filter(function (v) { return !v['잔금 결제 ID']; });
  var appCard = cardNotes.reduce(function (s, v) { var n = yen_(v['잔금']); return s + (isNaN(n) ? 0 : n); }, 0);
  var q = function (s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  var csv = '\ufeff' + [['날짜', '구분', '받은 방법', '금액', '통화', '예약번호', '일정 제목']].concat(rows.map(function (r) {
    var cur = /₩|원/.test(r[3]) ? 'KRW' : /\$/.test(r[3]) ? 'USD' : 'JPY';
    return [r[0], r[1], r[2], String(r[3]).replace(/[^\d.]/g, ''), cur, r[4], r[5]];
  })).map(function (r) { return r.map(q).join(','); }).join('\r\n');
  var blob = Utilities.newBlob(csv, 'text/csv', '플레어 ' + ym + ' 현금·PayPay.csv');
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var yen = function (n) { return '¥' + Number(n || 0).toLocaleString('ko-KR'); };
  var table = function (list) {
    if (!list.length) return '<p>없음</p>';
    return '<table border="1" cellpadding="4" style="border-collapse:collapse;font-size:13px"><tr><th>날짜</th><th>구분</th><th>방법</th><th>금액</th><th>예약</th></tr>' +
      list.map(function (r) { return '<tr><td>' + e(r[0]) + '</td><td>' + e(r[1]) + '</td><td>' + e(r[2]) + '</td><td>' + e(r[3]) + '</td><td>' + e(r[4] || r[5]) + '</td></tr>'; }).join('') + '</table>';
  };
  var small = function (t) { return '<p style="font-size:13px;color:#555">' + t + '</p>'; };
  var h = '<p>' + ym + ' 정리입니다.</p>' +
    '<h3>1. 머니포워드에 직접 넣을 것 (현금·PayPay) ' + rows.length + '건</h3>' + table(rows) +
    small('같은 내용을 CSV로 첨부했습니다. <b>이 파일을 올린 달에는 현금 매출을 따로 입력하지 마십시오.</b> 두 번 잡힙니다.') +
    '<h3>2. 넣지 않을 것 (참고)</h3>' +
    '<p><b>엔화 계좌 입금 ' + bank.length + '건</b>: 오키나와은행 연동으로 머니포워드에 이미 들어갑니다.</p>' + (bank.length ? table(bank) : '') +
    '<p><b>한국 계좌(원) 입금 ' + krw.length + '건</b>: 연동 계좌가 아니고, 팀 예약금은 돌려드릴 돈이라 매출로 넣지 않습니다.</p>' + (krw.length ? table(krw) : '') +
    small('카드(Square) 결제도 스퀘어 연동으로 자동으로 들어가므로 넣지 않았습니다.') +
    '<h3>3. 카드 결제 대조</h3>' +
    (sqOk ? '' : '<p style="color:#a33">스퀘어에서 결제 목록을 읽지 못했습니다. 아래 숫자는 비어 있을 수 있습니다.</p>') +
    '<p>스퀘어 결제 <b>' + pays.length + '건, 합계 ' + yen(total) + '</b>' + (refund ? ' (그중 환불 ' + yen(refund) + ')' : '') + '</p>' +
    small('이 숫자를 머니포워드의 같은 달 스퀘어 매출 합계(스퀘어 연동 분개의 합)와 비교해 주십시오. 이 메일은 머니포워드를 직접 읽지 못합니다. 날짜 기준이 달라 월말 하루 이틀 차이는 생길 수 있습니다.') +
    '<p>앱에 카드(Square)로 적은 잔금 ' + cardNotes.length + '건, 합계 ' + yen(appCard) + '</p>' +
    '<p><b>누구 것인지 모르는 결제 ' + unknown.length + '건</b> (예약번호도 없고 앱에서 연결하지 않은 결제)</p>' +
    (unknown.length ? '<ul>' + unknown.map(function (p) { return '<li>' + e(p.time) + ' · ' + yen(p.amount) + ' · No.' + e(p.no) + (p.buyer ? ' · 구매자 ' + e(p.buyer) : '') + (p.note ? ' · ' + e(p.note) : '') + '</li>'; }).join('') + '</ul>' : '') +
    '<p><b>카드로 적었지만 스퀘어 결제를 연결하지 않은 잔금 ' + noLink.length + '건</b></p>' +
    (noLink.length ? '<ul>' + noLink.map(function (v) { return '<li>' + e(v['잔금 받은 날']) + ' · ' + e(v['잔금']) + ' · ' + e(v['제목'] || v['예약번호']) + '</li>'; }).join('') + '</ul>' : '') +
    small('예약 관리 앱에서 그 예약을 열고 \'스퀘어 결제 찾기\'로 연결하시면 다음 정리부터 빠집니다.');
  if (noMail === true) { Logger.log(h); Logger.log(csv); return; }
  MailApp.sendEmail({ to: CFG.OWNER_EMAIL, subject: '[월말 정리] ' + ym + ' 현금·PayPay ' + rows.length + '건, 확인할 카드 결제 ' + (unknown.length + noLink.length) + '건', htmlBody: wrap_(h), attachments: [blob] });
}
/** 한 번만 실행: 매달 1일 아침 8시 월말 정리 메일을 예약합니다. */
function installMonthly() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'monthlyBooks') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('monthlyBooks').timeBased().onMonthDay(1).atHour(8).inTimezone(CFG.TZ).create();
  Logger.log('매달 1일 8시 월말 정리 예약됨');
}
/** 시험: 이번 달 정리를 메일 없이 실행 기록에만 남깁니다. */
function monthlyBooksTest() { monthlyBooksFor('', true); }

// ===================== 시트 도우미 =====================
function sheet_() {
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID'));
  var sh = ss.getSheetByName(CFG.SHEET_NAME);
  // 새로 늘어난 칸(예: 확정 메일)이 제목 줄에 없으면 맨 오른쪽에 붙입니다.
  if (!HEAD_) {
    HEAD_ = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0];
    COLS.forEach(function (c) { if (HEAD_.indexOf(c) < 0) { HEAD_.push(c); sh.getRange(1, HEAD_.length).setValue(c); } });
  }
  return sh;
}
function findRow_(id) {
  var sh = sheet_(), data = sh.getDataRange().getValues(), head = data[0], c = head.indexOf('예약번호');
  for (var i = data.length - 1; i >= 1; i--) if (data[i][c] === id) return { row: i + 1, v: rowObj_(head, data[i]) };
  return null;
}
function rowObj_(head, arr) { var o = {}; head.forEach(function (h, i) { o[h] = arr[i]; }); return o; }
var HEAD_ = null;   // 예약 시트 제목 줄 (칸 위치는 제목으로 찾습니다)
function setCell_(r, col, val) { var sh = sheet_(); sh.getRange(r.row, HEAD_.indexOf(col) + 1).setValue(cell_(val)); r.v[col] = val; }
// 손님이 적은 글이 = 나 + 로 시작하면 시트가 수식으로 실행하므로, 앞에 작은따옴표를 붙여 글자로만 저장합니다(시트 화면과 읽은 값에는 보이지 않음).
function cell_(v) { return typeof v === 'string' && /^\s*[=+]/.test(v) ? "'" + v : v; }

var ORG = { padi: 'PADI', ssi: 'SSI', naui: 'NAUI', cmas: 'CMAS', etc: '기타 단체' };
var LV = { none: '자격 없음', ow: '오픈워터', aow: '어드밴스드 이상', free: '프리다이빙 라이센스' };
var LOGS = { '0': '0~9회', '10': '10~29회', '30': '30~49회', '50': '50회 이상' };
var LAST = { new: '처음', '1y': '1년 이내', '2': '1~2년 전', '2y': '2년 이상 전' };
// 참가자 한 명의 필수 항목과 점검. 양식과 AI 상담 모두 이 검사를 거칩니다.
// PADI 강습은 교재(eLearning) 등록에 참가자 전원의 생년월일·이메일이 필요합니다. 나이대는 생년월일로 계산합니다.
function birth_(t) {
  var d = String(t == null ? '' : t).replace(/[^0-9]/g, ''); if (d.length !== 8 || d < '19000101') return '';
  var s = d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6), x = new Date(s + 'T00:00:00Z');
  return !isNaN(x.getTime()) && x.toISOString().slice(0, 10) === s && x.getTime() < Date.now() ? s : '';
}
function ageAt_(b, on) { return +on.slice(0, 4) - +b.slice(0, 4) - (on.slice(5) < b.slice(5) ? 1 : 0); }
function ageBand_(y) { return y >= 60 ? '60' : y >= 45 ? '45' : 'u45'; }
function email_(t) { var e = String(t == null ? '' : t).replace(/^\s+|\s+$/g, '').slice(0, 120); return /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(e) ? e : ''; }
function personCheck_(p, i, course, n, errs, reasons, blocks, start) {
  var c = COURSES[course], who = String(p.name || '').trim() || (i + 1) + '번째 참가자', pre = (i + 1) + '번째 참가자 ';
  if (!String(p.name || '').trim()) errs.push(pre + '이름');
  if (p.sex !== 'm' && p.sex !== 'f') errs.push(pre + '성별');
  if (c && padi_(c.n)) {
    p.birth = birth_(p.birth); p.email = email_(p.email);
    if (!p.birth) errs.push(pre + '생년월일 (숫자 8자리)');
    if (!p.email) errs.push(pre + '이메일');
    if (p.birth && /^\d{4}-\d{2}-\d{2}$/.test(start)) {
      var y = ageAt_(p.birth, start); p.age = ageBand_(y);
      if (y > 65) blocks.push(who + ': PADI 강습은 만 65세까지 참가할 수 있습니다.');
      if (course === 'ow' && y < 10) blocks.push(who + ': PADI 오픈워터는 만 10세부터 참가할 수 있습니다.');
      if (course === 'aow' && y < 12) blocks.push(who + ': PADI 어드밴스드는 만 12세부터 참가할 수 있습니다.');
    }
  } else { delete p.birth; delete p.email; }
  if (!AGE[p.age] && !(c && padi_(c.n))) errs.push(pre + '나이대');
  p.age60 = p.age === '60'; p.doc60 = doc60_(p, c && c.n);
  var med = (p.med || []).filter(function (k) { return k === 'none' || MED[k]; });
  if (!med.length) errs.push(pre + '건강 사전확인 (해당 항목 또는 "해당 없음")');
  if (med.indexOf('none') >= 0 && med.length > 1) errs.push(pre + '건강 사전확인 ("해당 없음"과 다른 항목을 함께 고름)');
  if (p.age !== '45' && p.age !== '60') med = med.filter(function (k) { return MED45.indexOf(k) < 0; });
  p.med = med;
  var lv = { kerama: ['ow', 'aow', 'none'], ow: ['none', 'ow'], aow: ['ow', 'aow', 'none'], free: ['free', 'none'], special: ['aow', 'ow', 'none'] }[course] || [];
  if (lv.indexOf(p.level) < 0) errs.push(pre + '자격');
  var scuba = course !== 'ow' && course !== 'free';
  if (scuba && !p.logs) errs.push(pre + '다이빙 횟수');
  if (scuba && !p.last) errs.push(pre + '마지막 다이빙');
  if (course !== 'free') {
    if (p.rent !== 'no' && p.rent !== 'later') {
      var g = (p.gear || []).filter(function (k) { return GEAR[k]; });
      if (!g.length) errs.push(pre + '장비 렌탈 (필요한 장비 또는 "필요 없음")');
      p.gear = g; p.rent = g.length === Object.keys(GEAR).length ? 'yes' : 'part';
      p.items = g.map(function (k) { return GEAR[k]; }).join(', ');
    }
    if (p.rent === 'later' && n < 2) errs.push(pre + '렌탈 사이즈 (1명 예약은 지금 입력)');
    if (p.rent === 'yes' || p.rent === 'part') {
      var h = +p.h, w = +p.w; p.s = shoeRaw_(p.s); var sh = shoe_(p);
      if (!h || !w || !p.s) errs.push(pre + '키·몸무게·신발 사이즈');
      else if (sh.unit === '?') errs.push(pre + '신발 사이즈 단위 (예: US 9, EU 42, 270mm)');
      else if (w > 110 || h < 140 || h > 195 || sh.out) reasons.push(who + ': 렌탈 사이즈 규격 확인 (' + h + 'cm, ' + w + 'kg, 신발 ' + shoeText_(p) + ')');
    }
  }
  if (med.indexOf('pregnant') >= 0) blocks.push(who + ': 임신 중에는 다이빙할 수 없습니다.');
  if (course === 'kerama' && p.level === 'none') blocks.push(who + ': 케라마 펀다이빙은 오픈워터 이상 자격이 필요합니다.');
  if (course === 'aow' && p.level === 'none') blocks.push(who + ': 어드밴스드 과정은 오픈워터 자격이 필요합니다.');
  if (course === 'free' && p.level !== 'free') blocks.push(who + ': 프리다이빙 투어는 라이센스가 있는 분만 참가할 수 있습니다.');
  if (c && c.need === 'aow' && p.level !== 'aow') reasons.push(who + ': 어드밴스드 이상 자격 확인 필요');
  if (course === 'ow' && (p.level === 'ow' || p.level === 'aow')) reasons.push(who + ': 이미 자격 보유 (코스 확인)');
  if (scuba && p.last === '2y') reasons.push(who + ': 마지막 다이빙 2년 이상 (리프레시 상담)');
  if (needDoctor_(p)) reasons.push(who + ': 의사 소견서 필요 (' + docWhy_(p) + ')');
}
// 접수 불가 사유(한국어)를 손님 언어로
function blockL_(x, lang) {
  var m = x.match(/^(.*?): (.*)$/), who = m ? m[1] : '', t = m ? m[2] : x;
  var T = {
    'PADI 강습은 만 65세까지 참가할 수 있습니다.': { en: 'PADI courses are open to divers up to age 65.', ja: 'PADI講習のご参加は満65歳までです。' },
    'PADI 오픈워터는 만 10세부터 참가할 수 있습니다.': { en: 'The PADI Open Water course is open from age 10.', ja: 'PADIオープンウォーターは満10歳からご参加いただけます。' },
    'PADI 어드밴스드는 만 12세부터 참가할 수 있습니다.': { en: 'The PADI Advanced course is open from age 12.', ja: 'PADIアドバンスドは満12歳からご参加いただけます。' },
    '임신 중에는 다이빙할 수 없습니다.': { en: 'Diving is not possible during pregnancy.', ja: '妊娠中はダイビングできません。' },
    '케라마 펀다이빙은 오픈워터 이상 자격이 필요합니다.': { en: 'Kerama fun diving requires an Open Water certification or higher.', ja: '慶良間ファンダイビングにはオープンウォーター以上の認定が必要です。' },
    '어드밴스드 과정은 오픈워터 자격이 필요합니다.': { en: 'The Advanced course requires an Open Water certification.', ja: 'アドバンスドコースにはオープンウォーターの認定が必要です。' },
    '프리다이빙 투어는 라이센스가 있는 분만 참가할 수 있습니다.': { en: 'The freediving tour is for certified freedivers only.', ja: 'フリーダイビングツアーは認定をお持ちの方のみご参加いただけます。' }
  };
  return (who ? who + ': ' : '') + ((T[t] || {})[lang] || t);
}
function doc60_(p, cn) { return p.age === '60' && padi_(cn); }
function needDoctor_(p) { return !!p.doc60 || (p.med || []).some(function (k) { return k !== 'none' && k !== 'pregnant'; }); }
function docWhy_(p) { var m = (p.med || []).filter(function (k) { return k !== 'none'; }).map(function (k) { return MED[k]; }); if (p.doc60) m.unshift('PADI 강습 만 60세 이상' + (p.birth ? '' : ', 만 65세 이하인지 확인')); return m.join(', '); }
function medText_(p) { return p.name + ': ' + (AGE[p.age] || '') + ' / ' + (needDoctor_(p) ? '소견서 필요 - ' + docWhy_(p) : '해당 없음'); }
function personText_(p) { return [p.name, p.sex === 'm' ? '남' : p.sex === 'f' ? '여' : '', AGE[p.age] || (p.age60 ? '만 60세 이상' : ''), ORG[p.org] || '', LV[p.level] || '', LOGS[p.logs] || '', LAST[p.last] || '', p.lastPlace ? '마지막 장소 ' + p.lastPlace : '', p.birth ? '생년월일 ' + p.birth : '', p.email || ''].filter(String).join(' / '); }
// 신발 사이즈: 손님이 적은 그대로 두고, 뒤에 cm를 붙입니다. 예: US 8 (26cm)
// 표는 샵 부츠(DIVESTAR) 사이즈표를 0.5cm 단위 근사치로 적은 값(12/27 유님). 표로 정할 수 없는 값은 짐작하지 않고 'cm 확인 필요'로 남깁니다.
var BOOT_US = { 6: 24.5, 7: 25, 8: 26, 9: 27, 10: 27.5, 11: 28.5, 12: 29.5, 13: 30 };
function shoeRaw_(s) { return String(s == null ? '' : s).normalize('NFKC').replace(/[<>\s]+/g, ' ').trim().slice(0, 30); }
// 반환: unit(mm·cm·us·eu·etc, 숫자뿐이라 단위를 모르면 '?'), cm(확정된 값만), why(cm를 못 정한 이유), out(준비된 부츠 범위 밖)
function shoe_(p) {
  var raw = shoeRaw_(p.s), t = raw.toLowerCase().replace(/(\d),(\d)/g, '$1.$2'), m = t.match(/\d+(\.\d+)?/g) || [];
  var no = function (unit, why, out) { return { unit: unit, cm: 0, why: why, out: !!out }; };
  if (!raw) return no('', '');
  // 양식 목록에서 고른 값: 샵 부츠 사이즈가 확정되어 있음
  var pick = raw.match(/^US (\d+) · EU (\d+)$/);
  if (pick && BOOT_US[pick[1]] && +pick[2] === +pick[1] + 33) return { unit: 'us', cm: BOOT_US[pick[1]], why: '', out: false };
  if (m.length !== 1) return no('etc', m.length ? '숫자가 여러 개' : '숫자 없음');
  var x = +m[0], word = t.replace(m[0], ' ');
  var has = { us: /us|미국|アメリカ/.test(word), eu: /eu|유럽|ヨーロッパ/.test(word), uk: /uk|영국|イギリス/.test(word), mm: /mm|밀리|ミリ/.test(word), cm: /cm|센[티치]|センチ|jp|일본|日本/.test(word) };
  var named = Object.keys(has).filter(function (k) { return has[k]; });
  if (named.length > 1) return no('etc', '단위가 여러 개');
  var unit = named[0] || (x >= 150 && x <= 350 ? 'mm' : x >= 20 && x <= 32 ? 'cm' : x >= 34 && x <= 50 ? 'eu' : '?');
  var len = function (cm) { return cm >= 15 && cm <= 35 ? { unit: unit, cm: cm, why: '', out: cm < 22 || cm > 30 } : no(unit, '숫자와 단위가 맞지 않음'); };
  if (unit === 'mm') return len(x / 10);
  if (unit === 'cm') return len(x);
  if (unit === '?') return no('?', '단위 없음');
  var women = /women|wmn|lad(y|ies)|여성|여자|女|レディース|\bw\b|usw|wus/.test(word), men = !women && /men|남성|남자|男|メンズ|\bm\b|usm|mus/.test(word);
  if (unit === 'us' && (women || (p.sex === 'f' && !men))) return no('us', '여성 US 사이즈인지 확인');
  var n = unit === 'eu' ? x - 33 : unit === 'uk' ? x + 1 : x;   // 다이빙 부츠의 UK는 US보다 1 작음
  if (BOOT_US[n]) return { unit: unit, cm: BOOT_US[n], why: '', out: false };
  if (n > 6 && n < 13) return no(unit, '표의 ' + BOOT_US[Math.floor(n)] + 'cm와 ' + BOOT_US[Math.ceil(n)] + 'cm 사이');
  return no(unit, '샵 부츠 표에 없는 사이즈', n > 13);
}
function shoeText_(p) {
  var raw = shoeRaw_(p.s), s = shoe_(p); if (!raw) return '';
  if (!s.cm) return raw + ' (cm 확인 필요: ' + s.why + ')';
  return s.unit === 'cm' && /cm$/i.test(raw) ? raw : raw + ' (' + s.cm + 'cm)';
}
function rentText_(p) { return p.name + ': ' + (p.rent === 'yes' ? '풀렌탈 ' + p.h + 'cm ' + p.w + 'kg 신발 ' + shoeText_(p) : p.rent === 'part' ? '일부(' + (p.items || '') + ') ' + p.h + 'cm ' + p.w + 'kg 신발 ' + shoeText_(p) : p.rent === 'no' ? '필요 없음' : p.rent === 'later' ? '나중에 입력' : '미정(상담)'); }
function hotelText_(b) { return b.hotel === 'other' ? '그 밖의 숙소: ' + (b.hotelOther || '') + (b.selfMeet ? ' (자가집합 동의)' : '') : b.hotel === 'later' ? '미정' : (b.hotel || ''); }

function ownerMail_(row, id) {
  var team = row['예약금'] && String(row['예약금']).charAt(0) === '₩';
  var rows = COLS.filter(function (k) { return ['결제 링크', '주문 ID', '결제 시각', '캘린더 일정 ID', '미입력 알림', '원본'].indexOf(k) < 0; })
    .map(function (k) { return '<tr><th align="left" style="padding:4px 8px;background:#f4f7f8">' + k + '</th><td style="padding:4px 8px;white-space:pre-wrap">' + esc_(String(row[k] == null ? '' : row[k])) + '</td></tr>'; }).join('');
  var btn = row['점검'] === '확인 필요'
    ? '<p><a href="' + actUrl_() + '?a=approve&id=' + id + '&t=' + sign_(id) + '" style="display:inline-block;background:#1c244b;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none">' + (team ? '승인하고 계좌 입금 안내 보내기' : '승인하고 결제 링크 보내기') + '</a></p><p style="color:#666">손님과 먼저 상담하실 때는 승인하지 말고 메일·카카오톡으로 연락하십시오.</p>'
    : (team ? '<p>점검을 통과해 한국 계좌 입금 안내를 손님께 바로 보냈습니다. 입금 확인 버튼은 [입금 대기] 메일에 있습니다.</p>' : '<p>점검을 통과해 결제 링크를 손님께 바로 보냈습니다.</p>');
  btn += '<p style="font-size:13px"><a href="' + actUrl_() + '?a=cancel&id=' + id + '&t=' + sign_('cancel:' + id) + '" style="color:#a33">이 예약 취소하기 (다음 화면에서 사유를 고르고 예약금 환불과 안내 메일까지 처리합니다)</a></p>';
  return wrap_(btn + '<table style="border-collapse:collapse;font-size:14px">' + rows + '</table>');
}

// ===================== 텔레그램 알림 (유님 전용) =====================
// 알림은 덤입니다. 텔레그램이 멈추거나 설정이 없어도 예약·결제 처리는 그대로 진행되도록 오류를 밖으로 내보내지 않습니다.
// 텔레그램 서버에 남는 글이므로 건강 내용·전화·이메일은 넣지 않습니다.
function tg_(text) {
  try {
    var token = prop_('TELEGRAM_TOKEN').trim(), chat = prop_('TELEGRAM_CHAT');
    if (!token || !chat) return false;
    var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendMessage', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify({ chat_id: chat, text: String(text).slice(0, 3500), link_preview_options: { is_disabled: true } }) });
    if (res.getResponseCode() === 200) return true;
    Logger.log('텔레그램 전송 실패: ' + res.getResponseCode());
  } catch (x) { Logger.log('텔레그램 전송 실패'); }   // 오류 글에 토큰이 든 주소가 섞일 수 있어 내용은 적지 않습니다
  return false;
}
function tgLine_(v) {
  var n = +v['인원'], d = fmt_(v['시작일']).split('-');
  return v['대표자'] + (n > 1 ? ' 외 ' + (n - 1) + '명' : '') + ', ' + (d.length === 3 ? (+d[1]) + '/' + (+d[2]) : d[0]) + ' ' + v['코스'] + '\n예약번호 ' + v['예약번호'];
}
function tgMoney_(x) { return /^\d+$/.test(String(x)) ? '¥' + num_(x) : String(x || ''); }

// 면책서류 페이지(/qr-waiver/)가 제출을 마친 뒤 홈페이지 서버를 거쳐 부릅니다.
function waiverDone_(w) {
  var name = String(w.name || '').replace(/\s+/g, ' ').trim().slice(0, 60), url = String(w.url || '');
  if (!name || !/^https:\/\/drive\.google\.com\/file\/d\/[\w-]{20,80}\/view(\?usp=\w+)?$/.test(url)) return { ok: false, error: 'bad_request' };
  // 배나 차 안에서 여러 명이 동시에 제출하므로, 명단이 서로 덮어쓰지 않게 한 명씩 처리합니다.
  var lock = LockService.getScriptLock(), locked = lock.tryLock(15000);
  try {
    var cache = CacheService.getScriptCache(), key = 'wv:' + url.split('/')[5];
    if (cache.get(key)) return { ok: true };
    var p = PropertiesService.getScriptProperties(), today = Utilities.formatDate(new Date(), CFG.TZ, 'yyyy-MM-dd'), day = {};
    try { day = JSON.parse(p.getProperty('WAIVER_TODAY') || '{}'); } catch (x) {}
    if (day.d !== today) day = { d: today, names: [] };
    var names = day.names.concat([name + (w.check ? ' ⚠️' : '')]).slice(-60);
    var sent = tg_((w.check ? '⚠️ ' + name + ' 면책서류 제출, 확인 필요\n서류를 열어 확인해 주십시오.' : '✅ ' + name + ' 면책서류 제출') + '\n' + url +
      '\n\n오늘 제출 ' + names.length + '명: ' + names.join(', '));
    if (!sent) return { ok: false, error: 'not_sent' };   // 페이지가 잠시 뒤 다시 보냅니다
    cache.put(key, '1', 21600);
    if (locked) p.setProperty('WAIVER_TODAY', JSON.stringify({ d: today, names: names }));   // 다음 날 첫 제출 때 새로 시작
    return { ok: true, sent: true };
  } finally { if (locked) lock.releaseLock(); }
}

/** 10분 점검이 자동으로 부릅니다(직접 실행해도 됩니다): 봇 대화방에서 '시작'을 누른 사람을 찾아 알림 대상으로 저장하고 시험 알림을 보냅니다. */
function telegramConnect() {
  var token = prop_('TELEGRAM_TOKEN').trim();
  if (!token) { Logger.log('TELEGRAM_TOKEN 이 없습니다. 프로젝트 설정 > 스크립트 속성에 넣어 주십시오.'); return; }
  var j;
  try { j = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/getUpdates', { muteHttpExceptions: true }).getContentText()); }
  catch (x) { Logger.log('텔레그램에 연결하지 못했습니다.'); return; }
  if (!j.ok) { Logger.log('토큰이 맞지 않습니다: ' + j.description); return; }
  var who = {};
  (j.result || []).forEach(function (u) { var m = u.message; if (m && m.chat && m.chat.type === 'private') who[m.chat.id] = [m.chat.first_name, m.chat.last_name, m.chat.username ? '@' + m.chat.username : ''].filter(String).join(' '); });
  var ids = Object.keys(who);
  if (!ids.length) { Logger.log('대화방을 찾지 못했습니다. 텔레그램에서 봇을 열고 시작을 누른 뒤 다시 실행해 주십시오.'); return; }
  // 봇 이름을 아는 다른 사람이 말을 걸었을 수 있으므로, 두 명 이상이면 자동으로 고르지 않습니다.
  if (ids.length > 1) { Logger.log('대화방이 여러 개입니다. 맞는 번호를 TELEGRAM_CHAT 에 직접 넣어 주십시오: ' + JSON.stringify(who)); return; }
  PropertiesService.getScriptProperties().setProperty('TELEGRAM_CHAT', ids[0]);
  Logger.log('연결: ' + who[ids[0]] + ' / 시험 알림 ' + (tg_('[연결 완료] 플레어다이브 알림이 이 대화방으로 옵니다.') ? '보냄' : '실패'));
}

// ===================== 설치 =====================
/** 처음 한 번 실행: 시트를 만들고 10분마다 결제 확인을 예약합니다. */
function setup() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SHEET_ID')) {
    var ss = SpreadsheetApp.create('플레어다이브 예약 목록');
    var sh = ss.getSheets()[0]; sh.setName(CFG.SHEET_NAME);
    sh.appendRow(COLS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold');
    p.setProperty('SHEET_ID', ss.getId());
  }
  if (!p.getProperty('WORKER_KEY')) p.setProperty('WORKER_KEY', Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, ''));
  if (!p.getProperty('AVAIL_URL')) p.setProperty('AVAIL_URL', 'https://script.google.com/macros/s/AKfycbwcCzWa_iKMD74dDWNAD-xd7PXV03HCaO3DggBwjJJObzoMjJEeGVYH39xGLVMqGf8/exec');
  if (!p.getProperty('APPROVE_SECRET')) p.setProperty('APPROVE_SECRET', Utilities.getUuid() + Utilities.getUuid());
  ScriptApp.getProjectTriggers().forEach(function (t) { if (['checkPayments', 'dailyReminders'].indexOf(t.getHandlerFunction()) >= 0) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('checkPayments').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('dailyReminders').timeBased().atHour(9).everyDays(1).inTimezone(CFG.TZ).create();
  Logger.log('시트: https://docs.google.com/spreadsheets/d/' + p.getProperty('SHEET_ID'));
  Logger.log('Cloudflare 비밀 값 BOOKING_KEY 에 넣을 값: ' + p.getProperty('WORKER_KEY'));
}

// ===================== 작은 도우미 =====================
// 면책서류 스크립트는 열쇠 대신 이 지문(되돌릴 수 없는 값)만 코드에 적어 두고, 홈페이지 서버가 보낸 값과 맞는지 봅니다. 한 번 실행해 로그의 지문을 씁니다.
function waiverKeyPrint() {
  var k = Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('waiver-submit', prop_('WORKER_KEY'))).replace(/=+$/, '');
  Logger.log('면책서류 KEY_PRINT: ' + sha_(k));
}
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }
function sign_(id) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(id, prop_('APPROVE_SECRET'))).slice(0, 32); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
// 메일 버튼은 홈페이지 서버(/act)를 거쳐 이 스크립트를 부릅니다. 구글 계정이 여러 개 로그인된 브라우저에서
// 스크립트 주소를 직접 열면 "페이지를 찾을 수 없음"이 뜨는 문제를 피하기 위해서입니다.
function actUrl_() { return CFG.SITE + '/act'; }
function html_(t) { return ContentService.createTextOutput(String(t)); }
function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
// 손님 메일의 중요한 부분(결제 기한·환불 불가·당일 취소 등)은 문구를 ⟦ ⟧로 감싸면 빨간 굵은 글씨로 나갑니다(유님 12/27). 항목 앞에는 간단한 이모지를 붙입니다.
function red_(h) { return String(h).replace(/⟦/g, '<b style="color:#d0021b">').replace(/⟧/g, '</b>'); }
function wrap_(h, lang) {
  h = red_(h);
  var ft = L_(lang || 'ko', { ko: '플레어다이브 · 문의 <a href="' + CFG.KAKAO + '">카카오톡</a>', en: 'FLARE DIVE Okinawa · Contact us on <a href="' + CFG.WHATSAPP + '">WhatsApp</a>', ja: 'FLARE DIVE 沖縄 · お問い合わせは <a href="' + CFG.LINE + '">LINE</a>' });
  return '<div style="font:15px/1.7 sans-serif;color:#222;max-width:560px">' + h + '<p style="color:#888;font-size:12px">' + ft + '</p></div>';
}
function fmt_(d) { return d instanceof Date ? Utilities.formatDate(d, CFG.TZ, 'yyyy-MM-dd') : String(d); }
function addDays_(s, n) { var p = String(s).split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10); }
function newId_() {
  var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
  for (var i = 0; i < 4; i++) s += a[Math.floor(Math.random() * a.length)];
  return 'FD-' + Utilities.formatDate(new Date(), CFG.TZ, 'yyMMdd') + '-' + s;
}
