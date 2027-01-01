/* AI 상담 창: 오른쪽 아래 버튼을 누르면 열립니다. 답변은 /api/chat (worker/index.js)에서 받습니다. */
// 예약 양식·AI 상담 요청에 붙이는 확인표: 서버가 준 문제를 브라우저가 잠깐 풀어 보냅니다(1초 안팎). 사람에게는 보이지 않고, 대량으로 보내는 자동 프로그램만 느려집니다.
(function () {
  var cur = null, at = 0;
  function solve(j) {
    var e = new TextEncoder(), n = 0;
    function step() {
      var a = [];
      for (var i = 0; i < 128; i++) a.push(crypto.subtle.digest('SHA-256', e.encode(j.t + '.' + (n + i))));
      return Promise.all(a).then(function (h) {
        for (var i = 0; i < h.length; i++) if (new DataView(h[i]).getUint32(0) >>> (32 - j.bits) === 0) return j.t + '.' + (n + i);
        n += h.length;
        return step();
      });
    }
    return step();
  }
  function ticket() {
    if (!cur || Date.now() - at > 240000) {
      at = Date.now();
      cur = fetch('/api/ticket', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(solve).catch(function () { cur = null; return ''; });
    }
    return cur;
  }
  window.fdPost = function (url, body, again) {
    return ticket().then(function (k) {
      return fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-fd-ticket': k }, body: JSON.stringify(body) });
    }).then(function (r) {
      if (r.status !== 403 || again) return r;
      cur = null;
      return window.fdPost(url, body, true);
    });
  };
})();
(function () {
  if (window.__flareChat) return;
  window.__flareChat = true;

  var API = '/api/chat';
  var KAKAO = 'https://wa.me/818022206583';
  var STORE = 'flare-chat-en-v1';
  var MAX_KEEP = 30;
  var HELLO = 'This is the FLARE DIVE AI assistant. 24 hours a day, it answers questions about availability, prices and what to bring, and can take your booking in chat. To talk with the instructor directly, press the WhatsApp button below; a summary of this chat is passed on to him.';
  var CHIPS = ['Kerama tour price', 'Can beginners join?', 'Where is pick-up?', 'Availability this month'];
  var ERR = {
    not_configured: 'The AI assistant is being prepared. Please contact the instructor on WhatsApp.',
    busy: 'We are receiving many questions. Please try again in a moment.',
    other: 'We could not get an answer. Please try again in a moment or contact us on WhatsApp.'
  };

  var css = [
    '.fc-launch{position:fixed;right:24px;bottom:24px;z-index:60;display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 20px 0 16px;border:0;border-radius:26px;background:var(--navy,#1c244b);color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer;box-shadow:0 6px 20px rgba(10,17,45,.25)}',
    '.fc-launch:hover{background:#2a3565}.fc-launch svg{width:22px;height:22px;flex:none}',
    '.fc-launch .dot{width:8px;height:8px;border-radius:50%;background:var(--teal,#54c4d0)}',
    '.fc-panel{position:fixed;right:24px;bottom:24px;z-index:61;width:384px;height:min(620px,calc(100vh - 48px));display:none;flex-direction:column;background:#fff;border:1px solid var(--line,#e3ecee);border-radius:12px;box-shadow:0 12px 40px rgba(10,17,45,.22);overflow:hidden;font-size:15px;color:var(--ink,#333)}',
    '.fc-open .fc-panel{display:flex}.fc-open .fc-launch{display:none}',
    '.fc-hd{display:flex;align-items:flex-start;gap:12px;padding:14px 16px;background:var(--navy,#1c244b);color:#fff}',
    '.fc-hd b{display:block;font-size:16px}.fc-hd small{display:block;font-size:12.5px;opacity:.8;margin-top:2px;line-height:1.5}',
    '.fc-x{margin-left:auto;flex:none;width:36px;height:36px;border:0;border-radius:6px;background:transparent;color:#fff;font-size:24px;line-height:1;cursor:pointer}.fc-x:hover{background:rgba(255,255,255,.12)}',
    '.fc-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px;background:var(--pane,#f2f9fa)}',
    '.fc-m{max-width:88%;padding:10px 13px;border-radius:12px;line-height:1.65;word-break:keep-all;overflow-wrap:anywhere;white-space:pre-wrap}',
    '.fc-a{align-self:flex-start;background:#fff;border:1px solid var(--line,#e3ecee);border-top-left-radius:4px}',
    '.fc-u{align-self:flex-end;background:var(--teal-d,#17808c);color:#fff;border-top-right-radius:4px}',
    '.fc-e{align-self:flex-start;background:#fff7e6;border:1px solid #f0d9a8;color:#6b4e16}',
    '.fc-a a{color:var(--teal-d,#17808c);font-weight:500}',
    '.fc-chips{display:flex;flex-wrap:wrap;gap:6px}',
    '.fc-chip{border:1px solid var(--teal,#54c4d0);background:#fff;color:var(--teal-d,#17808c);border-radius:16px;padding:6px 12px;font:inherit;font-size:13.5px;cursor:pointer}.fc-chip:hover{background:#e8f6f8}',
    '.fc-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid var(--line,#e3ecee);border-radius:12px}',
    '.fc-typing i{width:6px;height:6px;border-radius:50%;background:#9aa5ad;animation:fcb 1s infinite}.fc-typing i:nth-child(2){animation-delay:.15s}.fc-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes fcb{0%,80%,100%{opacity:.3}40%{opacity:1}}',
    '.fc-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line,#e3ecee);background:#fff}',
    '.fc-in{flex:1;resize:none;min-height:44px;max-height:120px;padding:10px 12px;border:1px solid #cfd8dc;border-radius:8px;font:inherit;font-size:16px;line-height:1.5}',
    '.fc-in:focus{outline:2px solid var(--teal,#54c4d0);outline-offset:-1px;border-color:transparent}',
    '.fc-send{flex:none;min-width:60px;border:0;border-radius:8px;background:var(--teal-d,#17808c);color:#fff;font:inherit;font-weight:700;cursor:pointer}.fc-send:disabled{opacity:.5;cursor:default}',
    '.fc-ft{padding:8px 12px 12px;background:#fff}',
    '.fc-kakao{display:flex;width:100%;align-items:center;justify-content:center;gap:6px;min-height:42px;border:0;border-radius:6px;background:#25D366;color:#fff;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer}.fc-kakao:hover{background:#1ebe5a}',
    '.fc-note{margin:6px 0 0;font-size:12px;color:var(--mute,#69727d);line-height:1.5}',
    '.fc-ho{align-self:stretch;background:#fff;border:1px solid var(--teal,#54c4d0);border-radius:12px;padding:12px 13px;display:flex;flex-direction:column;gap:8px;font-size:14px}',
    '.fc-ho b{font-size:15px;color:var(--navy,#1c244b)}.fc-ho label{font-size:13px;color:#555}.fc-ho input{font:inherit;font-size:16px;padding:8px 10px;border:1px solid #cfd8dc;border-radius:8px}',
    '.fc-ho pre{margin:0;white-space:pre-wrap;font:inherit;font-size:13.5px;background:#f6f8f9;border-radius:8px;padding:8px 10px;max-height:160px;overflow:auto}',
    '.fc-ho .row{display:flex;gap:8px}.fc-ho .row button{flex:1}.fc-ho .cx{background:#fff;border:1px solid #cfd8dc;border-radius:6px;font:inherit;cursor:pointer;min-height:40px}',
    '.fc-cal{align-self:stretch;background:#fff;border:1px solid var(--line,#e3ecee);border-radius:12px;padding:12px;font-size:14px}',
    '.fc-cal .av-tabs{gap:4px;margin-bottom:8px}.fc-cal .av-tab{padding:5px 10px;font-size:12.5px}.fc-cal .av-month{font-size:16px}.fc-cal .av-arrow{width:34px;height:34px;font-size:19px}',
    '.fc-cal .av-day{min-height:40px;border-radius:6px}.fc-cal .av-day .d{font-size:13.5px}.fc-cal .av-day .t{font-size:10px}.fc-cal .av-grid{gap:3px}',
    '.fc-cal .av-detail{margin-top:8px;font-size:13.5px;line-height:1.6}.fc-cal .av-detail .btn{display:flex;width:100%;justify-content:center;margin-top:8px;min-height:42px;font-size:14px}',
    '.fc-cal .av-book{background:var(--teal-d,#17808c);color:#fff;border-radius:8px;font-weight:700;text-decoration:none;align-items:center}',
    '.fc-cal .av-foot{margin-top:6px}.fc-cal .av-legend{font-size:12px}.fc-cal .av-team .btn{display:flex;justify-content:center;margin-top:8px}',
    '.fc-toast{position:absolute;left:12px;right:12px;bottom:118px;padding:10px 12px;border-radius:8px;background:rgba(28,36,75,.94);color:#fff;font-size:13.5px;text-align:center}',
    '@media(max-width:760px){.fc-launch{right:12px;bottom:calc(78px + env(safe-area-inset-bottom));height:44px;padding:0 14px 0 10px;font-size:13.5px;gap:6px}.fc-launch svg{width:20px;height:20px}',
    '.fc-panel{inset:0;width:auto;height:auto;border:0;border-radius:0;padding-bottom:env(safe-area-inset-bottom)}.fc-open{overflow:hidden}}',
    '@media print{.fc-launch,.fc-panel{display:none!important}}'
  ].join('\n');

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>';
  var KICO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';

  var history = load();
  var busy = false;
  var root, log, input, send, panel, launch;

  function load() {
    try { var h = JSON.parse(sessionStorage.getItem(STORE) || '[]'); return Array.isArray(h) ? h : []; } catch (e) { return []; }
  }
  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-MAX_KEEP))); } catch (e) {}
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  // 답변 속 [이름](페이지.html) 링크만 살리고 나머지는 글자 그대로 보여 줍니다.
  function render(text) {
    var t = esc(text).replace(/\*\*(.+?)\*\*/g, '$1');
    return t.replace(/\[([^\]\n]{1,60})\]\(((?:[a-z0-9-]+\.html)(?:#[\w-]+)?|#[\w-]+|https?:\/\/pf\.kakao\.com\/[\w/]+)\)/gi, function (m, label, href) {
      var ext = /^https?:/.test(href);
      return '<a href="' + href + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + label + '</a>';
    });
  }
  function bubble(cls, html) {
    var d = document.createElement('div');
    d.className = 'fc-m ' + cls;
    d.innerHTML = html;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
    return d;
  }
  // 공석 질문 답변 아래에 예약하기 페이지와 같은 달력을 붙입니다(날짜를 누르면 예약 양식).
  var availReady = null;
  function needAvail() {
    if (window.FDAvail) return Promise.resolve();
    if (!availReady) availReady = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = '/avail.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return availReady;
  }
  function cal(av) {
    var d = document.createElement('div');
    d.className = 'fc-cal avail';
    d.setAttribute('data-product', av.product); d.setAttribute('data-tabs', '1'); d.setAttribute('data-book', '1');
    d.setAttribute('data-ym', av.ym); if (av.date) d.setAttribute('data-sel', av.date);
    log.appendChild(d);
    needAvail().then(function () { d.setAttribute('data-src', '/api/avail'); window.FDAvail.mount(d); })
      .catch(function () { d.innerHTML = '<a href="/en/booking#avail">See the availability calendar</a>'; });
  }
  function chips() {
    var wrap = document.createElement('div');
    wrap.className = 'fc-chips';
    CHIPS.forEach(function (q) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'fc-chip'; b.textContent = q;
      b.onclick = function () { ask(q); };
      wrap.appendChild(b);
    });
    log.appendChild(wrap);
  }
  function paint() {
    log.innerHTML = '';
    bubble('fc-a', esc(HELLO));
    if (!history.length) chips();
    history.forEach(function (m) { bubble(m.role === 'user' ? 'fc-u' : 'fc-a', m.role === 'user' ? esc(m.content) : render(m.content)); if (m.avail) cal(m.avail); });
  }

  function ask(q) {
    q = (q || '').trim();
    if (!q || busy) return;
    if (q.length > 800) q = q.slice(0, 800);
    var c = log.querySelector('.fc-chips');
    if (c) c.remove();
    history.push({ role: 'user', content: q });
    save();
    bubble('fc-u', esc(q));
    input.value = '';
    grow();
    setBusy(true);
    var typing = document.createElement('div');
    typing.className = 'fc-typing'; typing.setAttribute('aria-label', 'Writing a reply');
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;

    window.fdPost(API, { messages: history.slice(-16), lang: 'en' }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; });
    }).then(function (res) {
      typing.remove();
      if (res.status === 200 && res.body.reply) {
        var av = res.body.avail && /^(fun|course|free|team)$/.test(res.body.avail.product) && /^\d{4}-\d{2}$/.test(res.body.avail.ym) ? res.body.avail : null;
        history.push(av ? { role: 'assistant', content: res.body.reply, avail: av } : { role: 'assistant', content: res.body.reply });
        save();
        var bb = bubble('fc-a', render(res.body.reply));
        if (av) { cal(av); log.scrollTop = bb.offsetTop - 12; }
        if (window.fdTrack) {
          if (history.filter(function (m) { return m.role === 'user'; }).length === 1) window.fdTrack('chat_question');
          if (av) window.fdTrack('chat_availability', { product: av.product });
          if (res.body.booked) window.fdTrack('chat_booking_submit');
        }
      } else {
        var key = res.body && res.body.error;
        var msg = key === 'busy' ? ERR.busy : (key === 'not_configured' || res.status === 404 || res.status === 405) ? ERR.not_configured : ERR.other;
        history.pop();
        save();
        bubble('fc-e', esc(msg));
      }
    }).catch(function () {
      typing.remove();
      history.pop();
      save();
      bubble('fc-e', esc(ERR.other));
    }).then(function () {
      setBusy(false);
      input.focus();
    });
  }
  function setBusy(b) { busy = b; send.disabled = b; }
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; }

  function toast(text) {
    var t = document.createElement('div');
    t.className = 'fc-toast'; t.setAttribute('role', 'status'); t.textContent = text;
    panel.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }
  // 카카오톡 문의: 이름(필수)과 예약번호를 받아 상담번호를 만들고, 상담 요약을 강사에게 먼저 보낸 뒤
  // 손님이 카카오톡 첫 메시지에 붙여 넣을 문구(상담번호·이름·예약번호·요약)를 복사해 카카오톡을 엽니다.
  var INFO = 'flare-chat-who';
  function who() { try { return JSON.parse(localStorage.getItem(INFO) || '{}'); } catch (e) { return {}; } }
  function openKakao(text) {
    var u = 'https://wa.me/818022206583' + (text ? '?text=' + encodeURIComponent(text) : ''); var w = window.open(u, '_blank'); if (w) w.opener = null; else location.href = u;
  }
  function toKakao() {
    var old = log.querySelector('.fc-ho'); if (old) old.remove();
    var w = who(), found = '';
    history.forEach(function (m) { var x = m.content.match(/FD-\d{6}-[A-Z0-9]{4}/i); if (x) found = x[0].toUpperCase(); });
    var card = document.createElement('div');
    card.className = 'fc-ho';
    card.innerHTML = '<b>Connect with the instructor on WhatsApp</b><span>We send your name and booking number so he knows who you are right away.</span>' +
      '<label>Name (required)<input class="ho-n" maxlength="40" autocomplete="name"></label>' +
      '<label>Booking number (if you have booked)<input class="ho-b" maxlength="20" placeholder="FD-000000-XXXX"></label>' +
      '<div class="row"><button type="button" class="fc-kakao ho-go">' + KICO + 'Connect</button><button type="button" class="cx ho-x">Close</button></div>';
    log.appendChild(card);
    log.scrollTop = log.scrollHeight;
    var n = card.querySelector('.ho-n'), b = card.querySelector('.ho-b');
    n.value = w.name || ''; b.value = found || w.bid || '';
    n.focus();
    card.querySelector('.ho-x').onclick = function () { card.remove(); };
    card.querySelector('.ho-go').onclick = function () {
      var name = n.value.trim(), bid = b.value.trim().toUpperCase();
      if (!name) { n.focus(); toast('Please enter your name.'); return; }
      try { localStorage.setItem(INFO, JSON.stringify({ name: name, bid: bid })); } catch (e) {}
      var btn = this; btn.disabled = true; btn.textContent = 'Summarizing the chat…';
      var local = history.filter(function (m) { return m.role === 'user'; }).slice(-4).map(function (m) { return '- ' + m.content; }).join('\n');
      window.fdPost('/api/handoff', { name: name, bookingId: bid, messages: history.slice(-16), lang: 'en' })
        .then(function (r) { return r.json(); }).catch(function () { return {}; })
        .then(function (j) {
          var text = '[Website AI chat' + (j && j.code ? ' ' + j.code : '') + ']\nName: ' + name + (bid ? '\nBooking number: ' + bid : '') +
            (local ? '\nQuestions:\n' + local : '') + '\n\n';
          card.innerHTML = '<b>Message for WhatsApp</b><span>Press the button below to open WhatsApp with this message filled in. Add any further questions and send it.</span>' +
            '<pre></pre><div class="row"><button type="button" class="fc-kakao ho-k">' + KICO + 'Open WhatsApp</button><button type="button" class="cx ho-x">Close</button></div>';
          card.querySelector('pre').textContent = text;
          card.querySelector('.ho-x').onclick = function () { card.remove(); };
          card.querySelector('.ho-k').onclick = function () { if (window.fdTrack) window.fdTrack('chat_handoff'); openKakao(text); };
          log.scrollTop = log.scrollHeight;
        });
    };
  }

  var opened = false;
  function open() {
    if (!opened && window.fdTrack) { opened = true; window.fdTrack('chat_open'); }
    root.classList.add('fc-open');
    document.documentElement.classList.add('fc-open');
    if (!log.childNodes.length) paint();
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() {
    root.classList.remove('fc-open');
    document.documentElement.classList.remove('fc-open');
    launch.focus();
  }

  function build() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    root = document.createElement('div');
    root.className = 'fc';
    root.innerHTML =
      '<button type="button" class="fc-launch" aria-haspopup="dialog">' + ICON + 'AI chat · Availability<span class="dot" aria-hidden="true"></span></button>' +
      '<section class="fc-panel" role="dialog" aria-modal="false" aria-label="AI chat">' +
        '<div class="fc-hd"><div><b>AI chat</b><small>Prices, availability, what to bring, and booking in chat.</small></div><button type="button" class="fc-x" aria-label="Close">×</button></div>' +
        '<div class="fc-log" aria-live="polite"></div>' +
        '<form class="fc-form"><textarea class="fc-in" rows="1" maxlength="800" placeholder="Type your question" aria-label="Your question"></textarea><button type="submit" class="fc-send">Send</button></form>' +
        '<div class="fc-ft"><button type="button" class="fc-kakao">' + KICO + 'Ask the instructor on WhatsApp</button>' +
        '<p class="fc-note">Answers are written by AI and may contain mistakes. Your chat is sent to an AI service (Anthropic) to generate replies. Please share personal details only when booking in chat or connecting with the instructor.</p></div>' +
      '</section>';
    document.body.appendChild(root);
    launch = root.querySelector('.fc-launch');
    panel = root.querySelector('.fc-panel');
    panel.setAttribute('data-clarity-mask', 'true');  // 화면 분석(Clarity)에 대화 내용이 남지 않게 가림
    log = root.querySelector('.fc-log');
    input = root.querySelector('.fc-in');
    send = root.querySelector('.fc-send');
    launch.onclick = open;
    root.querySelector('.fc-x').onclick = close;
    root.querySelector('.fc-kakao').onclick = toKakao;
    root.querySelector('.fc-form').onsubmit = function (e) { e.preventDefault(); ask(input.value); };
    input.addEventListener('input', grow);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); ask(input.value); }
    });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    if (/[?&]chat=1\b/.test(location.search)) open();
    // 페이지 안의 'AI 상담' 버튼(data-chat): 창을 열고, 질문이 적혀 있으면 바로 물어봅니다.
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-chat]');
      if (!b) return;
      e.preventDefault();
      open();
      var q = b.getAttribute('data-chat');
      if (q) ask(q);
    });
    // /ai-booking 으로 들어오면(/booking?chat=book) 예약 버튼을 누른 것처럼 예약 대화를 바로 시작합니다.
    // 새로고침할 때 다시 묻지 않도록 주소에서 chat=book 을 지웁니다.
    var ab = document.getElementById('ai-book'), u = new URL(location.href);
    if (ab && u.searchParams.get('chat') === 'book') {
      u.searchParams.delete('chat');
      window.history.replaceState(null, '', u);
      open();
      ask(ab.getAttribute('data-chat'));
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
