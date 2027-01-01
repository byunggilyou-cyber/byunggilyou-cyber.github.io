/**
 * FLARE DIVE 온라인 면책서류 (Google Apps Script 웹앱)
 * 배포: 실행 계정 = 나(padi261547@gmail.com), 액세스 = 모든 사용자
 */
var CONFIG = {
  ROOT_FOLDER: '손님 면책서류',            // 저장 위치: 손님 면책서류/2026/
  ASSET_FOLDER: '손님면책서류-자료',         // 자료 폴더 (플립차트 등)
  ASSET_SUB: 'app-assets',                 // PADI 원본 PDF, 페이지 이미지, forms.json
  ASSET_FOLDER_ID: '1iHj1fiL2_vslv5AFVDG8cBV-hYoPd7Rz', // 손님면책서류-자료/app-assets
  FLIPCHART_KO: '79130K_청소년플립차트_한국어.pdf',
  OWNER_EMAIL: Session.getEffectiveUser().getEmail(),
  SHOP_NAME: 'FLARE DIVE',
  TZ: 'Asia/Tokyo',
  KEY_PRINT: 'rXjXii7VNs_g4E7QKnZ2v9ioZfvblcmv-mpS36dEYYE=',   // 홈페이지 서버(/api/waiver)가 보내는 열쇠의 지문. 열쇠 자체가 아니라서 공개되어도 안전함
  MAX_DAY: 150,                            // 하루에 받는 서류 수
  MAX_MAIL: 10                             // 같은 주소로 하루에 보내는 사본 수
};

function doGet() {
  // 손님 화면은 홈페이지에만 있습니다.
  return ContentService.createTextOutput('FLARE DIVE: https://flaredive.com/qr-waiver/');
}

function getFolderByName_(parent, name, create) {
  var it = parent ? parent.getFoldersByName(name) : DriveApp.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  if (!create) throw new Error('Folder not found: ' + name);
  return parent ? parent.createFolder(name) : DriveApp.createFolder(name);
}

function assetFolder_() {
  if (CONFIG.ASSET_FOLDER_ID) return DriveApp.getFolderById(CONFIG.ASSET_FOLDER_ID);
  var root = getFolderByName_(null, CONFIG.ASSET_FOLDER, true);
  return getFolderByName_(root, CONFIG.ASSET_SUB, true);
}

/** 최초 1회: app-assets 폴더 안의 assets1~4.zip 을 풀어 둔다. (쓸 때만 이름 끝의 _ 를 지우고 실행) */
function setupAssets_() {
  var folder = assetFolder_(), count = 0, it = folder.getFiles(), zips = [];
  while (it.hasNext()) { var f = it.next(); if (/^assets\d*\.zip$/.test(f.getName())) zips.push(f); }
  if (!zips.length) throw new Error('app-assets 폴더에 assets zip 이 없습니다.');
  zips.forEach(function (z) {
    Utilities.unzip(z.getBlob().setContentType('application/zip')).forEach(function (b) {
      var name = b.getName().split('/').pop();
      if (!name) return;
      var old = folder.getFilesByName(name);
      while (old.hasNext()) old.next().setTrashed(true);
      folder.createFile(b.setName(name)); count++;
    });
  });
  Logger.log('assets: ' + count + '개 파일 준비 완료');
}

/**
 * 제출: 클라이언트에서 만든 PDF(base64)를 저장하고 메일 발송
 * data = {pdf, name, email, lang, youth10_11, courses, ageYears}
 */
function submit_(data) {
  var now = new Date();
  var year = Utilities.formatDate(now, CONFIG.TZ, 'yyyy');
  var ymd = Utilities.formatDate(now, CONFIG.TZ, 'yyyyMMdd');
  var folder = getFolderByName_(getFolderByName_(null, CONFIG.ROOT_FOLDER, true), year, true);

  var safeName = String(data.name || 'noname').replace(/[\\\/:*?"<>|]/g, '').trim();
  var base = ymd + '_' + safeName;
  var fileName = base + '.pdf', n = 2;
  while (folder.getFilesByName(fileName).hasNext()) { fileName = base + '_' + n + '.pdf'; n++; }

  var blob = Utilities.newBlob(Utilities.base64Decode(data.pdf), 'application/pdf', fileName);
  var file = folder.createFile(blob);

  // 손님 사본 (영어 메일이 스팸으로 분류되던 문제: 짧은 본문 + 첨부만 있는 메일을 피하려고 이름·날짜·연락처를 넣은 정식 본문으로 보냄)
  if (data.email && count_('mail:' + String(data.email).trim().toLowerCase(), CONFIG.MAX_MAIL)) {
    var nm = String(data.name || '').trim();
    var day = Utilities.formatDate(now, CONFIG.TZ, 'yyyy-MM-dd');
    var L = {
      ko: { s: 'FLARE DIVE 서류 제출 확인 (' + day + ')',
            b: nm + ' 님, 안녕하세요.\n\n' + day + '에 FLARE DIVE 다이빙 참가 서류를 제출해 주셔서 감사합니다.\n서명하신 서류 사본(PDF)을 첨부해 드립니다. 보관해 두시기 바랍니다.\n\n궁금하신 점은 이 메일에 회신해 주십시오.\n\nFLARE DIVE (오키나와)\n유병길' },
      en: { s: 'Your FLARE DIVE dive forms (' + day + ')',
            b: 'Hello ' + nm + ',\n\nThank you for completing your dive forms with FLARE DIVE on ' + day + '.\nA PDF copy of the forms you signed is attached for your records.\n\nIf you have any questions, just reply to this email.\n\nBest regards,\nYou Byunggil\nFLARE DIVE, Okinawa' },
      ja: { s: 'FLARE DIVE 書類提出の確認（' + day + '）',
            b: nm + ' 様\n\n' + day + 'にFLARE DIVEのダイビング参加書類をご提出いただき、ありがとうございます。\nご署名いただいた書類の控え（PDF）を添付いたします。大切に保管してください。\n\nご不明な点はこのメールにご返信ください。\n\nFLARE DIVE（沖縄）\nユ・ビョンギル' }
    }[data.lang] || null;
    if (!L) L = { s: 'Your FLARE DIVE dive forms (' + day + ')', b: 'Attached is a copy of the forms you signed.\nFLARE DIVE, Okinawa' };
    GmailApp.sendEmail(data.email, L.s, L.b, { attachments: [blob], name: 'FLARE DIVE', replyTo: CONFIG.OWNER_EMAIL });
  }

  // 10~11세 강습생: 사장님 알림 + 한국어 플립차트 첨부
  if (data.youth10_11) {
    var atts = [blob];
    var fc = getFolderByName_(null, CONFIG.ASSET_FOLDER, true).getFilesByName(CONFIG.FLIPCHART_KO);
    if (fc.hasNext()) atts.push(fc.next().getBlob());
    GmailApp.sendEmail(CONFIG.OWNER_EMAIL,
      '[면책서류] 10~11세 강습생 제출: ' + safeName,
      '10~11세 강습생이 서류를 제출했습니다.\n' +
      '이름: ' + safeName + '\n나이: 만 ' + data.ageYears + '세\n코스: ' + (data.courses || []).join(', ') + '\n\n' +
      '강습 시작 전에 보호자와 함께 첨부된 청소년 플립차트(한국어판)를 보여 주세요.\n' +
      '드라이브: ' + file.getUrl(),
      { attachments: atts });
  }
  return { ok: true, file: fileName, url: file.getUrl() };
}

/** 홈페이지 서버(flaredive.com/api/waiver)만 부를 수 있음. 보내는 모양: {key, data} */
function doPost(e) {
  var out;
  try {
    var q = JSON.parse(e.postData.contents), data = q && q.data;
    if (!q || !keyOk_(q.key)) throw new Error('forbidden');
    if (!data || typeof data.pdf !== 'string' || data.pdf.slice(0, 5) !== 'JVBER' || data.pdf.length > 40 * 1024 * 1024) throw new Error('bad request');
    if (!count_('all', CONFIG.MAX_DAY)) throw new Error('busy');
    out = submit_(data);
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
function print_(t) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t)); }
function keyOk_(k) { return typeof k === 'string' && k.length > 30 && print_(k) === CONFIG.KEY_PRINT; }
/** 오늘 name을 몇 번 했는지 세고, max번 안이면 true */
function count_(name, max) {
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var P = PropertiesService.getScriptProperties(), today = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyyMMdd'), o = {};
    try { o = JSON.parse(P.getProperty('COUNT') || '{}'); } catch (x) {}
    if (o.d !== today) o = { d: today, c: {} };
    var k = print_(name).slice(0, 12), n = (o.c[k] || 0) + 1;
    if (n > max) return false;
    o.c[k] = n; P.setProperty('COUNT', JSON.stringify(o));
    return true;
  } finally { lock.releaseLock(); }
}
