/* 공석 달력: 구글 캘린더 자동 계산 결과(날짜와 상태만)를 읽어 달력으로 표시
   사용: <div class="avail" data-src="URL" data-product="all|fun|course|free|team" data-tabs="1" data-months="1"></div> */
(function () {
  var KAKAO = 'https://page.line.me/203zwhso';
  var PRODUCTS = {
    fun:    { name: 'ファンダイビング', key: 'fun',
              text: { open: '予約可能（1日最大4名）', ask: '要問い合わせ · ボートの空きを確認してご案内します', closed: '満席' } },
    course: { name: 'PADIオープン・ウォーター', key: 'courseStart',
              text: { open: 'この日から開始可能（2日間コース、2名まで）', one: 'この日から開始可能（2日間コース、1名）', ask: '要問い合わせ', closed: '満席' } },
    free:   { name: 'フリーダイビング', key: 'free',
              text: { open: '予約可能（4名以上）', ask: '要問い合わせ', closed: '満席' } },
    team:   { name: 'チームツアー', key: 'team',
              text: { ask: '日程のご相談可', closed: '満席' } }
  };
  var SHORT = { open: '空き', one: '1名', ask: '要問合せ', closed: '満席' };
  // 펀·강습·프리를 하나로 합친 상태
  function merged(r) {
    if (r.fun === 'open') return 'open';
    if (r.fun === 'ask' || r.course === 'one' || r.course === 'ask' || r.free === 'ask') return 'ask';
    return 'closed';
  }
  function mergedText(r) {
    var m = merged(r);
    if (m === 'open') {
      return '<span class="s s-open">予約可能</span><br>ファンダイビング最大4名 · フリーダイビング4名以上<br>' +
        (r.courseStart === 'open' ? 'PADIオープン・ウォーター：この日から開始可能（2日間コース、2名まで）' :
         r.courseStart === 'one' ? 'PADIオープン・ウォーター：この日から開始可能（2日間コース、1名）' :
         'PADIオープン・ウォーター：続く日程に空きがないため、この日の開始はお問い合わせください');
    }
    if (m === 'ask') {
      if (r.fun === 'ask' && r.course === 'ask') return '<span class="s s-ask">要問い合わせ</span><br>日程を確認してご案内します。';
      if (r.fun === 'ask') return '<span class="s s-ask">ファンダイビング要問い合わせ</span><br>同じ日にファンダイビングのお客様がいるため、ボートの空きを確認してご案内します。他のプログラムは満席です。';
      if (r.course === 'one') return '<span class="s s-ask">PADI講習 1名合流可</span><br>同じ日程の講習にもう1名参加できます。他のプログラムは満席です。';
      return '<span class="s s-ask">要問い合わせ</span><br>日程を確認してご案内します。';
    }
    return '<span class="s s-closed">満席</span>';
  }
  var WD = ['日', '月', '火', '水', '木', '金', '土'];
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
    return '<a class="btn kakao ln" href="' + KAKAO + '"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 4 3.5 7.3 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5 1.1-.5 5.9-3.5 8-5.9C21.4 14.3 22 12.7 22 11c0-4.4-4.5-8-10-8z"/></svg>' + label + '</a>';
  }
  function fmtDate(s) {
    var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
    return (+p[1]) + '月' + (+p[2]) + '日（' + WD[d.getDay()] + '）';
  }
  function fmtUpdated(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    var t = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
    return '最終確認: ' + t + '（日本時間）';
  }

  function mount(root) {
    var src = root.getAttribute('data-src');
    var product = root.getAttribute('data-product') || 'fun';
    var tabs = root.getAttribute('data-tabs') === '1';
    var opt = { ym: root.getAttribute('data-ym') || '', sel: root.getAttribute('data-sel') || '', book: root.getAttribute('data-book') === '1' };
    root.innerHTML = '<p class="av-load">空き状況を読み込んでいます。</p>';
    load(src).then(function (data) { render(root, data, product, tabs, opt); })
      .catch(function () {
        root.innerHTML = '<div class="av-fail"><p>空き状況を読み込めませんでした。LINEで日程をお知らせいただければ、すぐに確認します。</p>' + kakao('LINEで問い合わせる') + '</div>';
      });
  }

  var BOOK = { fun: 'kerama', course: 'ow', free: 'free' };
  function render(root, data, product, tabs, opt) {
    opt = opt || {};
    var byDate = {};
    (data.days || []).forEach(function (d) { byDate[d.date] = d; });
    var first = data.days && data.days[0] ? data.days[0].date : null;
    var last = data.days && data.days.length ? data.days[data.days.length - 1].date : null;
    if (!first) { root.innerHTML = '<div class="av-fail"><p>空き状況は準備中です。</p>' + kakao('LINEで問い合わせる') + '</div>'; return; }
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
    var prev = el('button', 'av-arrow', '‹'); prev.type = 'button'; prev.setAttribute('aria-label', '前の月');
    var title = el('h3', 'av-month');
    var next = el('button', 'av-arrow', '›'); next.type = 'button'; next.setAttribute('aria-label', '次の月');
    nav.appendChild(prev); nav.appendChild(title); nav.appendChild(next);
    top.appendChild(nav);
    root.appendChild(top);
    var body = el('div', 'av-body'); root.appendChild(body);
    var detail = el('div', 'av-detail'); detail.setAttribute('aria-live', 'polite'); root.appendChild(detail);
    var foot = opt.book ? el('div', 'av-foot', '<ul class="av-legend"><li><i class="s-open"></i>予約可能</li><li><i class="s-ask"></i>要問い合わせ</li><li><i class="s-closed"></i>満席</li></ul>') : el('div', 'av-foot',
      '<ul class="av-legend"><li><i class="s-open"></i>予約可能</li><li><i class="s-ask"></i>要問い合わせ</li><li><i class="s-closed"></i>満席</li></ul>' +
      '<p class="av-warn">実際の空き状況はカレンダーと異なる場合があります。</p>' +
      '<p>4名以上のチームツアーは、日付に関係なくLINEで日程のご相談を承ります（定休日を除く）。<br>ご予約は予約金のお支払い確認後に確定します。<br>' + fmtUpdated(data.updated) + '</p>');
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
      title.textContent = (+p[0]) + '年' + (+p[1]) + '月';
      prev.disabled = ym <= first.slice(0, 7);
      next.disabled = ym >= last.slice(0, 7);
      if (product === 'team') {
        body.innerHTML = '<div class="av-team"><p><b>4名以上のチームツアーは、日付に関係なく日程のご相談を承ります。</b><br>ご希望の日程・人数・レベルをお知らせいただければ、ボートと日程を調整してご案内します。定休日は催行しません。</p>' + kakao('LINEでチームの日程を相談') + '</div>';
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
        if (!st) { b.disabled = true; b.setAttribute('aria-label', fmtDate(ds) + ' は受付期間外です'); }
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
        if (s !== 'closed' && opt.book && BOOK[product]) msg += '<a class="btn av-book" href="booking-form.html?course=' + BOOK[product] + '&date=' + sel + '">' + (+sel.slice(5, 7)) + '月' + (+sel.slice(8)) + '日で予約フォームを開く</a>' + (s === 'ask' ? kakao('LINEで先に問い合わせる') : '');
        else if (s !== 'closed') msg += kakao(s === 'ask' ? 'LINEで問い合わせる' : 'LINEで予約を相談');
        else msg += '<p class="av-alt">別の日を選ぶか、LINEでご相談ください。</p>';
        detail.innerHTML = msg;
      } else {
        detail.innerHTML = '<p class="av-hint">' + (opt.book ? '日付を押すと、その日で予約フォームを入力できます。' : '日付を押すと詳しいご案内が出ます。') + '</p>';
      }
    }
    draw();
  }

  window.FDAvail = { mount: mount };
  function init() { [].forEach.call(document.querySelectorAll('.avail[data-src]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
