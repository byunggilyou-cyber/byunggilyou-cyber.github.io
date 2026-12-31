/**
 * FLARE 방문 통계 — 샵 구글 계정(padi261547)의 Apps Script
 *
 * 1시간마다 구글 애널리틱스(GA4)의 방문 기록을 읽어 'FLARE 방문 통계' 시트에 한 묶음으로 적어 둡니다.
 * 예약 관리 앱의 '방문 통계' 화면(/admin/stats)은 예약 접수 스크립트를 거쳐 이 시트만 읽습니다.
 * - 애널리틱스는 읽기 권한만 씁니다. 외부에서 부를 수 있는 주소(웹 앱)는 만들지 않습니다.
 * - 처음 한 번 setup()을 실행하고 권한을 허용합니다.
 */
var PROPERTY = 'properties/261122362';   // GA4 속성 '플레어다이브(워드프레스)'
var OPEN_DAY = '2026-12-18';             // 새 홈페이지 공개일
var TAB = '자료', CHUNK = 40000, DAILY_DAYS = 120;
// 문의·예약으로 이어지는 행동. talk=문의 버튼, form=예약 양식 열기, done=예약 접수
var STEP = {
  talk: ['click_kakao_inquiry', 'click_line_inquiry', 'click_whatsapp_inquiry', 'chat_handoff', 'calculator_inquiry'],
  form: ['open_booking_form'],
  done: ['booking_submit', 'chat_booking_submit']
};
var ACTS = STEP.talk.concat(STEP.form, STEP.done, ['chat_open', 'chat_question', 'use_calculator', 'interact_availability_calendar', 'chat_availability', 'click_hotel_affiliate']);

function setup() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SHEET_ID')) {
    var ss = SpreadsheetApp.create('FLARE 방문 통계');
    ss.getSheets()[0].setName(TAB);
    p.setProperty('SHEET_ID', ss.getId());
  }
  collect();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'collect') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('collect').timeBased().everyHours(1).create();
  Logger.log('예약 접수 스크립트의 STATS_SHEET 와 같아야 하는 시트 번호: ' + p.getProperty('SHEET_ID'));
}

function collect() {
  var out = { v: 1, at: new Date().toISOString(), open: OPEN_DAY, ranges: {}, daily: {}, colDaily: {}, notes: [] };
  var RANGES = { d1: ['today', 'today', 'yesterday', 'yesterday'], d7: ['6daysAgo', 'today', '13daysAgo', '7daysAgo'],
    d28: ['27daysAgo', 'today', '55daysAgo', '28daysAgo'], d90: ['89daysAgo', 'today', '179daysAgo', '90daysAgo'], open: [OPEN_DAY, 'today'] };
  ['all', 'kr'].forEach(function (seg) {
    Object.keys(RANGES).forEach(function (k) {
      (out.ranges[k] = out.ranges[k] || {})[seg] = range_(RANGES[k], seg, out.notes);
    });
    var d = [{ startDate: (DAILY_DAYS - 1) + 'daysAgo', endDate: 'today' }];
    var r = batch_([
      req_(['date'], ['activeUsers', 'screenPageViews'], d, seg),
      req_(['date', 'pagePath'], ['screenPageViews'], d, seg, COLUMN_)
    ]);
    out.daily[seg] = rows_(r[0]);
    out.colDaily[seg] = rows_(r[1]);
  });
  save_(out);
}

function range_(d, seg, notes) {
  var cur = [{ startDate: d[0], endDate: d[1] }], M = ['activeUsers', 'screenPageViews', 'sessions', 'userEngagementDuration', 'newUsers'];
  var reqs = [
    req_([], M, cur, seg),
    req_(['pagePath'], ['screenPageViews', 'activeUsers', 'userEngagementDuration'], cur, seg),
    req_(['sessionSourceMedium'], ['sessions', 'activeUsers'], cur, seg),
    req_(['country', 'countryId'], ['activeUsers', 'screenPageViews'], cur, seg),
    req_(['deviceCategory'], ['activeUsers'], cur, seg),
    req_(['eventName', 'pagePath'], ['eventCount'], cur, seg, inList_('eventName', ACTS)),
    req_(['pagePath', 'sessionSourceMedium'], ['screenPageViews'], cur, seg, COLUMN_),
    // 비율은 누른 횟수가 아니라 누른 사람 수로 셉니다 (한 사람이 여러 번 눌러도 1명)
    req_([], ['activeUsers'], cur, seg, inList_('eventName', STEP.talk)),
    req_([], ['activeUsers'], cur, seg, inList_('eventName', STEP.form)),
    req_([], ['activeUsers'], cur, seg, inList_('eventName', STEP.done)),
    req_(['pagePath'], ['activeUsers'], cur, seg, inList_('eventName', STEP.talk)),
    req_(['pagePath'], ['activeUsers'], cur, seg, inList_('eventName', STEP.form))
  ];
  if (d[2]) {
    var prev = [{ startDate: d[2], endDate: d[3] }];
    reqs.push(req_([], M, prev, seg), req_(['pagePath'], ['screenPageViews'], prev, seg, COLUMN_), 
      req_([], ['activeUsers'], prev, seg, inList_('eventName', STEP.talk)), req_([], ['activeUsers'], prev, seg, inList_('eventName', STEP.form)), req_([], ['activeUsers'], prev, seg, inList_('eventName', STEP.done)));
  }
  var r = batch_(reqs);
  var o = { total: (rows_(r[0])[0] || [0, 0, 0, 0, 0]), pages: rows_(r[1]), src: rows_(r[2]), country: rows_(r[3]), device: rows_(r[4]), acts: rows_(r[5]), colSrc: rows_(r[6]),
    step: { talk: one_(r[7]), form: one_(r[8]), done: one_(r[9]) }, pageTalk: rows_(r[10]), pageForm: rows_(r[11]) };
  if (d[2]) o.prev = { total: (rows_(r[12])[0] || [0, 0, 0, 0, 0]), columns: sum_(rows_(r[13])), step: { talk: one_(r[14]), form: one_(r[15]), done: one_(r[16]) } };
  // 구글 검색(서치 콘솔 연결) 기록: 2~3일 늦게 들어오고, 못 읽어도 나머지는 그대로 씁니다.
  // 이 기록은 나라로 나눌 수 없어 '전체'에만 담고, '한국만' 화면에서도 전체 숫자를 보여 줍니다.
  if (seg === 'all') try {
    o.search = rows_(AnalyticsData.Properties.runReport(req_(['landingPagePlusQueryString'], ['organicGoogleSearchClicks', 'organicGoogleSearchImpressions', 'organicGoogleSearchAveragePosition'], cur, seg), PROPERTY));
  } catch (e) { if (notes.length < 3) notes.push('search: ' + String(e).slice(0, 300)); }
  return o;
}

// ---------- 애널리틱스 요청 ----------
var COLUMN_ = { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/column-' } } };
function inList_(name, list) { return { filter: { fieldName: name, inListFilter: { values: list } } }; }
function req_(dims, mets, dates, seg, filter) {
  var f = [];
  if (seg === 'kr') f.push({ filter: { fieldName: 'countryId', stringFilter: { matchType: 'EXACT', value: 'KR' } } });
  if (filter) f.push(filter);
  var q = { dimensions: dims.map(function (n) { return { name: n }; }), metrics: mets.map(function (n) { return { name: n }; }), dateRanges: dates, limit: 10000 };
  if (f.length) q.dimensionFilter = { andGroup: { expressions: f } };
  return q;
}
// 한 번에 5개까지만 묶어 보낼 수 있습니다.
function batch_(reqs) {
  var out = [];
  for (var i = 0; i < reqs.length; i += 5) out = out.concat(AnalyticsData.Properties.batchRunReports({ requests: reqs.slice(i, i + 5) }, PROPERTY).reports);
  return out;
}
function rows_(rep) {
  return ((rep && rep.rows) || []).map(function (r) {
    return (r.dimensionValues || []).map(function (x) { return String(x.value || '').slice(0, 200); })
      .concat((r.metricValues || []).map(function (x) { return Math.round(Number(x.value) * 10) / 10 || 0; }));
  });
}
function one_(rep) { return (rows_(rep)[0] || [0])[0]; }
function sum_(rows) { return rows.reduce(function (a, r) { return a + r[r.length - 1]; }, 0); }

// ---------- 시트에 적기 ----------
// 한 칸에 5만 글자까지만 들어가므로 나누어 적습니다. 맨 앞 '#'는 수식으로 읽히지 않게 하는 표시입니다.
function save_(o) {
  var ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')), sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
  var t = JSON.stringify(o), list = [];
  for (var i = 0; i < t.length; i += CHUNK) list.push(['#' + t.slice(i, i + CHUNK)]);
  while (list.length < sh.getLastRow()) list.push(['']);
  if (sh.getMaxRows() < list.length) sh.insertRowsAfter(sh.getMaxRows(), list.length - sh.getMaxRows());
  sh.getRange(1, 1, list.length, 1).setValues(list);
  Logger.log('저장: ' + t.length + '자, ' + o.notes.join(' | '));
}
