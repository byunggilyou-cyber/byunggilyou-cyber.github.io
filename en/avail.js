/* 공석 달력: 구글 캘린더 자동 계산 결과(날짜와 상태만)를 읽어 달력으로 표시
   사용: <div class="avail" data-src="URL" data-product="all|fun|course|free|team" data-tabs="1" data-months="1"></div> */
(function () {
  var KAKAO = 'https://wa.me/818022206583';
  var PRODUCTS = {
    fun:    { name: 'Fun diving', key: 'fun',
              text: { open: 'Available (up to 4 people a day)', ask: 'Ask us · we will check boat availability', closed: 'Full' } },
    course: { name: 'PADI Open Water', key: 'courseStart',
              text: { open: 'Can start this day (2-day course, up to 2 people)', one: 'Can start this day (2-day course, 1 person)', ask: 'Ask us', closed: 'Full' } },
    free:   { name: 'Freediving', key: 'free',
              text: { open: 'Available (4 people or more)', ask: 'Ask us', closed: 'Full' } },
    team:   { name: 'Team tours', key: 'team',
              text: { ask: 'Ask about dates', closed: 'Full' } }
  };
  var SHORT = { open: 'Open', one: '1 left', ask: 'Ask', closed: 'Full' };
  // 펀·강습·프리를 하나로 합친 상태
  function merged(r) {
    if (r.fun === 'open') return 'open';
    if (r.fun === 'ask' || r.course === 'one' || r.course === 'ask' || r.free === 'ask') return 'ask';
    return 'closed';
  }
  function mergedText(r) {
    var m = merged(r);
    if (m === 'open') {
      return '<span class="s s-open">Available</span><br>Fun diving up to 4 people · Freediving 4 or more<br>' +
        (r.courseStart === 'open' ? 'PADI Open Water: can start this day (2-day course, up to 2 people)' :
         r.courseStart === 'one' ? 'PADI Open Water: can start this day (2-day course, 1 person)' :
         'PADI Open Water: the following days are not all free, so please ask about starting this day');
    }
    if (m === 'ask') {
      if (r.fun === 'ask' && r.course === 'ask') return '<span class="s s-ask">Ask us</span><br>We will check the schedule for you.';
      if (r.fun === 'ask') return '<span class="s s-ask">Fun diving: ask us</span><br>Other guests are diving that day, so we will check boat availability. Other programs are full.';
      if (r.course === 'one') return '<span class="s s-ask">PADI course: 1 more can join</span><br>One more person can join the course on this schedule. Other programs are full.';
      return '<span class="s s-ask">Ask us</span><br>We will check the schedule for you.';
    }
    return '<span class="s s-closed">Full</span>';
  }
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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
    return '<a class="btn kakao wa" href="' + KAKAO + '"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>' + label + '</a>';
  }
  function fmtDate(s) {
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return WD[d.getDay()] + ', ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+p[1] - 1] + ' ' + (+p[2]);
  }
  function fmtUpdated(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    var t = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    return 'Last checked: ' + t + ' (Japan time)';
  }

  function mount(root) {
    var src = root.getAttribute('data-src');
    var product = root.getAttribute('data-product') || 'fun';
    var tabs = root.getAttribute('data-tabs') === '1';
    var opt = { ym: root.getAttribute('data-ym') || '', sel: root.getAttribute('data-sel') || '', book: root.getAttribute('data-book') === '1' };
    root.innerHTML = '<p class="av-load">Loading availability…</p>';
    load(src).then(function (data) { render(root, data, product, tabs, opt); })
      .catch(function () {
        root.innerHTML = '<div class="av-fail"><p>We could not load availability. Send us your dates on WhatsApp and we will check right away.</p>' + kakao('Contact us on WhatsApp') + '</div>';
      });
  }

  var BOOK = { fun: 'kerama', course: 'ow', free: 'free' };
  function render(root, data, product, tabs, opt) {
    opt = opt || {};
    var byDate = {};
    (data.days || []).forEach(function (d) { byDate[d.date] = d; });
    var first = data.days && data.days[0] ? data.days[0].date : null;
    var last = data.days && data.days.length ? data.days[data.days.length - 1].date : null;
    if (!first) { root.innerHTML = '<div class="av-fail"><p>Availability is being prepared.</p>' + kakao('Contact us on WhatsApp') + '</div>'; return; }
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
    var prev = el('button', 'av-arrow', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', 'Previous month');
    var title = el('h3', 'av-month');
    var next = el('button', 'av-arrow', '›'); next.type = 'button'; next.setAttribute('aria-label', 'Next month');
    nav.appendChild(prev); nav.appendChild(title); nav.appendChild(next);
    top.appendChild(nav);
    root.appendChild(top);
    var body = el('div', 'av-body'); root.appendChild(body);
    var detail = el('div', 'av-detail'); detail.setAttribute('aria-live', 'polite'); root.appendChild(detail);
    var foot = opt.book ? el('div', 'av-foot', '<ul class="av-legend"><li><i class="s-open"></i>Available</li><li><i class="s-ask"></i>Ask us</li><li><i class="s-closed"></i>Full</li></ul>') : el('div', 'av-foot',
      '<ul class="av-legend"><li><i class="s-open"></i>Available</li><li><i class="s-ask"></i>Ask us</li><li><i class="s-closed"></i>Full</li></ul>' +
      '<p class="av-warn">Actual availability may differ from the calendar.</p>' +
      '<p>For team tours of 4 or more, ask us about any date on WhatsApp (except days off).<br>Bookings are confirmed once the deposit is paid.<br>' + fmtUpdated(data.updated) + '</p>');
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
      title.textContent = ['January','February','March','April','May','June','July','August','September','October','November','December'][+p[1] - 1] + ' ' + (+p[0]);
      prev.disabled = ym <= first.slice(0, 7);
      next.disabled = ym >= last.slice(0, 7);
      if (product === 'team') {
        body.innerHTML = '<div class="av-team"><p><b>Team tours of 4 or more: ask us about any date.</b><br>Tell us your dates, group size and level, and we will arrange the boat and schedule. We do not run tours on our days off.</p>' + kakao('Ask about team dates on WhatsApp') + '</div>';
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
        if (!st) { b.disabled = true; b.setAttribute('aria-label', fmtDate(ds) + ' not available for booking'); }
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
        else if (s !== 'closed') msg += kakao(s === 'ask' ? 'Ask on WhatsApp' : 'Book on WhatsApp');
        else msg += '<p class="av-alt">Please choose another date or talk to us on WhatsApp.</p>';
        detail.innerHTML = msg;
      } else {
        detail.innerHTML = '<p class="av-hint">' + (opt.book ? 'Tap a date to fill in the booking form for that date.' : 'Tap a date for details.') + '</p>';
      }
    }
    draw();
  }

  window.FDAvail = { mount: mount };
  function init() { [].forEach.call(document.querySelectorAll('.avail[data-src]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
