/* FLARE DIVE 온라인 면책서류 — 손님 작성 화면
   순서: 1 기본 정보 → 2 건강 질문 → 3 동의서 → 4 서명 → 완료
   문구·판정 규칙은 waiver-docs.js (WAIVER, judgeWaiver) */
(function () {
  'use strict';
  var W = window.WAIVER, app = document.getElementById('app');
  var qs = new URLSearchParams(location.search);

  var T = {
    title: { ko: '면책서류 작성', en: 'Diver Waiver' },
    steps: { ko: ['기본 정보', '건강 질문', '동의서', '서명'], en: ['Details', 'Medical', 'Agreements', 'Sign'] },
    mock: { ko: '시험 모드: 아직 구글 Apps Script 주소가 연결되지 않아 제출 내용은 저장되지 않습니다.', en: 'Test mode: submissions are not saved yet.' },
    intro: { ko: '참가자 한 분마다 한 장씩 작성해 주십시오. 5분 정도 걸립니다.', en: 'One form per participant. It takes about 5 minutes.' },
    sDiver: { ko: '참가자', en: 'Participant' },
    nameKo: { ko: '이름 (한글)', en: 'Name (native script)' },
    nameEn: { ko: '이름 (영문, 여권과 같게)', en: 'Name (as in passport)' },
    birth: { ko: '생년월일', en: 'Date of birth' },
    tour: { ko: '투어(첫날) 날짜', en: 'Tour date (first day)' },
    course: { ko: '참가 과정', en: 'Program' },
    email: { ko: '이메일', en: 'Email' },
    phone: { ko: '전화번호', en: 'Phone number' },
    sEm: { ko: '비상 연락처 (가족/지인)', en: 'Emergency contact (family/friend)' },
    emName: { ko: '이름', en: 'Name' },
    emRel: { ko: '관계', en: 'Relationship' },
    emPhone: { ko: '연락처 (전화번호)', en: 'Phone number' },
    sLic: { ko: '라이센스 발급 정보 (강습생)', en: 'For license issuance (course students)' },
    licAddr: { ko: '상세 주소 (영문)', en: 'Address (in English)' },
    licZip: { ko: '우편번호', en: 'Zip code' },
    licMail: { ko: 'PADI 가입 이메일', en: 'PADI account email' },
    licPrev: { ko: '이전 자격 (단체·라이센스 번호, 있는 경우)', en: 'Previous certification (agency & number, if any)' },
    req: { ko: '필수', en: 'required' },
    sMed: { ko: '다이버 메디컬 질의서', en: 'Diver Medical Questionnaire' },
    medLead: { ko: '모든 질문에 정직하게 답해 주십시오. "예"를 고르면 세부 질문이 이어집니다.', en: 'Answer every question honestly. A "Yes" opens follow-up questions.' },
    yes: { ko: '예', en: 'Yes' }, no: { ko: '아니오', en: 'No' },
    autoAge: { ko: '생년월일로 자동 표시됩니다.', en: 'Filled in from your date of birth.' },
    docT: { ko: '의사 소견서가 필요합니다.', en: 'A physician’s approval is required.' },
    docD: { ko: '이 답변이 있으면 의사의 다이빙 가능 소견서 없이는 다이빙에 참가할 수 없습니다. 서류는 끝까지 작성해 주시고, 소견서 양식을 받아 진료 후 제출해 주십시오.', en: 'With this answer you cannot dive without a physician’s written approval. Please finish this form, then take the physician’s evaluation form to a doctor.' },
    docForm: { ko: '의사 소견서 양식 (PDF)', en: 'Physician’s Evaluation Form (PDF)' },
    stopT: { ko: '다이빙에 참가할 수 없습니다.', en: 'You cannot take part in diving.' },
    stopD: { ko: '임신 중이거나 임신을 시도 중이면 다이빙하지 마십시오. 일정은 카카오톡으로 상의해 주십시오.', en: 'If you are pregnant or trying to become pregnant, do not dive. Please contact us about your booking.' },
    okT: { ko: '건강 질문에서 문제가 되는 답변이 없습니다.', en: 'No answers require a medical evaluation.' },
    medAgree: { ko: '위 참가자 진술서를 읽고 동의합니다.', en: 'I have read and agree to the Participant Statement above.' },
    sDocs: { ko: '동의서', en: 'Agreements' },
    docsLead: { ko: '각 문서를 끝까지 읽은 뒤 동의에 체크해 주십시오.', en: 'Scroll to the end of each document, then tick to agree.' },
    readAll: { ko: '끝까지 내려 읽으면 체크할 수 있습니다.', en: 'Scroll to the end to enable the checkbox.' },
    agree: { ko: '읽고 동의합니다.', en: 'I have read and agree.' },
    sPhoto: { ko: '사진 및 영상 마케팅 활용 동의', en: 'Consent for photo & video marketing use' },
    sSign: { ko: '서명', en: 'Signature' },
    signHere: { ko: '여기에 손가락으로 서명해 주십시오', en: 'Sign here with your finger' },
    clear: { ko: '지우기', en: 'Clear' },
    sigOf: { ko: '참가자 서명', en: 'Participant signature' },
    gName: { ko: '보호자 이름', en: 'Parent/guardian name' },
    gSig: { ko: '보호자 서명 (만 18세 미만 참가자)', en: 'Parent/guardian signature (participant under 18)' },
    date: { ko: '서명 날짜', en: 'Date' },
    next: { ko: '다음', en: 'Next' }, back: { ko: '이전', en: 'Back' },
    submit: { ko: '제출하기', en: 'Submit' }, sending: { ko: '제출 중입니다…', en: 'Submitting…' },
    eReq: { ko: '빠진 항목을 채워 주십시오.', en: 'Please fill in the missing items.' },
    eMed: { ko: '모든 건강 질문에 답해 주십시오.', en: 'Please answer every medical question.' },
    eDocs: { ko: '모든 동의서에 체크해 주십시오.', en: 'Please agree to every document.' },
    eSig: { ko: '서명을 해 주십시오.', en: 'Please sign.' },
    eDate: { ko: '날짜 형식을 확인해 주십시오.', en: 'Please check the dates.' },
    eSend: { ko: '제출하지 못했습니다. 잠시 후 다시 눌러 주시고, 계속 안 되면 카카오톡으로 알려 주십시오.', en: 'Submission failed. Please try again, or contact us.' },
    doneT: { ko: '제출되었습니다. 감사합니다.', en: 'Submitted. Thank you.' },
    doneOk: { ko: '현장에서 뵙겠습니다. 일행이 있으시면 이 페이지 주소를 일행에게도 보내 주십시오.', en: 'See you at the dive. If you have companions, please share this page with them.' },
    doneDoc: { ko: '의사 소견서가 필요한 답변이 있습니다. 투어 전까지 소견서를 준비해 카카오톡으로 보내 주십시오. 소견서가 없으면 다이빙에 참가할 수 없습니다.', en: 'A physician’s approval is required. Please send it to us before the tour; without it you cannot dive.' },
    doneStop: { ko: '다이빙에 참가할 수 없는 답변이 있습니다. 유병길 강사가 따로 연락드리겠습니다.', en: 'Your answers do not allow diving. We will contact you.' },
    dlPdf: { ko: '작성한 서류 PDF 받기', en: 'Download your form (PDF)' },
    another: { ko: '다른 참가자 작성하기', en: 'Fill in for another participant' },
    kakao: { ko: '카카오톡 문의하기', en: 'Contact us' }
  };
  var DOCTOR_PDF = 'https://flaredive.com/wp-content/uploads/2025/03/10346K-%EB%8B%A4%EC%9D%B4%EB%B2%84-%EB%A9%94%EB%94%94%EC%BB%AC-%EC%96%91%EC%8B%9D-Diver-Medical-1.pdf';
  var KAKAO = 'http://pf.kakao.com/_zFlZd/chat';

  var S = {
    lang: qs.get('lang') === 'en' ? 'en' : 'ko',
    step: 0,
    f: { reservation: qs.get('r') || '', nameKo: qs.get('n') || '', nameEn: '', birth: '', tourDate: qs.get('d') || '', course: qs.get('c') || '', email: '', phone: '',
         emName: '', emRel: '', emPhone: '', licAddr: '', licZip: '', licMail: '', licPrev: '', guardianName: '' },
    a: {}, medAgree: false, agreed: {}, read: {}, photo: '', sig: null, gsig: null
  };
  function t(k) { return T[k][S.lang]; }
  function L(o) { return o[S.lang] || o.ko; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { var d = new Date(Date.now() + 9 * 3600e3); return d.toISOString().slice(0, 10); }
  function judge() { return judgeWaiver(S.a, S.f.birth, S.f.tourDate || today()); }
  function dispName() { return S.f.nameKo || S.f.nameEn || '____'; }

  // ---------- 화면 ----------
  function head() {
    var h = '<div class="wv-top"><h1>' + t('title') + '</h1><div class="lang" role="group" aria-label="Language">' +
      '<button type="button" data-lang="ko" aria-pressed="' + (S.lang === 'ko') + '">한국어</button>' +
      '<button type="button" data-lang="en" aria-pressed="' + (S.lang === 'en') + '">English</button></div></div>';
    if (!window.WAIVER_ENDPOINT) h += '<p class="mock">' + t('mock') + '</p>';
    if (S.step < 4) {
      h += '<ol class="wsteps">' + t('steps').map(function (s, i) {
        return '<li class="' + (i === S.step ? 'on' : i < S.step ? 'done' : '') + '">' + (i + 1) + '. ' + s + '</li>';
      }).join('') + '</ol>';
    }
    return h;
  }
  function fld(k, label, type, opt) {
    opt = opt || {};
    return '<label class="fld"><span>' + label + (opt.req ? ' <i>*</i>' : '') + '</span><input type="' + (type || 'text') + '" name="' + k + '" value="' + esc(S.f[k]) + '"' +
      (opt.ac ? ' autocomplete="' + opt.ac + '"' : '') + (opt.req ? ' required' : '') + (opt.min ? ' min="' + opt.min + '"' : '') + (opt.max ? ' max="' + opt.max + '"' : '') + '>' + (opt.note ? '<small>' + opt.note + '</small>' : '') + '</label>';
  }
  // 생년월일 달력은 만 9~80세 범위(투어 날 만 10세가 되는 손님 포함)에서만 고르게 함
  function yearsAgo(n) { return (+today().slice(0, 4) - n) + today().slice(4).replace('-02-29', '-02-28'); }
  function step0() {
    var h = '<p class="lead">' + t('intro') + '</p><h2>' + t('sDiver') + '</h2>' +
      '<div class="row2">' + fld('nameKo', t('nameKo'), 'text', { req: S.lang === 'ko', ac: 'name' }) + fld('nameEn', t('nameEn'), 'text', { req: true }) + '</div>' +
      '<div class="row2">' + fld('birth', t('birth'), 'date', { req: true, ac: 'bday', min: yearsAgo(80), max: yearsAgo(9) }) + fld('tourDate', t('tour'), 'date', { req: true }) + '</div>' +
      '<div class="fld"><span>' + t('course') + ' <i>*</i></span><div class="chips">' + W.courses.map(function (c) {
        return '<label><input type="radio" name="course" value="' + c.id + '"' + (S.f.course === c.id ? ' checked' : '') + '>' + L(c) + '</label>';
      }).join('') + '</div></div>' +
      '<div class="row2">' + fld('email', t('email'), 'email', { req: true, ac: 'email' }) + fld('phone', t('phone'), 'tel', { req: true, ac: 'tel' }) + '</div>' +
      '<h2>' + t('sEm') + '</h2><div class="row2">' + fld('emName', t('emName'), 'text', { req: true }) + fld('emRel', t('emRel'), 'text', { req: true }) + '</div>' +
      fld('emPhone', t('emPhone'), 'tel', { req: true });
    if (S.f.course === 'padi') {
      h += '<h2>' + t('sLic') + '</h2>' + fld('licAddr', t('licAddr'), 'text', { req: true }) +
        '<div class="row2">' + fld('licZip', t('licZip'), 'text', { req: true }) + fld('licMail', t('licMail'), 'email', { req: true }) + '</div>' + fld('licPrev', t('licPrev'));
    }
    return h;
  }
  function yn(id) {
    var v = S.a[id];
    return '<div class="yn" role="radiogroup"><label class="y"><input type="radio" name="' + id + '" value="y"' + (v === 'y' ? ' checked' : '') + '>' + t('yes') + '</label>' +
      '<label><input type="radio" name="' + id + '" value="n"' + (v === 'n' ? ' checked' : '') + '>' + t('no') + '</label></div>';
  }
  function docAlert() {
    return '<div class="alert doc"><b>' + t('docT') + '</b>' + t('docD') + ' <a href="' + DOCTOR_PDF + '" target="_blank" rel="noopener">' + t('docForm') + '</a></div>';
  }
  function step1() {
    var M = W.medical, j = judge(), age = j.age;
    var h = '<h2>' + t('sMed') + '</h2><p class="lead">' + t('medLead') + '</p><div class="box"><p style="font-size:14px;color:#555">' + L(M.intro) + '</p></div><div class="box">';
    M.questions.forEach(function (q, i) {
      var auto = q.id === 'q2' && age !== null;
      if (auto) S.a.q2 = age >= 45 ? 'y' : 'n';
      h += '<div class="mq" id="mq-' + q.id + '"><p><span class="no">' + (i + 1) + '</span>' + L(q) + '</p>' +
        (auto ? '<p class="auto">' + (S.a.q2 === 'y' ? t('yes') : t('no')) + ' · ' + t('autoAge') + '</p>' : yn(q.id));
      if (q.star && S.a[q.id] === 'y') h += docAlert();
      if (q.box && S.a[q.id] === 'y') {
        var b = M.boxes[q.box];
        h += '<div class="sub"><p class="bt">' + L(b) + '</p>';
        b.items.forEach(function (it, k) {
          var id = q.box + (k + 1);
          h += '<div class="mq"><p>' + L(it) + '</p>' + yn(id) + (S.a[id] === 'y' ? docAlert() : '') + '</div>';
        });
        h += '</div>';
      }
      h += '</div>';
    });
    h += '<div class="mq"><p><span class="no">+</span>' + L(M.pregnancy) + '</p>' + yn('preg') +
      (S.a.preg === 'y' ? '<div class="alert stop"><b>' + t('stopT') + '</b>' + t('stopD') + ' <a href="' + KAKAO + '">' + t('kakao') + '</a></div>' : '') + '</div></div>';
    if (age !== null && age >= W.shopRules.doctorAge) h += docAlert().replace(t('docD'), S.lang === 'ko' ? '만 60세 이상인 분은 의사 소견서를 지참해 주셔야 다이빙에 참가할 수 있습니다.' : 'Divers aged 60 or over must bring a physician’s approval.');
    h += '<div class="final">' + L(M.statement) + '</div><label class="chk"><input type="checkbox" name="medAgree"' + (S.medAgree ? ' checked' : '') + '>' + t('medAgree') + '</label>' +
      '<p class="src" style="font-size:12px;color:var(--mute)">' + L(M.source) + '</p>';
    return h;
  }
  function paras(arr) { return arr.map(function (p) { return '<p>' + esc(p.replace(/\{name\}/g, dispName())) + '</p>'; }).join(''); }
  function step2() {
    var h = '<h2>' + t('sDocs') + '</h2><p class="lead">' + t('docsLead') + '</p>';
    W.docs.forEach(function (d) {
      var pend = d.pending && d.pending[S.lang];
      h += '<section class="doc"><h3>' + L(d.title) + (pend ? ' <span class="q">' + esc(pend) + '</span>' : '') + '</h3><div class="scroll" data-doc="' + d.id + '">' + paras(d[S.lang]) +
        '<p class="src">' + L(d.source) + '</p></div>' + (S.read[d.id] ? '' : '<p class="hint">' + t('readAll') + '</p>') +
        '<label class="agree"><input type="checkbox" name="agree-' + d.id + '"' + (S.agreed[d.id] ? ' checked' : '') + (S.read[d.id] ? '' : ' disabled') + '>' + t('agree') + '</label></section>';
    });
    h += '<h2>' + t('sPhoto') + '</h2><p style="margin-bottom:10px">' + L(W.photo.q) + '</p><div class="chips">' + W.photo.options.map(function (o) {
      return '<label><input type="radio" name="photo" value="' + o.id + '"' + (S.photo === o.id ? ' checked' : '') + '>' + L(o) + '</label>';
    }).join('') + '</div>';
    return h;
  }
  function sigBox(key, label) {
    return '<p class="fld" style="margin:0 0 6px"><span>' + label + ' <i>*</i></span></p><div class="sig"><canvas data-sig="' + key + '"></canvas>' +
      (S[key] ? '' : '<div class="ph">' + t('signHere') + '</div>') + '</div><div class="sig-bar"><span>' + t('date') + ': ' + today() + '</span><button type="button" data-clear="' + key + '">' + t('clear') + '</button></div>';
  }
  function step3() {
    var j = judge();
    var h = '<h2>' + t('sSign') + '</h2>';
    if (j.status === 'stop') h += '<div class="alert stop"><b>' + t('stopT') + '</b>' + t('stopD') + '</div>';
    else if (j.status === 'doctor') h += docAlert();
    else h += '<div class="alert ok"><b>' + t('okT') + '</b></div>';
    h += '<div class="final" style="margin-top:16px">' + esc(L(W.final)) + '</div>' + sigBox('sig', t('sigOf') + ' · ' + esc(dispName()));
    if (j.minor) h += fld('guardianName', t('gName'), 'text', { req: true }) + sigBox('gsig', t('gSig'));
    return h;
  }
  function done(res) {
    var j = judge(), msg = j.status === 'stop' ? t('doneStop') : j.status === 'doctor' ? t('doneDoc') : t('doneOk');
    var cls = j.status === 'stop' ? 'stop' : j.status === 'doctor' ? 'doc' : 'ok';
    var h = '<div class="done"><h2>' + t('doneT') + '</h2><div class="alert ' + cls + '" style="text-align:left;margin-top:16px">' + msg + '</div>';
    if (res && res.pdf) h += '<p><a class="btn sub" download="' + esc(res.fileName || 'waiver.pdf') + '" href="data:application/pdf;base64,' + res.pdf + '">' + t('dlPdf') + '</a></p>';
    h += '<p><a class="btn main" href="' + location.pathname + '?' + new URLSearchParams({ r: S.f.reservation, d: S.f.tourDate, lang: S.lang }).toString() + '">' + t('another') + '</a></p>' +
      '<p><a class="btn kakao" href="' + KAKAO + '">' + t('kakao') + '</a></p></div>';
    return h;
  }
  function render(res) {
    var body = [step0, step1, step2, step3][S.step];
    var h = head() + (S.step === 4 ? done(res) : body() + '<p class="err" id="err"></p><div class="nav">' +
      (S.step > 0 ? '<button type="button" class="btn sub" data-go="-1">' + t('back') + '</button>' : '') +
      '<button type="button" class="btn main" data-go="1">' + (S.step === 3 ? t('submit') : t('next')) + '</button></div>');
    app.innerHTML = h;
    app.querySelectorAll('canvas[data-sig]').forEach(setupSig);
    app.querySelectorAll('.scroll[data-doc]').forEach(function (el) {
      if (el.scrollHeight <= el.clientHeight + 4) markRead(el.dataset.doc);
      el.addEventListener('scroll', function () { if (el.scrollTop + el.clientHeight >= el.scrollHeight - 12) markRead(el.dataset.doc); });
    });
  }
  function markRead(id) {
    if (S.read[id]) return;
    S.read[id] = true;
    var sec = app.querySelector('.scroll[data-doc="' + id + '"]').parentNode;
    var cb = sec.querySelector('input[type=checkbox]'); cb.disabled = false;
    var hint = sec.querySelector('.hint'); if (hint) hint.remove();
  }

  // ---------- 서명 패드 ----------
  function setupSig(cv) {
    var key = cv.dataset.sig, ctx = cv.getContext('2d'), r = window.devicePixelRatio || 1, drawing = false, last = null;
    var w = cv.clientWidth, hgt = cv.clientHeight;
    cv.width = w * r; cv.height = hgt * r; ctx.scale(r, r);
    ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#111';
    if (S[key + 'Full']) { var im = new Image(); im.onload = function () { ctx.drawImage(im, 0, 0, w, hgt); }; im.src = S[key + 'Full']; }
    function pos(e) { var b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
    cv.addEventListener('pointerdown', function (e) { drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); var ph = cv.parentNode.querySelector('.ph'); if (ph) ph.remove(); ctx.beginPath(); ctx.arc(last.x, last.y, 1.1, 0, 7); ctx.fillStyle = '#111'; ctx.fill(); });
    cv.addEventListener('pointermove', function (e) { if (!drawing) return; var p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; });
    function end() { if (!drawing) return; drawing = false; S[key + 'Full'] = cv.toDataURL('image/png'); S[key] = cropped(cv); }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }

  // 서명 부분만 잘라 투명 배경 PNG로 (원본 서류 밑줄 위에 얹기 위해)
  function cropped(cv) {
    var c = cv.getContext('2d'), W = cv.width, H = cv.height, px = c.getImageData(0, 0, W, H).data;
    var x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    var pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
    o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    return o.toDataURL('image/png');
  }

  // ---------- 입력 반영 ----------
  app.addEventListener('input', function (e) {
    var el = e.target, n = el.name;
    if (!n) return;
    if (n in S.f && el.type !== 'radio') S.f[n] = el.value.trim();
  });
  app.addEventListener('change', function (e) {
    var el = e.target, n = el.name;
    if (!n) return;
    if (n === 'course') { S.f.course = el.value; render(); return; }
    if (n === 'photo') { S.photo = el.value; return; }
    if (n === 'medAgree') { S.medAgree = el.checked; return; }
    if (n.indexOf('agree-') === 0) { S.agreed[n.slice(6)] = el.checked; return; }
    if (el.type === 'radio') {
      S.a[n] = el.value;
      var y = window.scrollY; render(); window.scrollTo({ top: y, behavior: 'instant' }); return;
    }
    if (n in S.f) S.f[n] = el.value.trim();
  });
  app.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.lang) { S.lang = b.dataset.lang; document.documentElement.lang = S.lang; render(); return; }
    if (b.dataset.clear) { S[b.dataset.clear] = null; S[b.dataset.clear + 'Full'] = null; render(); return; }
    if (b.dataset.go) {
      var d = +b.dataset.go;
      if (d < 0) { S.step--; render(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }
      var err = check();
      if (err) { var p = document.getElementById('err'); p.textContent = err; p.scrollIntoView({ block: 'center' }); return; }
      if (S.step === 3) { send(b); return; }
      S.step++; render(); window.scrollTo({ top: 0, behavior: 'instant' });
    }
  });

  var DATE = /^\d{4}-\d{2}-\d{2}$/;
  function check() {
    var f = S.f;
    if (S.step === 0) {
      var need = ['nameEn', 'birth', 'tourDate', 'course', 'email', 'phone', 'emName', 'emRel', 'emPhone'];
      if (S.lang === 'ko') need.unshift('nameKo');
      if (f.course === 'padi') need.push('licAddr', 'licZip', 'licMail');
      if (need.some(function (k) { return !f[k]; })) return t('eReq');
      if (!DATE.test(f.birth) || !DATE.test(f.tourDate) || f.birth >= f.tourDate) return t('eDate');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return t('eReq');
    }
    if (S.step === 1) { if (judge().missing.length || !S.medAgree) return t('eMed'); }
    if (S.step === 2) { if (W.docs.some(function (d) { return !S.agreed[d.id]; }) || !S.photo) return t('eDocs'); }
    if (S.step === 3) {
      if (!S.sig) return t('eSig');
      if (judge().minor && (!S.f.guardianName || !S.gsig)) return t('eSig');
    }
    return '';
  }

  function payload() {
    var f = S.f, j = judge();
    return {
      v: W.version, lang: S.lang, reservation: f.reservation, nameKo: f.nameKo, nameEn: f.nameEn, birth: f.birth, tourDate: f.tourDate, course: f.course,
      email: f.email, phone: f.phone, emergency: { name: f.emName, relation: f.emRel, phone: f.emPhone },
      license: f.course === 'padi' ? { address: f.licAddr, zip: f.licZip, padiEmail: f.licMail, previous: f.licPrev } : null,
      answers: S.a, medAgree: S.medAgree, agreed: S.agreed, photo: S.photo,
      signature: S.sig, guardian: j.minor ? { name: f.guardianName, signature: S.gsig } : null,
      signedDate: today(), ua: navigator.userAgent.slice(0, 200), website: ''
    };
  }
  function send(btn) {
    btn.disabled = true; btn.textContent = t('sending');
    var data = payload();
    if (!window.WAIVER_ENDPOINT) { window.__lastWaiver = data; S.step = 4; render(); window.scrollTo({ top: 0, behavior: 'instant' }); return; }
    fetch(window.WAIVER_ENDPOINT, { method: 'POST', body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) { if (!res.ok) throw new Error(res.error || 'fail'); S.step = 4; render(res); window.scrollTo({ top: 0, behavior: 'instant' }); })
      .catch(function () { btn.disabled = false; btn.textContent = t('submit'); var p = document.getElementById('err'); p.textContent = t('eSend'); });
  }

  document.documentElement.lang = S.lang;
  render();
})();
