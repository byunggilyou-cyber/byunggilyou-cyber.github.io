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
  TZ: 'Asia/Tokyo'
};

function doGet() {
  // 화면(index.html)은 드라이브 app-assets 폴더에 있는 파일을 읽어 씁니다. 수정할 때는 그 파일만 바꾸면 됩니다.
  var html = assetFolder_().getFilesByName('index.html').next().getBlob().getDataAsString('UTF-8');
  return HtmlService.createHtmlOutput(html)
    .setTitle('FLARE DIVE Waiver')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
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

/** 최초 1회: app-assets 폴더 안의 assets1~4.zip 을 풀어 둔다. (편집기에서 setupAssets 선택 후 실행) */
function setupAssets() {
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

/** 클라이언트가 자료 파일을 base64로 받아간다. */
function getAsset(name) {
  var cache = CacheService.getScriptCache();
  var it = assetFolder_().getFilesByName(name);
  if (!it.hasNext()) throw new Error('asset not found: ' + name);
  var blob = it.next().getBlob();
  if (/\.json$/.test(name)) return blob.getDataAsString();
  return Utilities.base64Encode(blob.getBytes());
}

/**
 * 제출: 클라이언트에서 만든 PDF(base64)를 저장하고 메일 발송
 * data = {pdf, name, email, lang, youth10_11, courses, ageYears}
 */
function submit(data) {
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

  // 손님 사본
  if (data.email) {
    var subj = { ko: '[FLARE DIVE] 서명하신 서류 사본입니다', en: '[FLARE DIVE] Copy of your signed forms', ja: '[FLARE DIVE] ご署名いただいた書類の控え' }[data.lang] || '[FLARE DIVE] Copy of your signed forms';
    var body = { ko: '서명하신 서류의 사본을 첨부합니다. 감사합니다.\nFLARE DIVE', en: 'Attached is a copy of the forms you signed. Thank you.\nFLARE DIVE', ja: 'ご署名いただいた書類の控えを添付いたします。ありがとうございました。\nFLARE DIVE' }[data.lang];
    GmailApp.sendEmail(data.email, subj, body, { attachments: [blob], name: 'FLARE DIVE' });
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

/** 클라우드플레어 등 외부 페이지에서 보내는 제출(POST). 화면은 구글에서 열리지 않음. */
function doPost(e) {
  var out;
  try {
    var data = JSON.parse(e.postData.contents);
    if (!data || !data.pdf || data.pdf.length > 40 * 1024 * 1024) throw new Error('bad request');
    out = submit(data);
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
