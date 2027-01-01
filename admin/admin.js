// FLARE 예약 관리 앱 (유님 전용)
// 자료는 샵 구글 계정의 캘린더·예약 시트에서 홈페이지 서버(/api/admin/...)를 거쳐 읽습니다.
// '우리 기록'(예약금·결제 링크·연락 메신저·메모)은 예약 시트의 '관리 기록' 탭에, 예약 내용을 고치면 예약 시트와 캘린더 일정에 함께 저장합니다.
'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('fa.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('fa.' + k, JSON.stringify(v)); } catch { /* 저장 공간 없음 */ } },
  };
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const BOOK_RE = /FD-\d{6}-[A-Z0-9]{4}/;
  const URL_RE = /(https?:\/\/[^\s<>"']+)/g;
  const FRESH_MS = 5 * 60e3;
  // 캘린더 묶음: 이름으로 나눕니다. 처음에는 기타만 꺼 둡니다.
  const GROUPS = [['book', '예약'], ['avail', '마감·공석'], ['boat', '배 예약'], ['etc', '기타']];
  const groupOf = (c) => /공석|마감/.test(c.name) ? 'avail' : /보트|탱크/.test(c.name) ? 'boat' : /예약/.test(c.name) ? 'book' : 'etc';
  // 구글 캘린더의 일정 색 (번호 → 색). 일정 색이 없으면 캘린더 색을 씁니다.
  const EVENT_COLORS = { 1: '#7986CB', 2: '#33B679', 3: '#8E24AA', 4: '#E67C73', 5: '#F6BF26', 6: '#F4511E', 7: '#039BE5', 8: '#616161', 9: '#3F51B5', 10: '#0B8043', 11: '#D50000' };
  const BANANA = '5';
  const STATS = [['all', '전체'], ['ok', '확정만'], ['tent', '가예약만'], ['off', '캔슬만']];
  const PAY_WAYS = ['Square', '현금', '계좌 이체(엔)', '한국 계좌(원)', '기타', '없음'];
  const BAL_WAYS = ['현금', '카드(Square)', '계좌 이체', 'PayPay', '기타'];
  const LICENSE_WAYS = ['미확인', '메일로 받음', '카카오톡으로 받음', '현장에서 확인 예정', '현장에서 확인함', '해당 없음(오픈워터)'];
  const MESSENGERS = ['공식 카톡', '개인 카톡', '이메일', '왓츠앱', '인스타그램 DM', '라인', '전화', '기타'];

  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = (s) => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const today = () => ymd(new Date());
  const md = (s) => { const d = parse(s); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${DOW[d.getDay()]})`; };

  let cals = LS.get('cals', []);
  let on = new Set(LS.get('on', []));
  let chosen = LS.get('on', null) !== null;
  let view = LS.get('view', 'month');
  let stat = LS.get('stat', 'all');
  let sel = today();
  let cur = { y: parse(sel).getFullYear(), m: parse(sel).getMonth() };
  const cache = new Map(); // 'YYYY-MM' → { at, events }
  const pending = new Map(); // 받는 중인 달
  // 휴대폰에 저장해 둔 달력 자료 (앱을 열자마자 먼저 보여 주고, 그다음 새로 받습니다)
  const stored = (key) => { if (!cache.has(key)) { const v = LS.get('ev.' + key, null); if (v && Array.isArray(v.events)) cache.set(key, { at: 0, events: v.events }); } return cache.get(key); };
  const store = (key, events) => {
    LS.set('ev.' + key, { events });
    const keys = LS.get('evkeys', []).filter((k) => k !== key); keys.unshift(key);
    for (const k of keys.slice(4)) { try { localStorage.removeItem('fa.ev.' + k); } catch { /* 없음 */ } }
    LS.set('evkeys', keys.slice(0, 4));
  };
  let loadingCount = 0;

  // ---------- 서버 ----------
  async function api(path, opt) {
    const r = await fetch('/api/admin/' + path, { credentials: 'same-origin', headers: { accept: 'application/json', 'content-type': 'application/json' }, ...opt });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401 && j.error === 'login') { showLogin(); const e = new Error('login'); e.code = 'login'; throw e; }
    if (!r.ok || j.ok === false) { const e = new Error(j.error || 'http ' + r.status); e.code = j.error || 'http'; e.status = r.status; throw e; }
    return j;
  }
  function busy(d) {
    loadingCount = Math.max(0, loadingCount + d);
    $('loading').hidden = loadingCount === 0;
  }
  let toastTimer;
  function toast(t) {
    const el = $('toast');
    el.textContent = t; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3500);
  }

  // ---------- 로그인 ----------
  function showLogin(msg) {
    $('app').hidden = true; $('login').hidden = false;
    $('loginMsg').textContent = msg || '';
    setTimeout(() => $('pw').focus(), 50);
  }
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.submitter || $('loginForm').querySelector('button');
    btn.disabled = true; $('loginMsg').textContent = '';
    try {
      await api('login', { method: 'POST', body: JSON.stringify({ password: $('pw').value }) });
      $('pw').value = '';
      start();
    } catch (err) {
      $('loginMsg').textContent = err.code === 'wrong_password' ? '비밀번호가 맞지 않습니다.'
        : err.code === 'rate_limited' ? '잠시 후 다시 시도해 주십시오.'
        : err.code === 'not_configured' ? '비밀번호가 아직 설정되지 않았습니다.' : '연결하지 못했습니다. 잠시 후 다시 시도해 주십시오.';
    } finally { btn.disabled = false; }
  });
  $('logoutBtn').addEventListener('click', async () => {
    try { await api('logout', { method: 'POST', body: '{}' }); } catch { /* 이미 로그아웃 */ }
    closeOverlays(); showLogin();
  });

  async function start() {
    // 전에 본 적이 있으면 저장해 둔 달력을 바로 보여 주고, 로그인 확인·새 자료 받기는 그 뒤에 합니다.
    if (cals.length) { $('login').hidden = true; $('app').hidden = false; stored(monthKey(cur.y, cur.m)); render(); loadMonth(true); }
    try { await api('me'); } catch (err) {
      if (err.code === 'login') return;
      if (err.code === 'not_configured') return showLogin('비밀번호가 아직 설정되지 않았습니다. Cloudflare에 ADMIN_PASSWORD를 넣어 주십시오.');
      toast('서버에 연결하지 못했습니다.');
    }
    $('login').hidden = true; $('app').hidden = false;
    // 이 기기로 홈페이지를 볼 때 방문 통계에 세지 않도록 표시 (홈페이지 방문 분석 코드가 확인)
    try { localStorage.setItem('fd.me', '1'); } catch { /* 저장 공간 없음 */ }
    render();
    await loadCalendars();
    if (!cache.get(monthKey(cur.y, cur.m)) || !cache.get(monthKey(cur.y, cur.m)).at) loadMonth(true);
  }

  // ---------- 캘린더 목록 ----------
  async function loadCalendars() {
    busy(1);
    try {
      const before = cals.map((c) => c.id);
      const j = await api('calendars');
      cals = j.calendars || [];
      LS.set('cals', cals);
      if (!chosen) {
        on = new Set(cals.filter((c) => groupOf(c) !== 'etc').map((c) => c.id));
        LS.set('on', [...on]); chosen = true;
      }
      renderDrawer();
      const same = JSON.stringify(before) === JSON.stringify(cals.map((c) => c.id));
      if (!same) { cache.clear(); await loadMonth(true); }
    } catch (err) {
      if (err.code !== 'login') toast('캘린더 목록을 불러오지 못했습니다. ⟳ 버튼으로 다시 시도해 주십시오.');
    } finally { busy(-1); }
  }
  function calOf(id) { return cals.find((c) => c.id === id) || { id, name: '(알 수 없는 캘린더)', color: '#999' }; }
  const colorOf = (ev) => EVENT_COLORS[ev.color] || calOf(ev.cal).color || '#54C4D0';
  // 밝은 색(바나나 등) 위에는 검은 글씨
  const inkOn = (hex) => { const n = parseInt(String(hex).slice(1), 16); if (Number.isNaN(n)) return '#fff'; const r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? '#2b2b2b' : '#fff'; };
  // 가예약: 예약 캘린더에서 바나나 색이거나 제목이 (가)로 시작
  const isBooking = (ev) => groupOf(calOf(ev.cal)) === 'book';
  const isOff = (ev) => isBooking(ev) && /취소|캔슬|cancel|중단/i.test(ev.title);
  const statOf = (ev) => (isOff(ev) ? 'off' : isTent(ev) ? 'tent' : 'ok');
  const isTent = (ev) => isBooking(ev) && (ev.color === BANANA || /^\(가\)/.test(ev.title));

  function renderDrawer() {
    const box = $('calList');
    box.textContent = '';
    const st = document.createElement('div'); st.className = 'group';
    const sh = document.createElement('div'); sh.className = 'group-head'; sh.textContent = '예약 상태 (가예약 = 바나나 색 또는 (가))';
    const seg = document.createElement('div'); seg.className = 'seg';
    for (const [k, label] of STATS) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.className = stat === k ? 'on' : '';
      b.addEventListener('click', () => { stat = k; LS.set('stat', stat); renderDrawer(); render(); });
      seg.append(b);
    }
    st.append(sh, seg); box.append(st);
    for (const [g, label] of GROUPS) {
      const list = cals.filter((c) => groupOf(c) === g);
      if (!list.length) continue;
      const sec = document.createElement('div'); sec.className = 'group';
      const head = document.createElement('div'); head.className = 'group-head';
      const name = document.createElement('span'); name.textContent = label;
      const all = document.createElement('button');
      const allOn = list.every((c) => on.has(c.id));
      all.textContent = allOn ? '모두 끄기' : '모두 켜기';
      all.addEventListener('click', () => { list.forEach((c) => allOn ? on.delete(c.id) : on.add(c.id)); saveOn(); });
      head.append(name, all); sec.append(head);
      for (const c of list) {
        const row = document.createElement('label'); row.className = 'cal';
        const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = on.has(c.id);
        cb.style.setProperty('--c', c.color || '#54C4D0');
        cb.addEventListener('change', () => { cb.checked ? on.add(c.id) : on.delete(c.id); saveOn(); });
        const t = document.createElement('span'); t.textContent = c.name;
        row.append(cb, t); sec.append(row);
      }
      box.append(sec);
    }
    if (!cals.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = '캘린더 목록을 불러오는 중입니다.'; box.append(p); }
  }
  function saveOn() { LS.set('on', [...on]); chosen = true; renderDrawer(); render(); }

  // ---------- 일정 ----------
  const monthKey = (y, m) => y + '-' + pad(m + 1);
  function gridRange(y, m) {
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - first.getDay());
    const weeks = Math.ceil((first.getDay() + new Date(y, m + 1, 0).getDate()) / 7);
    return { from: ymd(start), to: addDays(ymd(start), weeks * 7), weeks };
  }
  async function loadMonth(force, ym, quiet) {
    const { y, m } = ym || cur, key = monthKey(y, m);
    const hit = stored(key);
    if (hit && !force && Date.now() - hit.at < FRESH_MS) return;
    if (!cals.length) return;
    if (pending.has(key)) return pending.get(key);
    const { from, to } = gridRange(y, m);
    if (!quiet) busy(1);
    const job = (async () => {
      try {
        const ids = cals.map((c) => c.id).join(',');
        const j = await api(`events?from=${from}&to=${to}&cals=${encodeURIComponent(ids)}`);
        const events = (j.events || []).map(norm);
        cache.set(key, { at: Date.now(), events });
        store(key, events);
        if (key === monthKey(cur.y, cur.m)) render();
      } catch (err) {
        if (err.code !== 'login' && !quiet) toast('일정을 불러오지 못했습니다. ⟳ 버튼으로 다시 시도해 주십시오.');
      } finally { if (!quiet) busy(-1); pending.delete(key); }
    })();
    pending.set(key, job);
    await job;
    // 지금 달을 받은 뒤, 앞뒤 달도 미리 받아 둡니다.
    if (!ym) for (const n of [1, -1]) { const d = new Date(y, m + n, 1); loadMonth(false, { y: d.getFullYear(), m: d.getMonth() }, true); }
  }
  // 일정 하나가 걸치는 날짜들을 계산합니다. 종일 일정의 끝 날짜는 '다음 날'로 오므로 하루 뺍니다.
  function norm(ev) {
    const s = ev.start.slice(0, 10);
    let last = ev.all ? addDays(ev.end.slice(0, 10), -1) : ev.end.slice(0, 10);
    if (!ev.all && last > s && ev.end.slice(11) === '00:00') last = addDays(last, -1);
    if (last < s) last = s;
    const days = [];
    for (let d = s; d <= last && days.length < 62; d = addDays(d, 1)) days.push(d);
    return { ...ev, days, time: ev.all ? '종일' : ev.start.slice(11, 16) + '–' + ev.end.slice(11, 16) };
  }
  function byDay() {
    const hit = stored(monthKey(cur.y, cur.m));
    const map = new Map();
    if (!hit) return map;
    for (const ev of hit.events) {
      if (!on.has(ev.cal)) continue;
      if (stat !== 'all' && isBooking(ev) && stat !== statOf(ev)) continue;
      for (const d of ev.days) { if (!map.has(d)) map.set(d, []); map.get(d).push(ev); }
    }
    // 같은 날 안에서는 예약 → 배 예약 → 마감·공석 → 기타 순, 그다음 종일 일정, 시작 시각 순
    const rank = { book: 0, boat: 1, avail: 2, etc: 3 }, gr = (ev) => rank[groupOf(calOf(ev.cal))];
    for (const list of map.values()) list.sort((a, b) => (gr(a) - gr(b)) || (b.all - a.all) || a.start.localeCompare(b.start) || a.title.localeCompare(b.title, 'ko'));
    return map;
  }

  // ---------- 화면 ----------
  function render() {
    $('title').textContent = `${cur.y}년 ${cur.m + 1}월`;
    $('viewBtn').textContent = view === 'month' ? '목록' : '달력';
    $('monthView').hidden = view !== 'month';
    $('listView').hidden = view !== 'list';
    const map = byDay();
    if (view === 'month') renderMonth(map); else renderList(map);
  }
  function renderMonth(map) {
    const { y, m } = cur, { from, weeks } = gridRange(y, m), t = today();
    const grid = $('grid'); grid.textContent = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = addDays(from, i), date = parse(d);
      const cell = document.createElement('button'); cell.type = 'button';
      cell.className = 'cell' + (date.getMonth() !== m ? ' out' : '') + (date.getDay() === 0 ? ' sun' : date.getDay() === 6 ? ' sat' : '') + (d === t ? ' today' : '') + (d === sel ? ' sel' : '');
      const num = document.createElement('span'); num.className = 'num'; num.textContent = date.getDate();
      cell.append(num);
      const list = map.get(d) || [];
      list.slice(0, 3).forEach((ev) => {
        const c = document.createElement('span'); c.className = 'chip';
        const bg = colorOf(ev);
        c.style.background = bg; c.style.color = inkOn(bg);
        c.textContent = ev.title;
        cell.append(c);
      });
      if (list.length > 3) { const more = document.createElement('span'); more.className = 'more'; more.textContent = '+' + (list.length - 3); cell.append(more); }
      cell.addEventListener('click', () => {
        sel = d;
        if (date.getMonth() !== m) { cur = { y: date.getFullYear(), m: date.getMonth() }; render(); loadMonth(); return; }
        render();
      });
      grid.append(cell);
    }
    const box = $('dayList'); box.textContent = '';
    const h = document.createElement('h2'); h.textContent = md(sel); box.append(h);
    const list = map.get(sel) || [];
    if (!list.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = cache.has(monthKey(y, m)) ? '일정이 없습니다.' : '불러오는 중입니다.'; box.append(p); }
    list.forEach((ev) => box.append(evRow(ev, sel)));
  }
  function renderList(map) {
    const { y, m } = cur, t = today();
    const box = $('listView'); box.textContent = '';
    const last = new Date(y, m + 1, 0).getDate();
    let todayEl = null, any = false;
    for (let i = 1; i <= last; i++) {
      const d = `${y}-${pad(m + 1)}-${pad(i)}`, list = map.get(d) || [];
      if (!list.length && d !== t) continue;
      any = any || list.length > 0;
      const h = document.createElement('h2'); h.textContent = md(d) + (d === t ? ' · 오늘' : '');
      if (d === t) { h.className = 'today'; todayEl = h; }
      box.append(h);
      if (!list.length) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = '일정이 없습니다.'; box.append(p); }
      list.forEach((ev) => box.append(evRow(ev, d)));
    }
    if (!any && !todayEl) { const p = document.createElement('p'); p.className = 'empty'; p.textContent = cache.has(monthKey(y, m)) ? '이 달에는 일정이 없습니다.' : '불러오는 중입니다.'; box.append(p); }
    if (todayEl) requestAnimationFrame(() => todayEl.scrollIntoView({ block: 'start' }));
  }
  function evRow(ev, day) {
    const c = calOf(ev.cal);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ev' + (isOff(ev) ? ' off' : '');
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = colorOf(ev);
    const txt = document.createElement('span');
    const t = document.createElement('div'); t.className = 't'; t.textContent = ev.title || '(제목 없음)';
    const s = document.createElement('div'); s.className = 's';
    s.textContent = c.name + ' · ' + ev.time + (ev.days.length > 1 ? ` (${ev.days.indexOf(day) + 1}/${ev.days.length}일)` : '');
    txt.append(t, s);
    const tags = tagsOf(ev);
    if (tags.length) {
      const tg = document.createElement('div'); tg.className = 'tags';
      tags.forEach(([cls, word]) => { const x = document.createElement('span'); x.className = 'tag ' + cls; x.textContent = word; tg.append(x); });
      txt.append(tg);
    }
    b.append(dot, txt);
    b.addEventListener('click', () => openDetail(ev));
    return b;
  }

  // 목록에 붙는 짧은 표시: 가예약/확정, 예약금, 연락 메신저
  function tagsOf(ev) {
    const out = [], n = ev.note || {};
    if (isBooking(ev)) out.push({ off: ['off', '캔슬'], tent: ['tent', '가예약'], ok: ['ok', '확정'] }[statOf(ev)]);
    if (n['예약금 방식']) {
      const paid = /^결제 완료/.test(n['결제 확인'] || '');
      out.push([paid ? 'ok' : n['예약금 방식'] === 'Square' ? 'wait' : '', '예약금 ' + n['예약금 방식'] + (n['예약금 방식'] === 'Square' ? (paid ? ' 결제됨' : ' 미확인') : '')]);
    }
    if (n['연락 메신저']) out.push(['', n['연락 메신저']]);
    return out;
  }

  // ---------- 일정 상세 ----------
  function linkify(el, text) {
    for (const part of String(text).split(URL_RE)) {
      if (/^https?:\/\//.test(part)) { const a = document.createElement('a'); a.href = part; a.target = '_blank'; a.rel = 'noopener'; a.textContent = part; el.append(a); }
      else if (part) el.append(document.createTextNode(part));
    }
  }
  // 구글 캘린더 설명의 <br> 같은 표시를 줄바꿈과 글자로 바꿉니다(실행되지 않는 문서로만 읽음).
  function plain(t) {
    t = String(t || '');
    if (!/<[a-z\/][^>]*>|&[a-z#0-9]+;/i.test(t)) return t.trim();
    const doc = new DOMParser().parseFromString('<div>' + t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n') + '</div>', 'text/html');
    return (doc.body.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function openDetail(ev) {
    const c = calOf(ev.cal), body = $('sheetBody');
    body.textContent = '';
    const h = document.createElement('h2'); h.className = 'd-title'; h.textContent = ev.title || '(제목 없음)';
    const when = document.createElement('div'); when.className = 'd-meta';
    const first = ev.days[0], last = ev.days[ev.days.length - 1];
    when.textContent = ev.all ? (first === last ? md(first) + ' · 종일' : `${md(first)} – ${md(last)} (${ev.days.length}일)`) : `${md(first)} ${ev.time}`;
    const cal = document.createElement('div'); cal.className = 'd-meta';
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = colorOf(ev);
    cal.append(dot, document.createTextNode(c.name));
    if (isBooking(ev)) { const bd = document.createElement('span'); const so = statOf(ev); bd.className = 'badge ' + { off: 'off', tent: 'wait', ok: 'ok' }[so]; bd.textContent = { off: '캔슬', tent: '가예약', ok: '확정' }[so]; cal.append(bd); }
    body.append(h, when, cal);
    if (ev.loc) { const l = document.createElement('div'); l.className = 'd-meta'; l.textContent = '장소 ' + ev.loc; body.append(l); }
    const id = ev.bid || ((ev.title + '\n' + ev.desc).match(BOOK_RE) || [])[0];
    const form = noteForm(ev, id);
    if (id) body.append(bookingBox(id, form.fill, ev));
    body.append(form.el);
    const desc = plain(ev.desc);
    if (desc) {
      const t = document.createElement('h3'); t.className = 'd-h'; t.textContent = id ? '캘린더에 직접 적은 메모' : '설명';
      const d = document.createElement('div'); d.className = 'd-desc'; linkify(d, desc); body.append(t, d);
    }
    openOverlay($('sheet'));
  }
  // '우리 기록' 입력 칸: 예약금 방식·금액·Square 결제 링크·결제 확인, 연락 메신저·아이디, 메모
  // 메모 칸 높이를 글 길이에 맞춥니다(field-sizing을 모르는 브라우저용). 키보드가 열려도 입력하는 줄이 보이게 합니다.
  function grow(ta) {
    const fit = () => { if (CSS.supports && CSS.supports('field-sizing', 'content')) return; ta.style.height = 'auto'; ta.style.height = Math.max(ta.scrollHeight + 2, 0) + 'px'; };
    ta.addEventListener('input', fit);
    ta.addEventListener('focus', () => { fit(); setTimeout(() => ta.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300); });
    requestAnimationFrame(fit);
  }
  function field(label, input) {
    if (input && input.tagName === 'TEXTAREA') grow(input);
    const w = document.createElement('label'); w.className = 'f';
    const t = document.createElement('span'); t.textContent = label;
    w.append(t, input);
    return w;
  }
  function select(list, val) {
    const sel = document.createElement('select');
    for (const v of ['', ...list]) { const o = document.createElement('option'); o.value = v; o.textContent = v || '선택 안 함'; sel.append(o); }
    // 예전 값(예: 카카오톡)도 보이게 둡니다.
    if (val && !list.includes(val)) { const o = document.createElement('option'); o.value = val; o.textContent = val; sel.append(o); }
    sel.value = val || '';
    return sel;
  }
  // 금액 앞에 단위: 숫자만 있으면 엔(¥). ₩·$·원·엔이 적혀 있으면 그 단위.
  const UNITS = [['¥', '¥ 엔'], ['₩', '₩ 원'], ['$', '$ 달러']];
  function splitMoney(v) {
    const t = String(v == null ? '' : v).trim();
    const unit = /₩|원/.test(t) ? '₩' : /\$|달러|USD/i.test(t) ? '$' : '¥';
    const num = (t.match(/[\d,.]+/) || [''])[0].replace(/,/g, '');
    return { unit, num, rest: t.replace(/^[^\d]*[\d,.]+\s*(원|엔|円)?/, '').trim() };
  }
  function money(v) {
    if (v === '' || v == null) return '';
    const { unit, num, rest } = splitMoney(v);
    if (!num) return String(v);
    const n = Number(num);
    return unit + (Number.isFinite(n) ? n.toLocaleString('ko-KR') : num) + (rest ? ' ' + rest : '');
  }
  function input(val, ph, type = 'text') { const i = document.createElement('input'); i.type = type; i.value = val || ''; i.placeholder = ph || ''; return i; }
  function noteForm(ev, bookingId) {
    const n = ev.note || {};
    const el = document.createElement('div'); el.className = 'bk note';
    const h = document.createElement('h3'); h.textContent = '우리 기록';
    const way = select(PAY_WAYS, n['예약금 방식']);
    const m0 = splitMoney(n['예약금']);
    const unit = document.createElement('select');
    for (const [u, t] of UNITS) { const o = document.createElement('option'); o.value = u; o.textContent = t; unit.append(o); }
    unit.value = m0.unit;
    const amount = input(m0.num ? Number(m0.num).toLocaleString('ko-KR') : '', '예: 20,000');
    amount.inputMode = 'numeric';
    const amountRow = document.createElement('div'); amountRow.className = 'money'; amountRow.append(unit, amount);
    const amountVal = () => { const d = amount.value.replace(/[^\d.]/g, ''); return d ? unit.value + Number(d).toLocaleString('ko-KR') : ''; };
    const link = input(n['결제 링크'], 'https://square.link/…', 'url');
    const payState = document.createElement('div'); payState.className = 'paystate';
    const check = document.createElement('button'); check.type = 'button'; check.className = 'small'; check.textContent = '결제 확인';
    const payRow = document.createElement('div'); payRow.className = 'payrow'; payRow.append(payState, check);
    const msg = select(MESSENGERS, n['연락 메신저']);
    const mid = input(n['메신저 아이디'], '아이디·번호·주소');
    const lic = select(LICENSE_WAYS, n['라이센스 확인']);
    // 잔금: 투어 마지막 날 받은 금액. 저장하면 캘린더 일정에도 한 줄로 남습니다.
    const b0 = splitMoney(n['잔금']);
    const bunit = document.createElement('select');
    for (const [u, t] of UNITS) { const o = document.createElement('option'); o.value = u; o.textContent = t; bunit.append(o); }
    bunit.value = b0.unit;
    const bal = input(b0.num ? Number(b0.num).toLocaleString('ko-KR') : '', '받은 잔금, 예: 52,000');
    bal.inputMode = 'numeric';
    bal.addEventListener('blur', () => { const d = bal.value.replace(/[^\d.]/g, ''); bal.value = d ? Number(d).toLocaleString('ko-KR') : ''; });
    const balRow = document.createElement('div'); balRow.className = 'money'; balRow.append(bunit, bal);
    const balVal = () => { const d = bal.value.replace(/[^\d.]/g, ''); return d ? bunit.value + Number(d).toLocaleString('ko-KR') : ''; };
    const balWay = select(BAL_WAYS, n['잔금 방식']);
    const balDate = input(n['잔금 받은 날'] || ev.days[ev.days.length - 1], '', 'date');
    // 잔금을 카드(Square)로 받았으면: 그날 스퀘어 결제 중 같은 금액을 찾아 연결 (누구 결제인지 남기기)
    const sqState = document.createElement('div'); sqState.className = 'paystate';
    const sqFind = document.createElement('button'); sqFind.type = 'button'; sqFind.className = 'small'; sqFind.textContent = '스퀘어 결제 찾기';
    const sqRow = document.createElement('div'); sqRow.className = 'payrow'; sqRow.append(sqState, sqFind);
    const sqList = document.createElement('div'); sqList.className = 'sqlist';
    const showSq = () => {
      sqRow.hidden = balWay.value !== '카드(Square)';
      if (sqRow.hidden) sqList.replaceChildren();
      const no = n['잔금 거래번호'];
      sqState.textContent = no ? `스퀘어 결제 연결됨 · No.${no}` : '어느 스퀘어 결제인지 아직 연결하지 않았습니다.';
      sqState.className = 'paystate' + (no ? ' paid' : '');
      sqFind.textContent = no ? '다시 찾기' : '스퀘어 결제 찾기';
    };
    balWay.addEventListener('change', showSq);
    const memo = document.createElement('textarea'); memo.rows = 4; memo.value = n['메모'] || ''; memo.placeholder = '손님에 대해 적어 둘 것 (요청, 대화 내용, 특이 사항 등)';
    const save = document.createElement('button'); save.type = 'button'; save.className = 'save'; save.textContent = '저장';
    const linkF = field('Square 결제 링크', link);
    const showPay = () => {
      const sq = way.value === 'Square';
      linkF.hidden = !sq; payRow.hidden = !sq || !link.value;
      payState.textContent = n['결제 확인'] || (link.value ? '저장하면 결제 여부를 확인합니다.' : '');
      payState.className = 'paystate' + (/^결제 완료/.test(n['결제 확인'] || '') ? ' paid' : '');
    };
    way.addEventListener('change', showPay); link.addEventListener('input', showPay);
    el.append(h, field('예약금 방식', way), field('예약금', amountRow), linkF, payRow, field('연락 방식', msg), field('연락 아이디', mid), field('라이센스 확인', lic), field('잔금', balRow), field('잔금 받은 방법', balWay), sqRow, sqList, field('잔금 받은 날', balDate), field('메모', memo), save);
    showPay(); showSq();
    const apply = (note) => { ev.note = note; Object.assign(n, note); showPay(); showSq(); render(); };
    save.addEventListener('click', async () => {
      save.disabled = true; save.textContent = '저장 중…';
      try {
        const j = await api('note', { method: 'POST', body: JSON.stringify({ eventId: ev.id, bookingId: bookingId || '', date: ev.days[0], title: ev.title,
          payWay: way.value, amount: amountVal(), payLink: link.value.trim(), messenger: msg.value, messengerId: mid.value, license: lic.value, memo: memo.value,
          cal: ev.cal, balance: balVal(), balWay: balWay.value, balDate: balDate.value }) });
        apply(j.note || {});
        toast(j.warn === 'calendar' ? '저장했습니다. 다만 캘린더 일정에는 잔금을 적지 못했습니다.' : '저장했습니다.');
      } catch (err) {
        if (err.code !== 'login') toast(err.code === 'bad_link' ? '결제 링크는 https:// 로 시작하는 주소여야 합니다.' : '저장하지 못했습니다. 다시 시도해 주십시오.');
      } finally { save.disabled = false; save.textContent = '저장'; }
    });
    sqFind.addEventListener('click', async () => {
      if (!ev.note || n['잔금 방식'] !== '카드(Square)' || !n['잔금']) { toast('잔금과 받은 방법을 먼저 저장해 주십시오.'); return; }
      sqFind.disabled = true; sqState.textContent = '스퀘어에서 찾는 중…';
      try {
        const j = await api('squarefind', { method: 'POST', body: JSON.stringify({ eventId: ev.id, date: balDate.value, amount: balVal() }) });
        sqList.replaceChildren();
        const pays = j.pays || [];
        if (!pays.length) { const p = document.createElement('p'); p.className = 'hint'; p.textContent = '그날 앞뒤로 스퀘어 결제가 없습니다.'; sqList.append(p); }
        for (const x of pays) {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'sqpay' + (x.same ? ' same' : '') + (x.id === n['잔금 결제 ID'] ? ' on' : '');
          const top = document.createElement('b'); top.textContent = `¥${Number(x.amount).toLocaleString('ko-KR')}  ·  ${x.time.slice(5)}`;
          const sub = document.createElement('span');
          sub.textContent = [`No.${x.no}`, x.card, x.buyer, x.note, x.refunded ? '환불 있음' : '', x.usedBy ? `이미 연결: ${x.usedBy}` : ''].filter(Boolean).join(' · ');
          b.append(top, sub);
          b.addEventListener('click', async () => {
            if (x.usedBy && !confirm(`이 결제는 '${x.usedBy}'에 이미 연결되어 있습니다. 이 예약으로 옮길까요?`)) return;
            try {
              const r = await api('squarelink', { method: 'POST', body: JSON.stringify({ eventId: ev.id, payId: x.id }) });
              apply(r.note || {}); sqList.replaceChildren();
              toast(r.warn === 'calendar' ? '연결했습니다. 다만 캘린더 일정에는 적지 못했습니다.' : `No.${x.no} 결제를 연결했습니다.`);
            } catch (err) { if (err.code !== 'login') toast('연결하지 못했습니다. 다시 시도해 주십시오.'); }
          });
          sqList.append(b);
        }
        showSq();
      } catch (err) {
        if (err.code !== 'login') sqState.textContent = err.code === 'no_square' ? 'Square 열쇠가 없어 찾을 수 없습니다.' : '스퀘어에서 찾지 못했습니다. 다시 시도해 주십시오.';
      } finally { sqFind.disabled = false; }
    });
    check.addEventListener('click', async () => {
      check.disabled = true; payState.textContent = 'Square에서 확인 중…';
      try { const j = await api('paycheck', { method: 'POST', body: JSON.stringify({ eventId: ev.id }) }); apply(j.note || {}); }
      catch (err) { if (err.code !== 'login') payState.textContent = err.code === 'not_found' ? '먼저 저장해 주십시오.' : '확인하지 못했습니다.'; }
      finally { check.disabled = false; }
    });
    // 홈페이지 예약이면 비어 있는 칸만 시트 내용으로 미리 채웁니다(저장해야 기록됩니다).
    const fill = (b) => {
      if (ev.note) return;
      if (!way.value) way.value = +b['인원'] >= 4 ? '한국 계좌(원)' : b['결제 링크'] ? 'Square' : '';
      if (!amount.value && b['예약금']) { const m = splitMoney(b['예약금']); unit.value = m.unit; if (m.num) amount.value = Number(m.num).toLocaleString('ko-KR'); }
      if (!link.value && b['결제 링크']) link.value = b['결제 링크'];
      if (!lic.value) lic.value = /오픈워터|open ?water/i.test(b['코스'] || '') && !/어드밴스/.test(b['코스'] || '') ? '해당 없음(오픈워터)' : '미확인';
      if (!msg.value && b['이메일']) { msg.value = '이메일'; mid.value = b['이메일']; }
      showPay();
    };
    return { el, fill };
  }

  // 예약 시트 한 줄: 항목을 눌러 바로 고칩니다. 저장하면 예약 시트와 캘린더 일정이 함께 바뀝니다.
  const RO = [['코스', '코스'], ['예약금', '예약금'], ['결제 링크', '결제 링크'], ['결제 시각', '결제 시각'], ['확인 사유', '확인 사유'], ['추가 입력 필요', '아직 비어 있음'], ['알게 된 경로', '알게 된 경로'], ['접수 경로', '접수 경로'], ['접수 시각', '접수 시각']];
  const EDITABLE = [['시작일', 'date'], ['일수', 'number'], ['대표자', 'text'], ['전화', 'tel'], ['이메일', 'email'], ['숙소', 'text'], ['요청 사항', 'area']];
  const EDIT_ERR = { bad_name: '이름은 비워 둘 수 없습니다.', bad_email: '이메일 형식을 확인해 주십시오.', bad_date: '날짜를 확인해 주십시오.', bad_birth: '생년월일을 숫자 8자리로 적어 주십시오. 예: 19900521', bad_people: '참가자는 한 명 이상이어야 합니다.', not_found: '시트에서 이 예약을 찾지 못했습니다.' };
  function shown(k, v) {
    if (v === '' || v == null) return '';
    if (k === '예약금') return money(v);
    return String(v);
  }
  // ---------- 손님 장비 (유님 1/1): 참가자별 추천 사이즈, 그날 필요한 장비 (전날 장비 준비용) ----------
  const BOOTS = [24.5, 25, 26, 27, 27.5, 28.5, 29.5, 30];   // 샵 부츠(DIVESTAR) cm
  // [사이즈, 키 최소, 키 최대, 몸무게 최소, 몸무게 최대]
  const WAVE_BCD = [['XS', 152, 165, 45, 57], ['S', 157, 170, 54, 70], ['M', 170, 178, 68, 75], ['ML', 178, 183, 73, 86], ['L', 183, 188, 82, 95], ['XL', 188, 196, 88, 109]];   // 아쿠아렁 웨이브
  const SUIT5 = {   // 아쿠아렁 5.5mm Pleasant (유님이 준 사이즈표)
    m: [['XS', 155, 165, 55, 60], ['S', 160, 170, 61, 66], ['M', 170, 175, 66, 71], ['L', 175, 180, 72, 77], ['XL', 180, 185, 78, 83], ['XXL', 185, 190, 84, 89]],
    f: [['XS', 150, 160, 42, 47], ['S', 155, 165, 47, 52], ['M', 160, 170, 52, 57], ['ML', 165, 170, 57, 62]]
  };
  // DIVESTAR 3mm YU018 (유님이 준 제조사 페이지의 표, 남녀 공통)
  const SUIT3 = [['S', 158, 166, 51, 58], ['M', 164, 172, 58, 65], ['L', 170, 178, 65, 72], ['XL', 176, 184, 72, 79], ['2XL', 182, 190, 79, 86], ['3XL', 188, 196, 86, 93]];
  // 3mm는 한두 사이즈 크게: 표 사이즈의 한 칸 위~두 칸 위 (가장 큰 3XL까지)
  function suit3Of(h, w) {
    const r = sizeBy(SUIT3, h, w, false);
    if (!r.label || r.over) return r;
    const i = SUIT3.findIndex((x) => x[0] === r.label), top = SUIT3.length - 1, a = SUIT3[Math.min(i + 1, top)][0], b = SUIT3[Math.min(i + 2, top)][0];
    return { label: a === b ? a : a + '~' + b, base: r.label, why: r.why };
  }
  // 샵에 있는 아쿠아렁 5mm (유님 1/1). 표에는 있지만 샵에 없는 사이즈는 추천하지 않고 없다고 알립니다.
  const STOCK5 = { m: ['S', 'M', 'L', 'XL', 'XXL'], f: ['S', 'M', 'ML'] };
  function suit5Of(sex, h, w, loose) {
    const own = STOCK5[sex]; if (!own) return { why: '성별 없음' };
    const t = sex === 'f' ? '여 ' : '남 ', r = sizeBy(SUIT5[sex], h, w, loose, !loose);
    if (!r.label) return r;
    if (r.over) return { label: t + r.label, why: '샵에 맞는 사이즈 없음' + (sex === 'f' ? ', 남성 사이즈 확인 필요' : ''), none: true };
    if (!own.includes(r.label)) return { label: t + own[0], why: '표는 ' + r.label + '이지만 샵에 없어 가장 작은 사이즈', small: r.label };
    return { label: t + r.label, why: r.why };
  }
  const GEAR_KEYS = ['mask', 'snorkel', 'fins', 'boots', 'suit', 'bcd', 'reg', 'comp', 'light'];
  const GEAR_L = { mask: '마스크', snorkel: '스노클', fins: '오리발', boots: '부츠', suit: '웻슈트', bcd: 'BCD', reg: '호흡기', comp: '다이브 컴퓨터', light: '수중 라이트' };
  // 달마다 슈트: 겨울(11~3월) 5mm 딱 맞게, 4~6월 5mm 약간 넉넉하게, 6~9월 3mm, 6월·10월은 3mm와 5mm 둘 다
  function seasonOf(month) {
    if (month >= 7 && month <= 9) return { suits: ['3'], text: month + '월: 3mm 웻슈트 (한두 사이즈 크게)' };
    if (month === 6 || month === 10) return { suits: ['5l', '3'], text: month + '월: 3mm(한두 사이즈 크게)와 5mm(약간 넉넉하게) 둘 다 적었습니다. 그날 수온을 보고 골라 주십시오.' };
    if (month >= 4 && month <= 5) return { suits: ['5l'], text: month + '월: 5mm 웻슈트, 약간 넉넉하게' };
    return { suits: ['5f'], text: month + '월: 5mm 웻슈트, 갑갑하지 않은 선에서 딱 맞게' };
  }
  // 키와 몸무게가 같은 줄에 들어가면 그 사이즈, 표를 벗어나면(키와 몸무게가 다른 줄) 몸무게를 따릅니다(유님 1/1).
  // snug(겨울 5mm)이면 키가 몸무게 사이즈보다 작을 때, 아래 사이즈 몸무게를 3kg까지 넘는 선에서 한 사이즈 아래(약간 끼는 것은 괜찮고 남는 것이 문제, 유님 1/1. 3kg은 Claude가 정함).
  // loose면 몸무게가 그 줄 위쪽 절반일 때 한 사이즈 위.
  function sizeBy(chart, h, w, loose, snug) {
    if (!(w > 0)) return { why: '몸무게 없음' };
    const fit = chart.findIndex((r) => h >= r[1] && h <= r[2] && w >= r[3] && w <= r[4]);
    let i = fit, note = '', up = false;
    if (i < 0) {
      if (w > chart[chart.length - 1][4]) return { over: true, label: chart[chart.length - 1][0] + ' 초과', why: '몸무게가 표보다 큼, 확인 필요' };
      i = chart.findIndex((r) => w <= r[4]);
      note = '몸무게 기준';
      // 몸무게가 그 사이즈의 위쪽 절반이고 키가 그 사이즈보다 크면 한 사이즈 위 (172cm 60kg이 XS로 나오던 것, 유님 1/1)
      const q = chart[i];
      if (h > q[2] && w > (q[3] + q[4]) / 2 && i < chart.length - 1) { i++; up = true; note = '몸무게 기준, 키가 커서 한 사이즈 위'; }
      else if (snug && h > 0 && h < q[1] && i > 0 && w <= chart[i - 1][4] + 3) { i--; note = '키와 몸무게 종합, 약간 낄 수 있음'; }
    }
    const r = chart[i];
    if (loose && !up && w > (r[3] + r[4]) / 2) { if (i < chart.length - 1) { i++; note = (note ? note + ', ' : '') + '넉넉하게 한 사이즈 위'; } }
    const z = chart[i];
    return { label: z[0], why: (note ? note + ' · ' : '') + '키 ' + z[1] + '~' + z[2] + ', ' + z[3] + '~' + z[4] + 'kg' };
  }
  function footCm(p) {
    const t = String(p.sText || '');
    let m = t.match(/\((\d+(?:\.\d+)?)cm\)\s*$/); if (m) return +m[1];
    m = t.match(/^(\d+(?:\.\d+)?)\s*cm$/i); return m ? +m[1] : 0;
  }
  function bootOf(p) {
    const f = footCm(p);
    if (!f) return { warn: p.sText ? '발 크기 확인 필요 (' + p.sText + ')' : '발 크기 없음' };
    const b = BOOTS.find((x) => x >= f - 0.001);
    if (!b) return { warn: '발 ' + f + 'cm: 가장 큰 부츠(30cm)보다 큼, 확인 필요' };
    return { label: b + 'cm', why: b > f ? '발 ' + f + 'cm보다 한 칸 위' : '' };
  }
  // 서양권으로 보이는 손님(영문 이름이고 흔한 아시아 성·이름이 아님)은 마스크에 (서양). 한국 번호를 쓰는 외국인도 있어 전화번호로는 빼지 않습니다.
  const ASIA_NAMES = new Set('kim lee yi rhee park pak bak choi choe jung jeong chung joung kang gang cho jo yoon yun jang chang lim im han oh seo suh shin sin kwon gwon hwang ahn an song yoo yu ryu hong jeon jun ko go moon mun son sohn bae baek paik heo huh nam noh roh ha kwak jin min woo yang wang li zhang liu chen huang zhao wu zhou xu sun ma zhu hu guo he lin luo zheng liang xie tang feng deng cao peng zeng xiao tian dong pan yuan cai jiang du ye cheng wei su lu ding ren shen yao lu jiang cui tanaka suzuki sato saito takahashi watanabe ito yamamoto nakamura kobayashi kato yoshida yamada sasaki yamaguchi matsumoto inoue kimura hayashi shimizu yamazaki mori abe ikeda hashimoto ishikawa ogawa okada goto nguyen tran le pham hoang huynh vo vu dang bui do ngo duong ly tan ng wong chan cheung lau leung chow yeung tsang chua teo goh ong'.split(' '));
  function western(name, phone) {
    name = String(name || '');
    if (/[\u3131-\uD79D\u3040-\u30FF\u4E00-\u9FFF]/.test(name) || !/[A-Za-z]/.test(name)) return false;
    if (name.toLowerCase().split(/[^a-z]+/).some((w) => ASIA_NAMES.has(w))) return false;
    return true;
  }
  // 참가자 한 명의 추천. rent가 yes/part면 고른 장비만, no면 전부 본인 장비, later/ask면 미정.
  function gearOf(p, month, phone) {
    const rent = p.rent || '';
    const known = rent === 'yes' || rent === 'part' || rent === 'no';
    const need = new Set(rent === 'yes' ? (p.gear && p.gear.length ? p.gear : GEAR_KEYS) : rent === 'part' ? (p.gear || []) : []);
    const s = seasonOf(month), h = +p.h, w = +p.w;
    const out = { name: p.name || '(이름 없음)', info: [p.sex === 'm' ? '남' : p.sex === 'f' ? '여' : '', h ? h + 'cm' : '', w ? w + 'kg' : '', p.sText ? '발 ' + p.sText : ''].filter(Boolean).join(' · '), known, need, rows: [] };
    if (!known) { out.pending = rent === 'later' ? '렌탈 사이즈 나중에 입력' : '렌탈 여부 미정(상담)'; return out; }
    const row = (k, label, val, why, warn) => out.rows.push({ k, label, val, why, warn, off: !need.has(k) });
    if (need.has('boots')) { const b = bootOf(p); row('boots', '부츠', b.label || '', b.why || '', b.warn || ''); out.boot = b.label || ''; if (!b.label) out.bootWarn = b.warn; } else row('boots', '부츠', '본인 장비');
    if (need.has('bcd')) { const b = sizeBy(WAVE_BCD, h, w, false); row('bcd', 'BCD', b.label || '', b.label ? '아쿠아렁 웨이브 · ' + b.why : '', b.label ? (b.over ? b.why : '') : b.why); out.bcd = b.label || '?'; } else row('bcd', 'BCD', '본인 장비');
    row('reg', '호흡기', need.has('reg') ? '필요' : '불필요');
    if (need.has('suit')) {
      out.suits = [];
      const parts = s.suits.map((k) => {
        if (k === '3') {
          const r = suit3Of(h, w); out.suits.push(['3mm', r.label || '?']);
          return '3mm ' + (r.label || '?') + (r.base ? ' (표 사이즈 ' + r.base + ')' : ' (' + r.why + ')');
        }
        const r = suit5Of(p.sex, h, w, k === '5l');
        out.suits.push(['5mm', (r.label || '?') + (r.none ? ' (샵에 없음)' : r.small ? ' (표는 ' + r.small + ')' : '')]);
        return '5mm ' + (r.label || '?') + (r.label && !r.none && !r.small ? '' : ' (' + r.why + ')');
      });
      row('suit', '슈트', parts.join(' / '), '');
    } else row('suit', '슈트', '본인 장비');
    if (need.has('mask')) { out.mask = western(p.name, phone) ? '서양' : '일반'; row('mask', '마스크', out.mask === '서양' ? '일반 (서양)' : '일반'); } else row('mask', '마스크', '본인 장비');
    const other = ['snorkel', 'fins', 'comp', 'light'].filter((k) => need.has(k)).map((k) => GEAR_L[k]);
    out.rows.push({ k: 'etc', label: '그 밖', val: other.length ? other.join(', ') : '없음', off: !other.length });
    return out;
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function personGearEl(g, onEdit) {
    const box = el('div', 'gp');
    const nm = el('div', 'nm', g.name); nm.append(el('span', '', g.info)); box.append(nm);
    if (onEdit) { const fix = el('button', 'small fix', '✎ 사이즈·렌탈 고치기'); fix.type = 'button'; fix.addEventListener('click', onEdit); box.append(fix); }
    if (g.pending) { box.insertBefore(el('p', 'warn', g.pending), box.lastChild); return box; }
    const t = el('table');
    for (const r of g.rows) {
      const tr = el('tr'); tr.append(el('td', '', r.label));
      const td = el('td', r.off ? 'mine' : '');
      if (r.val) td.append(el('b', '', r.val));
      if (r.why) { td.append(document.createTextNode(' ')); td.append(el('span', 'why', r.why)); }
      if (r.warn) td.append(el('span', 'warn', (r.val ? ' ' : '') + r.warn));
      tr.append(td); t.append(tr);
    }
    box.append(t); return box;
  }
  // 그날 여러 팀의 장비를 셉니다.
  function tally(teams) {
    const c = { boots: {}, bcd: {}, reg: 0, suit: {}, mask: {}, etc: {}, warn: [], pending: [], nodata: [] };
    const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
    for (const t of teams) {
      if (!t.people) { c.nodata.push(t.title); continue; }
      for (const g of t.people) {
        if (!g.known) { c.pending.push(g.name + ' (' + g.pending + ')'); continue; }
        if (g.need.has('boots')) { if (g.boot) add(c.boots, g.boot); else c.warn.push(g.name + ': ' + g.bootWarn); }
        if (g.need.has('bcd')) add(c.bcd, g.bcd);
        if (g.need.has('reg')) c.reg++;
        for (const [mm, sz] of g.suits || []) add(c.suit, mm + ' ' + sz);
        if (g.need.has('mask')) add(c.mask, g.mask);
        for (const k of ['snorkel', 'fins', 'comp', 'light']) if (g.need.has(k)) add(c.etc, GEAR_L[k]);
      }
    }
    return c;
  }
  const ORDER = ['XS', 'S', 'M', 'ML', 'L', 'XL', '2XL', 'XXL', '3XL'];
  function countText(o, sort) {
    const ks = Object.keys(o);
    if (sort === 'cm') ks.sort((a, b) => parseFloat(a) - parseFloat(b));
    else if (sort === 'size') {   // 두께 → 남·여 → 사이즈 순
      const sp = (k) => { const m = k.match(/^(?:(\dmm) )?(?:([남여]) )?([^ ~]+)/) || []; return [m[1] || '', m[2] || '', ORDER.indexOf(m[3])]; };
      ks.sort((a, b) => { const x = sp(a), y = sp(b); return x[0].localeCompare(y[0]) || x[1].localeCompare(y[1], 'ko') || x[2] - y[2]; });
    }
    return ks.map((k) => k.replace('?', '사이즈 확인 필요') + ' ×' + o[k]).join(' · ');
  }
  function tallyEl(c) {
    const t = el('table', 'sum');
    const row = (label, text, warn) => { if (!text && !warn) return; const tr = el('tr'); tr.append(el('th', '', label)); const td = el('td', '', text || ''); if (warn) td.append(el('div', 'warn', warn)); tr.append(td); t.append(tr); };
    row('부츠', countText(c.boots, 'cm'), c.warn.length ? '확인 필요: ' + c.warn.join(', ') : '');
    row('BCD', countText(c.bcd, 'size'));
    row('호흡기', c.reg ? c.reg + '개' : '');
    row('슈트', countText(c.suit, 'size'));
    row('마스크', countText(c.mask));
    row('그 밖', countText(c.etc));
    const w = el('div');
    if (!t.children.length) w.append(el('p', 'empty', '렌탈 장비가 없습니다.')); else w.append(t);
    if (c.pending.length) w.append(el('p', 'warn', '렌탈 미정: ' + c.pending.join(', ')));
    if (c.nodata.length) w.append(el('p', 'why', '사이즈 정보가 없는 일정(직접 만든 일정): ' + c.nodata.join(', ')));
    return w;
  }
  const bookCache = new Map();
  async function bookingData(id) {
    if (bookCache.has(id) && Date.now() - bookCache.get(id).at < FRESH_MS) return bookCache.get(id).j;
    const j = await api('booking?id=' + encodeURIComponent(id));
    bookCache.set(id, { at: Date.now(), j });
    return j;
  }
  function teamFrom(title, j, month) {
    const b = j.booking || {}, people = (j.edit && j.edit.people) || [];
    return { title, people: people.map((p) => gearOf(p, month, b['전화'])) };
  }
  // 그날 예약 캘린더의 일정(캔슬 제외)을 모읍니다. 캘린더를 꺼 둔 것도 넣습니다.
  function dayBookings(day) {
    const d = parse(day), hit = stored(monthKey(d.getFullYear(), d.getMonth()));
    return ((hit && hit.events) || []).filter((ev) => isBooking(ev) && !isOff(ev) && ev.days.includes(day));
  }
  function dayBox(ev) {
    const wrap = el('details', 'gear day');
    const sum = el('summary'); const sd = el('div', '', '이 날 필요한 장비 전부 보기 ');
    const sub = el('span', 'sub'); sd.append(sub); sum.append(sd, el('span', 'arr', '▾')); wrap.append(sum);
    const body = el('div', 'gbody'); wrap.append(body);
    let day = ev.days[0], mode = 'all', loaded = false;
    async function draw() {
      body.textContent = '';
      if (ev.days.length > 1) {
        const seg = el('div', 'seg days');
        for (const d of ev.days) { const b = el('button', d === day ? 'on' : '', md(d).replace(/ \(.\)$/, '')); b.type = 'button'; b.addEventListener('click', () => { day = d; draw(); }); seg.append(b); }
        body.append(seg);
      }
      const list = dayBookings(day), month = parse(day).getMonth() + 1;
      sub.textContent = '· ' + md(day) + ' · ' + list.length + '팀';
      body.append(el('div', 'season', seasonOf(month).text));
      const note = el('p', 'empty', '불러오는 중입니다.'); body.append(note);
      const teams = await Promise.all(list.map(async (x) => {
        const id = x.bid || ((x.title + '\n' + (x.desc || '')).match(BOOK_RE) || [])[0];
        if (!id) return { title: x.title };
        try { return teamFrom(x.title, await bookingData(id), month); } catch (e) { return { title: x.title + ' (불러오지 못함)' }; }
      }));
      note.remove();
      if (teams.length > 1) {
        const seg = el('div', 'seg');
        for (const [k, t] of [['all', '전부 합쳐서 보기'], ['team', '팀별로 보기']]) { const b = el('button', mode === k ? 'on' : '', t); b.type = 'button'; b.addEventListener('click', () => { mode = k; draw(); }); seg.append(b); }
        body.append(seg);
      }
      if (mode === 'team' && teams.length > 1) {
        for (const t of teams) { const tb = el('div', 'team'); const n = t.people ? t.people.length : 0; const tn = el('div', 'tn', t.title + ' '); tn.append(el('span', '', n ? n + '명' : '')); tb.append(tn, tallyEl(tally([t]))); body.append(tb); }
      } else body.append(tallyEl(tally(teams)));
      loaded = true;
    }
    wrap.addEventListener('toggle', () => { if (wrap.open && !loaded) draw().catch(() => { body.textContent = '불러오지 못했습니다.'; }); });
    return wrap;
  }
  function gearBox(b, people, ev, onEdit) {
    const start = String(b['시작일'] || (ev && ev.days[0]) || today()).slice(0, 10);
    const month = parse(start).getMonth() + 1;
    const wrap = el('details', 'gear');
    const sum = el('summary'); const sd = el('div', '', '손님 장비 '); sd.append(el('span', 'sub', '· ' + people.length + '명 · ' + month + '월 투어'));
    sum.append(sd, el('span', 'arr', '▾')); wrap.append(sum);
    const body = el('div', 'gbody');
    body.append(el('div', 'season', seasonOf(month).text));
    people.forEach((p, i) => body.append(personGearEl(gearOf(p, month, b['전화']), onEdit && (() => onEdit(i)))));
    if (ev) body.append(dayBox(ev));
    wrap.append(body);
    return wrap;
  }
  // 수정 기록 (유님 1/1): 앱에서 고친 항목의 전·후
  function historyBox(list) {
    const wrap = el('details', 'gear hist');
    const sum = el('summary'); const sd = el('div', '', '수정 기록 '); sd.append(el('span', 'sub', '· ' + list.length + '건'));
    sum.append(sd, el('span', 'arr', '▾')); wrap.append(sum);
    const body = el('div', 'gbody');
    for (const h of list) {
      const r = el('div', 'hrow');
      r.append(el('div', 'hat', h.at + ' · ' + h.item));
      const d = el('div', 'hd'); d.append(el('span', 'from', h.from || '(비어 있음)'), el('span', 'to', ' → ' + (h.to || '(비어 있음)')));
      r.append(d); body.append(r);
    }
    wrap.append(body);
    return wrap;
  }
  function bookingBox(id, onLoad, evRef) {
    const box = document.createElement('div'); box.className = 'bk';
    const h = document.createElement('h3'); h.textContent = '예약 정보';
    const p = document.createElement('p'); p.className = 'empty'; p.textContent = id + ' 불러오는 중입니다.';
    box.append(h, p);
    let data = null;
    const save = async (body, done) => {
      try {
        const j = await api('edit', { method: 'POST', body: JSON.stringify({ id, ...body }) });
        toast(j.warn === 'title' ? '저장했습니다. 일정 제목은 직접 고치신 적이 있어 그대로 두었습니다.' : j.warn === 'no_event' ? '시트에 저장했습니다. 연결된 캘린더 일정은 찾지 못했습니다.' : '시트와 캘린더에 저장했습니다.');
        await load();
        for (const k of [...cache.keys()]) cache.get(k).at = 0;
        loadMonth(true);
        return true;
      } catch (err) {
        if (err.code !== 'login') toast(EDIT_ERR[err.code] || '저장하지 못했습니다. 다시 시도해 주십시오.');
        if (done) done();
        return false;
      }
    };
    const editBtns = (onSave, onCancel) => {
      const row = document.createElement('div'); row.className = 'ebtns';
      const c = document.createElement('button'); c.type = 'button'; c.className = 'small'; c.textContent = '취소';
      const s = document.createElement('button'); s.type = 'button'; s.className = 'small fill'; s.textContent = '저장';
      // 누름이 바깥 줄까지 전해지면 닫히자마자 다시 열리므로 여기서 멈춥니다.
      c.addEventListener('click', (e) => { e.stopPropagation(); onCancel(); });
      s.addEventListener('click', async () => { s.disabled = true; s.textContent = '저장 중…'; await onSave(() => { s.disabled = false; s.textContent = '저장'; }); });
      row.append(c, s);
      return row;
    };
    // 한 항목: 누르면 입력 칸으로 바뀝니다.
    function fieldRow(k, type, b) {
      const wrap = document.createElement('div'); wrap.className = 'erow';
      const show = () => {
        wrap.textContent = ''; wrap.classList.remove('editing');
        const lab = document.createElement('span'); lab.className = 'ek'; lab.textContent = k;
        const val = document.createElement('span'); val.className = 'ev';
        const v = shown(k, b[k]);
        if (k === '전화' && v) { const a = document.createElement('a'); a.href = 'tel:' + v.replace(/[^\d+]/g, ''); a.textContent = v; a.addEventListener('click', (e) => e.stopPropagation()); val.append(a); }
        else if (k === '이메일' && v) { const a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v; a.addEventListener('click', (e) => e.stopPropagation()); val.append(a); }
        else val.textContent = v || '비어 있음';
        if (!v) val.classList.add('blank');
        const pen = document.createElement('span'); pen.className = 'pen'; pen.textContent = '✎';
        wrap.append(lab, val, pen);
      };
      const edit = () => {
        if (wrap.classList.contains('editing')) return;
        wrap.textContent = ''; wrap.classList.add('editing');
        const lab = document.createElement('span'); lab.className = 'ek'; lab.textContent = k;
        let inp;
        if (type === 'area') { inp = document.createElement('textarea'); inp.rows = 3; grow(inp); }
        else { inp = document.createElement('input'); inp.type = type; if (type === 'number') { inp.min = 1; inp.max = 14; } }
        inp.value = b[k] == null ? '' : String(b[k]).slice(0, type === 'date' ? 10 : 2000);
        const f = document.createElement('div'); f.className = 'f'; f.append(inp);
        wrap.append(lab, f, editBtns((done) => save({ fields: { [k]: inp.value } }, done), show));
        setTimeout(() => inp.focus(), 30);
      };
      wrap.addEventListener('click', (e) => { if (!wrap.classList.contains('editing') && !e.target.closest('a')) edit(); });
      show();
      return wrap;
    }
    // 참가자 한 명: 카드로 보여 주고, 누르면 그 사람의 모든 항목을 고치는 칸이 열립니다.
    function personLines(pp, o) {
      const L = (m, k) => (o[m] && o[m][k]) || '';
      const lines = [];
      const who = [L('sex', pp.sex), L('age', pp.age) || (pp.age60 ? '만 60세 이상' : '')].filter(Boolean).join(', ');
      if (who) lines.push(['성별·나이', who]);
      if (pp.birth) lines.push(['생년월일', pp.birth]);
      if (pp.email) lines.push(['이메일', pp.email]);
      const lic = [L('org', pp.org), L('level', pp.level)].filter(Boolean).join(' ');
      if (lic) lines.push(['자격', lic]);
      const dv = [L('logs', pp.logs) && '횟수 ' + L('logs', pp.logs), L('last', pp.last) && '마지막 ' + L('last', pp.last), pp.lastPlace && '장소 ' + pp.lastPlace].filter(Boolean).join(' · ');
      if (dv) lines.push(['다이빙', dv]);
      if (pp.rent) {
        const size = (pp.rent === 'yes' || pp.rent === 'part') ? [pp.h && pp.h + 'cm', pp.w && pp.w + 'kg', (pp.sText || pp.s) && '신발 ' + (pp.sText || pp.s)].filter(Boolean).join(' / ') : '';
        lines.push(['렌탈', L('rent', pp.rent) + (pp.rent === 'part' && pp.items ? ' (' + pp.items + ')' : '')]);
        if (size) lines.push(['사이즈', size]);
      }
      const med = (pp.med || []).map((k) => k === 'none' ? '해당 없음' : L('med', k) || k);
      if (med.length) lines.push(['건강', med.join(', ')]);
      return lines;
    }
    function sel(map, val, blank = '선택 안 함') {
      const s = document.createElement('select');
      for (const [v, t] of [['', blank], ...Object.entries(map || {})]) { const op = document.createElement('option'); op.value = v; op.textContent = t; s.append(op); }
      s.value = map && map[val] ? val : '';
      return s;
    }
    function checks(map, vals, extra) {
      const w = document.createElement('div'); w.className = 'checks';
      const list = [...(extra || []), ...Object.entries(map || {})];
      for (const [k, t] of list) {
        const l = document.createElement('label'); const c = document.createElement('input'); c.type = 'checkbox'; c.value = k; c.checked = (vals || []).includes(k);
        l.append(c, document.createTextNode(' ' + t)); w.append(l);
      }
      w.values = () => [...w.querySelectorAll('input:checked')].map((c) => c.value);
      return w;
    }
    function personCard(i, people, o) {
      const pp = people[i] || {};
      const card = document.createElement('div'); card.className = 'pcard';
      const show = () => {
        card.textContent = ''; card.classList.remove('editing');
        const t = document.createElement('div'); t.className = 'ptitle';
        const nm = document.createElement('b'); nm.textContent = (i + 1) + '. ' + (pp.name || '(이름 없음)');
        const pen = document.createElement('span'); pen.className = 'pen'; pen.textContent = '✎';
        t.append(nm, pen); card.append(t);
        const dl = document.createElement('dl');
        for (const [k, v] of personLines(pp, o)) { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; dl.append(dt, dd); }
        card.append(dl);
      };
      const edit = () => {
        if (card.classList.contains('editing')) return;
        card.textContent = ''; card.classList.add('editing');
        const t = document.createElement('div'); t.className = 'ptitle'; t.textContent = (i + 1) + '번째 참가자 고치기';
        const name = input(pp.name, '이름');
        const sex = sel(o.sex, pp.sex), age = sel(o.age, pp.age), org = sel(o.org, pp.org), level = sel(o.level, pp.level);
        const logs = sel(o.logs, pp.logs), last = sel(o.last, pp.last), place = input(pp.lastPlace, '예: 케라마');
        const birth = input(pp.birth, '예: 19900521'), mail = input(pp.email, '참가자 이메일', 'email');
        const birthF = field('생년월일 (PADI 강습, 저장하면 나이대 자동 계산)', birth), mailF = field('이메일 (PADI 강습)', mail);
        birthF.hidden = mailF.hidden = !(o.padi || pp.birth || pp.email);
        const rent = sel(o.rent, pp.rent);
        const gear = checks(o.gear, pp.gear || []);
        const hh = input(pp.h, 'cm', 'number'), ww = input(pp.w, 'kg', 'number'), ss = input(pp.s, '예: US 9', 'text');
        const med = checks(o.med, pp.med || [], [['none', '해당 없음']]);
        const gearF = field('렌탈 장비 (일부 렌탈일 때)', gear);
        const sizeF = document.createElement('div'); sizeF.className = 'three'; sizeF.append(field('키', hh), field('몸무게', ww), field('신발 (적은 그대로)', ss));
        const sync = () => { gearF.hidden = rent.value !== 'part'; sizeF.hidden = !(rent.value === 'yes' || rent.value === 'part'); };
        rent.addEventListener('change', sync); sync();
        const del = document.createElement('button'); del.type = 'button'; del.className = 'small warn'; del.textContent = '이 참가자 빼기';
        del.hidden = people.length < 2 || i >= people.length;
        del.addEventListener('click', async () => {
          if (!window.confirm((pp.name || '이 참가자') + ' 님을 참가자에서 뺄까요? 인원도 함께 줄어듭니다.')) return;
          del.disabled = true;
          const list = people.map((x, k) => ({ ...x, from: k })).filter((_, k) => k !== i);
          if (!(await save({ people: list }))) del.disabled = false;
        });
        card.append(t, field('이름', name), field('성별', sex), field('나이', age), birthF, mailF, field('자격 단체', org), field('자격', level), field('다이빙 횟수', logs), field('마지막 다이빙', last), field('마지막 장소', place),
          field('렌탈', rent), gearF, sizeF, field('건강 사전확인', med),
          editBtns((done) => {
            const np = { name: name.value, sex: sex.value, age: age.value, org: org.value, level: level.value, logs: logs.value, last: last.value, lastPlace: place.value,
              ...(birthF.hidden ? {} : { birth: birth.value.trim(), email: mail.value.trim() }),
              rent: rent.value, gear: gear.values(), h: hh.value, w: ww.value, s: ss.value, med: med.values() };
            const list = people.map((x, k) => (k === i ? { ...np, from: k } : { ...x, from: k }));
            if (i >= people.length) list.push({ ...np, from: -1 });
            return save({ people: list }, done);
          }, () => { if (i >= people.length) card.remove(); else show(); }), del);
        setTimeout(() => name.focus(), 30);
      };
      card.addEventListener('click', (e) => { if (!card.classList.contains('editing')) edit(); });
      if (i >= people.length) edit(); else show();
      return card;
    }
    // 손님이 다른 방법(현금·계좌 등)으로 낸 것을 유님이 확인했을 때: 확정으로 바꿉니다.
    function confirmBox(b) {
      const w = document.createElement('div'); w.className = 'confirm';
      const t = document.createElement('p');
      t.textContent = '결제(현금·계좌 이체 등)를 직접 확인했으면 여기서 확정으로 바꿉니다. 일정이 확정 표시(원래 색, (가) 없음)로 바뀌고, 보내 둔 Square 결제 링크는 지워져 두 번 결제되지 않습니다. 결제 기한(24시간)이 지나 자동 취소되는 일도 없어집니다.';
      const how = select(PAY_WAYS.filter((x) => x !== '없음'), '');
      const mail = document.createElement('label'); mail.className = 'chk';
      const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = true;
      mail.append(cb, document.createTextNode(' 손님께 확정 메일 보내기 (' + (b['이메일'] || '이메일 없음') + ')'));
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'save'; btn.textContent = '결제 확인 · 확정으로 바꾸기';
      btn.addEventListener('click', async () => {
        if (!window.confirm(id + ' 예약을 확정으로 바꿀까요?' + (cb.checked ? '\n손님께 확정 메일이 갑니다.' : '\n손님께 메일은 보내지 않습니다.'))) return;
        btn.disabled = true; btn.textContent = '바꾸는 중…';
        try {
          await api('confirm', { method: 'POST', body: JSON.stringify({ id, mail: cb.checked, payWay: how.value }) });
          toast('확정으로 바꿨습니다.' + (cb.checked ? ' 손님께 확정 메일을 보냈습니다.' : ''));
          await load();
          for (const k of [...cache.keys()]) cache.get(k).at = 0;
          loadMonth(true);
        } catch (err) {
          if (err.code !== 'login') toast(err.code === 'bad_status' ? '이미 처리된 예약입니다.' : '바꾸지 못했습니다. 다시 시도해 주십시오.');
          btn.disabled = false; btn.textContent = '결제 확인 · 확정으로 바꾸기';
        }
      });
      w.append(t, field('받은 방법', how), mail, btn);
      return w;
    }
    // 확정 메일: 보낸 기록(시각·주소)을 보여 주고, 지금 시트의 이메일 주소로 보내거나 다시 보냅니다.
    function mailBox(b) {
      const w = document.createElement('div'); w.className = 'mailbox';
      const sent = String(b['확정 메일'] || '').split('\n').filter(Boolean);
      const h = document.createElement('div'); h.className = 'mtitle';
      h.textContent = sent.length ? '확정 메일 보냄 (' + sent.length + '번)' : '확정 메일을 아직 보내지 않았습니다';
      if (!sent.length) w.classList.add('none');
      w.append(h);
      if (sent.length) { const l = document.createElement('div'); l.className = 'mlog'; l.textContent = sent.join('\n'); w.append(l); }
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'small' + (sent.length ? '' : ' fill');
      btn.textContent = sent.length ? '다시 보내기' : '확정 메일 보내기';
      btn.addEventListener('click', async () => {
        const to = b['이메일'] || '';
        if (!to) { toast('이메일 주소가 없습니다. 위 이메일 칸을 먼저 채워 주십시오.'); return; }
        if (!window.confirm((sent.length ? '이미 ' + sent.length + '번 보냈습니다.\n' : '') + to + ' 로 확정 메일을 보낼까요?')) return;
        btn.disabled = true; btn.textContent = '보내는 중…';
        try {
          await api('mail', { method: 'POST', body: JSON.stringify({ id }) });
          toast(to + ' 로 확정 메일을 보냈습니다.');
          await load();
        } catch (err) {
          if (err.code !== 'login') toast(err.code === 'bad_email' ? '이메일 주소 형식을 확인해 주십시오.' : '보내지 못했습니다. 다시 시도해 주십시오.');
          btn.disabled = false; btn.textContent = sent.length ? '다시 보내기' : '확정 메일 보내기';
        }
      });
      w.append(btn);
      return w;
    }
    async function load() {
      const j = await api('booking?id=' + encodeURIComponent(id));
      data = j;
      render(j);
      return j;
    }
    function render(j) {
      const b = j.booking || {};
      box.textContent = '';
      const head = document.createElement('h3'); head.textContent = '예약 정보 · ' + id;
      const badge = document.createElement('span');
      const st = String(b['상태'] || '');
      badge.className = 'badge' + (st === '확인 필요' ? ' check' : /대기/.test(st) ? ' wait' : st === '확정' ? ' ok' : '');
      badge.textContent = st || '상태 없음';
      head.append(badge);
      if (b['접수 시각']) { const when = document.createElement('p'); when.className = 'when'; when.textContent = '접수 ' + b['접수 시각'] + (b['접수 경로'] ? ' · ' + b['접수 경로'] : ''); box.append(head, when); }
      const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = '항목을 누르면 고칠 수 있습니다. 저장하면 예약 시트와 캘린더 일정이 함께 바뀝니다.';
      if (!head.parentNode) box.append(head);
      box.append(hint);
      if (['결제 대기', '입금 대기', '확인 필요'].includes(st)) box.append(confirmBox(b));
      if (st === '확정') box.append(mailBox(b));
      for (const [k, type] of EDITABLE) box.append(fieldRow(k, type, b));
      const people = (j.edit && j.edit.people) || [];
      const o = { ...(j.opts || {}), padi: /^PADI/.test(String(b['코스'] || '')) };
      const ph = document.createElement('h4'); ph.textContent = '참가자 ' + people.length + '명';
      box.append(ph);
      const cards = people.map((_, i) => personCard(i, people, o));
      cards.forEach((c) => box.append(c));
      const add = document.createElement('button'); add.type = 'button'; add.className = 'small'; add.textContent = '+ 참가자 추가';
      add.addEventListener('click', () => { add.before(personCard(people.length, people, o)); });
      box.append(add);
      if (people.length) box.append(gearBox(b, people, evRef, (i) => { const c = cards[i]; c.click(); setTimeout(() => { const t = c.querySelector('.three:not([hidden])') || c.querySelector('select'); const f = t && (t.querySelector('input') || t); if (f) f.focus({ preventScroll: true }); (t || c).scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); }));
      if (j.history && j.history.length) box.append(historyBox(j.history));
      const ro = document.createElement('dl'); ro.className = 'ro';
      for (const [k, label] of RO) {
        const v = shown(k, b[k]); if (!v) continue;
        const dt = document.createElement('dt'); dt.textContent = label;
        const dd = document.createElement('dd');
        if (/^https?:\/\//.test(v)) linkify(dd, v); else dd.textContent = v;
        ro.append(dt, dd);
      }
      if (ro.children.length) { const h4 = document.createElement('h4'); h4.textContent = '접수·결제'; box.append(h4, ro); }
      if (j.cancelUrl && /^https:\/\/[\w.-]+\/act\?a=cancel&/.test(j.cancelUrl)) {
        const c = document.createElement('a'); c.className = 'open'; c.href = j.cancelUrl; c.target = '_blank'; c.rel = 'noopener'; c.textContent = ['취소', '기한 만료'].includes(String(b['상태'])) ? '예약금 환불 확인·처리 ↗' : '예약 취소·환불하기 ↗';
        box.append(c);
      }
      if (j.sheetUrl && /^https:\/\/docs\.google\.com\//.test(j.sheetUrl)) {
        const a = document.createElement('a'); a.className = 'open'; a.href = j.sheetUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '시트에서 보기 ↗';
        box.append(a);
      }
    }
    load().then((j) => { if (onLoad) onLoad(j.booking || {}); }).catch((err) => {
      p.textContent = err.code === 'not_found' ? id + ' 예약을 시트에서 찾지 못했습니다.' : '예약 정보를 불러오지 못했습니다.';
    });
    return box;
  }

  // ---------- 서랍·상세 창 (휴대폰 뒤로 가기로 닫힘) ----------
  function openOverlay(el) {
    if (!el.hidden) return;
    el.hidden = false;
    history.pushState({ overlay: el.id }, '');
  }
  function closeOverlays() {
    const open = ['drawer', 'sheet'].some((id) => !$(id).hidden);
    if (open && history.state && history.state.overlay) history.back();
    else ['drawer', 'sheet'].forEach((id) => { $(id).hidden = true; });
  }
  window.addEventListener('popstate', () => { $('drawer').hidden = true; $('sheet').hidden = true; });
  ['drawer', 'sheet'].forEach((id) => $(id).addEventListener('click', (e) => { if (e.target.id === id) closeOverlays(); }));
  $('drawerClose').addEventListener('click', closeOverlays);
  $('sheetClose').addEventListener('click', closeOverlays);
  $('menuBtn').addEventListener('click', () => { renderDrawer(); openOverlay($('drawer')); });

  // ---------- 달 이동 ----------
  function move(n) {
    const d = new Date(cur.y, cur.m + n, 1);
    cur = { y: d.getFullYear(), m: d.getMonth() };
    const t = today();
    sel = parse(t).getMonth() === cur.m && parse(t).getFullYear() === cur.y ? t : ymd(d);
    render(); loadMonth();
  }
  $('prevBtn').addEventListener('click', () => move(-1));
  $('nextBtn').addEventListener('click', () => move(1));
  $('todayBtn').addEventListener('click', () => { const t = parse(today()); sel = today(); cur = { y: t.getFullYear(), m: t.getMonth() }; render(); loadMonth(); });
  $('viewBtn').addEventListener('click', () => { view = view === 'month' ? 'list' : 'month'; LS.set('view', view); render(); });
  $('reloadBtn').addEventListener('click', () => { for (const v of cache.values()) v.at = 0; loadCalendars().then(() => loadMonth(true)); });
  // 좌우로 밀어 달 이동
  let touch = null;
  document.querySelector('main').addEventListener('touchstart', (e) => { touch = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  document.querySelector('main').addEventListener('touchend', (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.x, dy = e.changedTouches[0].clientY - touch.y;
    touch = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  }, { passive: true });
  // 앱으로 다시 돌아오면 오래된 자료를 새로 받습니다.
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !$('app').hidden) loadMonth(); });

  renderDrawer();
  start();
})();
