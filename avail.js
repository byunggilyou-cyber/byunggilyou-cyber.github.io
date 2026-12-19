/* 공석 달력: 구글 캘린더 자동 계산 결과(날짜와 상태만)를 읽어 달력으로 표시
   사용: <div class="avail" data-src="URL" data-product="all|fun|course|free|team" data-tabs="1" data-months="1"></div> */
(function () {
  var KAKAO = 'https://pf.kakao.com/_zFlZd/chat';
  var PRODUCTS = {
    fun:    { name: '펀다이빙', key: 'fun',
              text: { open: '예약 가능 (하루 최대 4명)', ask: '문의 필요 · 보트 공석을 확인해 안내합니다', closed: '마감' } },
    course: { name: 'PADI 오픈워터', key: 'courseStart',
              text: { open: '이 날 시작 가능 (2일 과정, 2명까지)', one: '이 날 시작 가능 (2일 과정, 1명)', ask: '문의 필요', closed: '마감' } },
    free:   { name: '프리다이빙', key: 'free',
              text: { open: '예약 가능 (4인 이상)', ask: '문의 필요', closed: '마감' } },
    team:   { name: '팀 투어', key: 'team',
              text: { ask: '일정 문의 가능', closed: '마감' } }
  };
  var SHORT = { open: '가능', one: '1명', ask: '문의', closed: '마감' };
  // 펀·강습·프리를 하나로 합친 상태
  function merged(r) {
    if (r.fun === 'open') return 'open';
    if (r.fun === 'ask' || r.course === 'one' || r.course === 'ask' || r.free === 'ask') return 'ask';
    return 'closed';
  }
  function mergedText(r) {
    var m = merged(r);
    if (m === 'open') {
      return '<span class="s s-open">예약 가능</span><br>펀다이빙 최대 4명 · 프리다이빙 4인 이상<br>' +
        (r.courseStart === 'open' ? 'PADI 오픈워터: 이 날 시작 가능 (2일 과정, 2명까지)' :
         r.courseStart === 'one' ? 'PADI 오픈워터: 이 날 시작 가능 (2일 과정, 1명)' :
         'PADI 오픈워터: 3일 연속 일정이 비지 않아 이 날 시작은 문의해 주십시오');
    }
    if (m === 'ask') {
      if (r.fun === 'ask' && r.course === 'ask') return '<span class="s s-ask">문의 필요</span><br>일정을 확인해 안내해 드립니다.';
      if (r.fun === 'ask') return '<span class="s s-ask">펀다이빙 문의 필요</span><br>같은 날 펀다이빙 손님이 있어 보트 공석을 확인해 안내합니다. 다른 프로그램은 마감입니다.';
      if (r.course === 'one') return '<span class="s s-ask">PADI 강습 1명 합류 가능</span><br>같은 일정의 강습에 1명 더 참가하실 수 있습니다. 다른 프로그램은 마감입니다.';
      return '<span class="s s-ask">문의 필요</span><br>일정을 확인해 안내해 드립니다.';
    }
    return '<span class="s s-closed">마감</span>';
  }
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  var cache = {};

  function load(src) {
    if (!cache[src]) cache[src] = fetch(src, { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
    return cache[src];
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function kakao(label) {
    return '<a class="btn kakao" href="' + KAKAO + '"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>' + label + '</a>';
  }
  function fmtDate(s) {
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '월 ' + (+p[2]) + '일(' + WD[d.getDay()] + ')';
  }
  function fmtUpdated(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    var t = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    return '마지막 확인: ' + t + ' (일본 시간)';
  }

  function mount(root) {
    var src = root.getAttribute('data-src');
    var product = root.getAttribute('data-product') || 'fun';
    var tabs = root.getAttribute('data-tabs') === '1';
    var opt = { ym: root.getAttribute('data-ym') || '', sel: root.getAttribute('data-sel') || '', book: root.getAttribute('data-book') === '1' };
    root.innerHTML = '<p class="av-load">공석 정보를 불러오는 중입니다.</p>';
    load(src).then(function (data) { render(root, data, product, tabs, opt); })
      .catch(function () {
        root.innerHTML = '<div class="av-fail"><p>공석 정보를 불러오지 못했습니다. 카카오톡으로 날짜를 알려 주시면 바로 확인해 드립니다.</p>' + kakao('카카오톡 문의하기') + '</div>';
      });
  }

  var BOOK = { fun: 'kerama', course: 'ow', free: 'free' };
  function render(root, data, product, tabs, opt) {
    opt = opt || {};
    var byDate = {};
    (data.days || []).forEach(function (d) { byDate[d.date] = d; });
    var first = data.days && data.days[0] ? data.days[0].date : null;
    var last = data.days && data.days.length ? data.days[data.days.length - 1].date : null;
    if (!first) { root.innerHTML = '<div class="av-fail"><p>공석 정보를 준비 중입니다.</p>' + kakao('카카오톡 문의하기') + '</div>'; return; }
    var ym = first.slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(opt.ym || '') && opt.ym >= ym && opt.ym <= last.slice(0, 7)) ym = opt.ym;
    var sel = byDate[opt.sel] ? opt.sel : null;

    root.innerHTML = '';
    var top = el('div', 'av-top');
    if (tabs) {
      var tl = el('div', 'av-tabs'); tl.setAttribute('role', 'tablist');
      Object.keys(PRODUCTS).forEach(function (k) {
        var b = el('button', 'av-tab', PRODUCTS[k].name); b.type = 'button';
        b.setAttribute('role', 'tab'); b.dataset.p = k;
        b.addEventListener('click', function () { product = k; sel = null; draw(); });
        tl.appendChild(b);
      });
      top.appendChild(tl);
    }
    var nav = el('div', 'av-nav');
    var prev = el('button', 'av-arrow', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', '이전 달');
    var title = el('h3', 'av-month');
    var next = el('button', 'av-arrow', '›'); next.type = 'button'; next.setAttribute('aria-label', '다음 달');
    nav.appendChild(prev); nav.appendChild(title); nav.appendChild(next);
    top.appendChild(nav);
    root.appendChild(top);
    var body = el('div', 'av-body'); root.appendChild(body);
    var detail = el('div', 'av-detail'); detail.setAttribute('aria-live', 'polite'); root.appendChild(detail);
    var foot = opt.book ? el('div', 'av-foot', '<ul class="av-legend"><li><i class="s-open"></i>예약 가능</li><li><i class="s-ask"></i>문의 필요</li><li><i class="s-closed"></i>마감</li></ul>') : el('div', 'av-foot',
      '<ul class="av-legend"><li><i class="s-open"></i>예약 가능</li><li><i class="s-ask"></i>문의 필요</li><li><i class="s-closed"></i>마감</li></ul>' +
      '<p class="av-warn">실제 공석은 캘린더와 다를 수 있습니다.</p>' +
      '<p>4인 이상 팀 투어는 날짜와 관계없이 카카오톡으로 일정 문의를 받습니다(휴무일 제외).<br>예약은 예약금 결제가 확인되면 확정됩니다.<br>' + fmtUpdated(data.updated) + '</p>');
    root.appendChild(foot);

    function shift(n) {
      var p = ym.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1);
      return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    }
    prev.addEventListener('click', function () { ym = shift(-1); draw(); });
    next.addEventListener('click', function () { ym = shift(1); draw(); });

    function draw() {
      var ALL = product === 'all';
      var P = ALL ? { name: '', key: null, text: {} } : PRODUCTS[product];
      if (tabs) [].forEach.call(root.querySelectorAll('.av-tab'), function (b) { b.setAttribute('aria-selected', b.dataset.p === product ? 'true' : 'false'); });
      var p = ym.split('-');
      title.textContent = (+p[0]) + '년 ' + (+p[1]) + '월';
      prev.disabled = ym <= first.slice(0, 7);
      next.disabled = ym >= last.slice(0, 7);
      if (product === 'team') {
        body.innerHTML = '<div class="av-team"><p><b>4인 이상 팀 투어는 날짜와 관계없이 일정 문의를 받습니다.</b><br>원하시는 날짜, 인원, 레벨을 알려 주시면 보트와 일정을 맞춰 안내해 드립니다. 휴무일은 진행하지 않습니다.</p>' + kakao('카톡으로 팀 일정 문의') + '</div>';
        detail.innerHTML = ''; nav.style.visibility = 'hidden'; foot.style.display = 'none';
        return;
      }
      nav.style.visibility = ''; foot.style.display = '';
      var grid = el('div', 'av-grid'); grid.setAttribute('role', 'grid');
      WD.forEach(function (w, i) { grid.appendChild(el('div', 'av-wd' + (i === 0 ? ' sun' : i === 6 ? ' sat' : ''), w)); });
      var y = +p[0], m = +p[1] - 1, start = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate();
      for (var i = 0; i < start; i++) grid.appendChild(el('div', 'av-pad'));
      for (var day = 1; day <= n; day++) {
        var ds = ym + '-' + String(day).padStart(2, '0');
        var rec = byDate[ds];
        var st = rec ? (ALL ? merged(rec) : rec[P.key]) : null;
        var b = el('button', 'av-day ' + (st ? 's-' + (st === 'one' ? 'open' : st) : 'off'));
        b.type = 'button';
        b.innerHTML = '<span class="d">' + day + '</span>' + (st ? '<span class="t">' + SHORT[st] + '</span>' : '');
        if (!st) { b.disabled = true; b.setAttribute('aria-label', fmtDate(ds) + ' 안내 기간 아님'); }
        else {
          b.setAttribute('aria-label', fmtDate(ds) + ' ' + (ALL ? '' : P.name + ' ') + (ALL ? SHORT[st] : (P.text[st] || SHORT[st])));
          if (sel === ds) b.setAttribute('aria-pressed', 'true');
          (function (ds, st) { b.addEventListener('click', function () { sel = ds; draw(); }); })(ds, st);
        }
        grid.appendChild(b);
      }
      body.innerHTML = ''; body.appendChild(grid);
      if (sel && byDate[sel]) {
        var s = ALL ? merged(byDate[sel]) : byDate[sel][P.key];
        var msg = ALL ? '<p><b>' + fmtDate(sel) + '</b><br>' + mergedText(byDate[sel]) + '</p>'
          : '<p><b>' + fmtDate(sel) + ' · ' + P.name + '</b><br><span class="s s-' + (s === 'one' ? 'open' : s) + '">' + (P.text[s] || SHORT[s]) + '</span></p>';
        if (s !== 'closed' && opt.book && BOOK[product]) msg += '<a class="btn av-book" href="booking-form.html?course=' + BOOK[product] + '&date=' + sel + '">' + (+sel.slice(5, 7)) + '월 ' + (+sel.slice(8)) + '일로 예약 양식 작성</a>' + (s === 'ask' ? kakao('카톡으로 먼저 문의') : '');
        else if (s !== 'closed') msg += kakao(s === 'ask' ? '카톡으로 문의' : '카톡으로 예약 문의');
        else msg += '<p class="av-alt">다른 날짜를 골라 보시거나 카카오톡으로 상담해 주십시오.</p>';
        detail.innerHTML = msg;
      } else {
        detail.innerHTML = '<p class="av-hint">' + (opt.book ? '날짜를 누르면 그 날짜로 예약 양식을 작성할 수 있습니다.' : '날짜를 누르면 자세한 안내가 나옵니다.') + '</p>';
      }
    }
    draw();
  }

  window.FDAvail = { mount: mount };
  function init() { [].forEach.call(document.querySelectorAll('.avail[data-src]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
