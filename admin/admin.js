// FLARE 예약 관리 앱 (유님 전용, 1단계: 보기만)
// 자료는 샵 구글 계정의 캘린더·예약 시트에서 홈페이지 서버(/api/admin/...)를 거쳐 읽습니다. 여기서는 아무것도 바꾸지 않습니다.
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
  let sel = today();
  let cur = { y: parse(sel).getFullYear(), m: parse(sel).getMonth() };
  const cache = new Map(); // 'YYYY-MM' → { at, events }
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
    try { await api('me'); } catch (err) {
      if (err.code === 'login') return;
      if (err.code === 'not_configured') return showLogin('비밀번호가 아직 설정되지 않았습니다. Cloudflare에 ADMIN_PASSWORD를 넣어 주십시오.');
      toast('서버에 연결하지 못했습니다.');
    }
    $('login').hidden = true; $('app').hidden = false;
    render();
    loadCalendars();
  }

  // ---------- 캘린더 목록 ----------
  async function loadCalendars() {
    busy(1);
    try {
      const j = await api('calendars');
      cals = j.calendars || [];
      LS.set('cals', cals);
      if (!chosen) {
        on = new Set(cals.filter((c) => groupOf(c) !== 'etc').map((c) => c.id));
        LS.set('on', [...on]); chosen = true;
      }
      renderDrawer();
      cache.clear();
      await loadMonth(true);
    } catch (err) {
      if (err.code !== 'login') toast('캘린더 목록을 불러오지 못했습니다. ⟳ 버튼으로 다시 시도해 주십시오.');
    } finally { busy(-1); }
  }
  function calOf(id) { return cals.find((c) => c.id === id) || { id, name: '(알 수 없는 캘린더)', color: '#999' }; }

  function renderDrawer() {
    const box = $('calList');
    box.textContent = '';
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
  async function loadMonth(force) {
    const { y, m } = cur, key = monthKey(y, m);
    const hit = cache.get(key);
    if (hit && !force && Date.now() - hit.at < FRESH_MS) return;
    if (!cals.length) return;
    const { from, to } = gridRange(y, m);
    busy(1);
    try {
      const ids = cals.map((c) => c.id).join(',');
      const j = await api(`events?from=${from}&to=${to}&cals=${encodeURIComponent(ids)}`);
      cache.set(key, { at: Date.now(), events: (j.events || []).map(norm) });
      if (key === monthKey(cur.y, cur.m)) render();
    } catch (err) {
      if (err.code !== 'login') toast('일정을 불러오지 못했습니다. ⟳ 버튼으로 다시 시도해 주십시오.');
    } finally { busy(-1); }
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
    const hit = cache.get(monthKey(cur.y, cur.m));
    const map = new Map();
    if (!hit) return map;
    for (const ev of hit.events) {
      if (!on.has(ev.cal)) continue;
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
        c.style.background = calOf(ev.cal).color || '#54C4D0';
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
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ev';
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = c.color || '#54C4D0';
    const txt = document.createElement('span');
    const t = document.createElement('div'); t.className = 't'; t.textContent = ev.title || '(제목 없음)';
    const s = document.createElement('div'); s.className = 's';
    s.textContent = c.name + ' · ' + ev.time + (ev.days.length > 1 ? ` (${ev.days.indexOf(day) + 1}/${ev.days.length}일)` : '');
    txt.append(t, s); b.append(dot, txt);
    b.addEventListener('click', () => openDetail(ev));
    return b;
  }

  // ---------- 일정 상세 ----------
  function linkify(el, text) {
    for (const part of String(text).split(URL_RE)) {
      if (/^https?:\/\//.test(part)) { const a = document.createElement('a'); a.href = part; a.target = '_blank'; a.rel = 'noopener'; a.textContent = part; el.append(a); }
      else if (part) el.append(document.createTextNode(part));
    }
  }
  function openDetail(ev) {
    const c = calOf(ev.cal), body = $('sheetBody');
    body.textContent = '';
    const h = document.createElement('h2'); h.className = 'd-title'; h.textContent = ev.title || '(제목 없음)';
    const when = document.createElement('div'); when.className = 'd-meta';
    const first = ev.days[0], last = ev.days[ev.days.length - 1];
    when.textContent = ev.all ? (first === last ? md(first) + ' · 종일' : `${md(first)} – ${md(last)} (${ev.days.length}일)`) : `${md(first)} ${ev.time}`;
    const cal = document.createElement('div'); cal.className = 'd-meta';
    const dot = document.createElement('span'); dot.className = 'dot'; dot.style.background = c.color || '#54C4D0';
    cal.append(dot, document.createTextNode(c.name));
    body.append(h, when, cal);
    if (ev.loc) { const l = document.createElement('div'); l.className = 'd-meta'; l.textContent = '장소 ' + ev.loc; body.append(l); }
    const id = ((ev.title + '\n' + ev.desc).match(BOOK_RE) || [])[0];
    if (id) body.append(bookingBox(id));
    if (ev.desc) { const d = document.createElement('div'); d.className = 'd-desc'; linkify(d, ev.desc); body.append(d); }
    openOverlay($('sheet'));
  }
  const SHOW = ['예약번호', '코스', '시작일', '일수', '인원', '대표자', '전화', '이메일', '참가자', '렌탈', '숙소', '건강 확인', '확인 사유', '요청 사항', '예약금', '결제 시각', '접수 경로', '접수 시각'];
  function bookingBox(id) {
    const box = document.createElement('div'); box.className = 'bk';
    const h = document.createElement('h3'); h.textContent = '예약 시트';
    const p = document.createElement('p'); p.className = 'empty'; p.textContent = id + ' 불러오는 중입니다.';
    box.append(h, p);
    api('booking?id=' + encodeURIComponent(id)).then((j) => {
      const b = j.booking || {};
      p.remove();
      const badge = document.createElement('span');
      const st = String(b['상태'] || '');
      badge.className = 'badge' + (st === '확인 필요' ? ' check' : /대기/.test(st) ? ' wait' : st === '확정' ? ' ok' : '');
      badge.textContent = st || '상태 없음';
      h.append(badge);
      const dl = document.createElement('dl');
      for (const k of SHOW) {
        const v = b[k];
        if (v === '' || v == null) continue;
        const dt = document.createElement('dt'); dt.textContent = k;
        const dd = document.createElement('dd');
        if (k === '전화') { const a = document.createElement('a'); a.href = 'tel:' + String(v).replace(/[^\d+]/g, ''); a.textContent = v; dd.append(a); }
        else if (k === '이메일') { const a = document.createElement('a'); a.href = 'mailto:' + v; a.textContent = v; dd.append(a); }
        else dd.textContent = typeof v === 'number' && k === '예약금' ? v.toLocaleString('ko-KR') : String(v);
        dl.append(dt, dd);
      }
      box.append(dl);
      if (j.sheetUrl && /^https:\/\/docs\.google\.com\//.test(j.sheetUrl)) {
        const a = document.createElement('a'); a.className = 'open'; a.href = j.sheetUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '시트에서 보기 ↗';
        box.append(a);
      }
    }).catch((err) => {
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
  $('reloadBtn').addEventListener('click', () => { cache.clear(); loadCalendars(); });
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
