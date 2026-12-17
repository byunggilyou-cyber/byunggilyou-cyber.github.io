/* AI 상담 창: 오른쪽 아래 버튼을 누르면 열립니다. 답변은 /api/chat (worker/index.js)에서 받습니다. */
(function () {
  if (window.__flareChat) return;
  window.__flareChat = true;

  var API = '/api/chat';
  var KAKAO = 'https://pf.kakao.com/_zFlZd/chat';
  var STORE = 'flare-chat-v1';
  var MAX_KEEP = 30;
  var HELLO = '플레어다이브 AI 상담입니다. 24시간 공석 확인, 요금 계산, 예약 방법, 픽업과 준비물을 안내합니다. 예약 확정은 강사가 카카오톡으로 직접 안내합니다.';
  var CHIPS = ['케라마 투어 요금', '초보도 참가할 수 있나요?', '픽업은 어디서 하나요?', '이번 달 공석'];
  var ERR = {
    not_configured: 'AI 상담을 준비하고 있습니다. 카카오톡으로 강사에게 문의해 주십시오.',
    busy: '문의가 많아 답변이 늦어지고 있습니다. 잠시 후 다시 시도해 주십시오.',
    other: '답변을 가져오지 못했습니다. 잠시 후 다시 시도하시거나 카카오톡으로 문의해 주십시오.'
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
    '.fc-u{align-self:flex-end;background:var(--teal-d,#1f8f9c);color:#fff;border-top-right-radius:4px}',
    '.fc-e{align-self:flex-start;background:#fff7e6;border:1px solid #f0d9a8;color:#6b4e16}',
    '.fc-a a{color:var(--teal-d,#1f8f9c);font-weight:500}',
    '.fc-chips{display:flex;flex-wrap:wrap;gap:6px}',
    '.fc-chip{border:1px solid var(--teal,#54c4d0);background:#fff;color:var(--teal-d,#1f8f9c);border-radius:16px;padding:6px 12px;font:inherit;font-size:13.5px;cursor:pointer}.fc-chip:hover{background:#e8f6f8}',
    '.fc-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#fff;border:1px solid var(--line,#e3ecee);border-radius:12px}',
    '.fc-typing i{width:6px;height:6px;border-radius:50%;background:#9aa5ad;animation:fcb 1s infinite}.fc-typing i:nth-child(2){animation-delay:.15s}.fc-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes fcb{0%,80%,100%{opacity:.3}40%{opacity:1}}',
    '.fc-form{display:flex;gap:8px;padding:10px 12px;border-top:1px solid var(--line,#e3ecee);background:#fff}',
    '.fc-in{flex:1;resize:none;min-height:44px;max-height:120px;padding:10px 12px;border:1px solid #cfd8dc;border-radius:8px;font:inherit;font-size:16px;line-height:1.5}',
    '.fc-in:focus{outline:2px solid var(--teal,#54c4d0);outline-offset:-1px;border-color:transparent}',
    '.fc-send{flex:none;min-width:60px;border:0;border-radius:8px;background:var(--teal-d,#1f8f9c);color:#fff;font:inherit;font-weight:700;cursor:pointer}.fc-send:disabled{opacity:.5;cursor:default}',
    '.fc-ft{padding:8px 12px 12px;background:#fff}',
    '.fc-kakao{display:flex;width:100%;align-items:center;justify-content:center;gap:6px;min-height:42px;border:0;border-radius:6px;background:#FEE500;color:#191919;font:inherit;font-weight:700;font-size:14.5px;cursor:pointer}.fc-kakao:hover{background:#f2da00}',
    '.fc-note{margin:6px 0 0;font-size:12px;color:var(--mute,#69727d);line-height:1.5}',
    '.fc-toast{position:absolute;left:12px;right:12px;bottom:118px;padding:10px 12px;border-radius:8px;background:rgba(28,36,75,.94);color:#fff;font-size:13.5px;text-align:center}',
    '@media(max-width:760px){.fc-launch{right:12px;bottom:calc(78px + env(safe-area-inset-bottom));height:44px;padding:0 14px 0 10px;font-size:13.5px;gap:6px}.fc-launch svg{width:20px;height:20px}',
    '.fc-panel{inset:0;width:auto;height:auto;border:0;border-radius:0;padding-bottom:env(safe-area-inset-bottom)}.fc-open{overflow:hidden}}',
    '@media print{.fc-launch,.fc-panel{display:none!important}}'
  ].join('\n');

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>';
  var KICO = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>';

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
    history.forEach(function (m) { bubble(m.role === 'user' ? 'fc-u' : 'fc-a', m.role === 'user' ? esc(m.content) : render(m.content)); });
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
    typing.className = 'fc-typing'; typing.setAttribute('aria-label', '답변 작성 중');
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;

    fetch(API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: history.slice(-16) })
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { status: r.status, body: j }; });
    }).then(function (res) {
      typing.remove();
      if (res.status === 200 && res.body.reply) {
        history.push({ role: 'assistant', content: res.body.reply });
        save();
        bubble('fc-a', render(res.body.reply));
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
  // 카카오톡 문의: 지금까지 물어본 내용을 복사해 두고 카카오톡 채팅을 엽니다.
  function toKakao() {
    var qs = history.filter(function (m) { return m.role === 'user'; }).slice(-6).map(function (m) { return '- ' + m.content; });
    var win = window.open(KAKAO, '_blank');
    if (win) win.opener = null;
    if (!qs.length) { if (!win) location.href = KAKAO; return; }
    var text = '[홈페이지 AI 상담에서 물어본 내용]\n' + qs.join('\n');
    var done = function () { toast('물어본 내용을 복사했습니다. 카카오톡 채팅에 붙여 넣어 주십시오.'); if (!win) setTimeout(function () { location.href = KAKAO; }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { if (!win) location.href = KAKAO; });
    else if (!win) location.href = KAKAO;
  }

  function open() {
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
      '<button type="button" class="fc-launch" aria-haspopup="dialog">' + ICON + 'AI 상담 · 공석 확인<span class="dot" aria-hidden="true"></span></button>' +
      '<section class="fc-panel" role="dialog" aria-modal="false" aria-label="AI 상담">' +
        '<div class="fc-hd"><div><b>AI 상담</b><small>가격·공석·준비물을 안내합니다. 예약 확정은 강사가 직접 합니다.</small></div><button type="button" class="fc-x" aria-label="닫기">×</button></div>' +
        '<div class="fc-log" aria-live="polite"></div>' +
        '<form class="fc-form"><textarea class="fc-in" rows="1" maxlength="800" placeholder="질문을 입력해 주십시오" aria-label="질문 입력"></textarea><button type="submit" class="fc-send">보내기</button></form>' +
        '<div class="fc-ft"><button type="button" class="fc-kakao">' + KICO + '카카오톡으로 강사에게 문의</button>' +
        '<p class="fc-note">AI가 작성한 답변이라 틀릴 수 있습니다. 대화 내용은 답변을 위해 AI 서비스(Anthropic)로 전송되니 이름·연락처 등 개인정보는 입력하지 마십시오.</p></div>' +
      '</section>';
    document.body.appendChild(root);
    launch = root.querySelector('.fc-launch');
    panel = root.querySelector('.fc-panel');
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
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
