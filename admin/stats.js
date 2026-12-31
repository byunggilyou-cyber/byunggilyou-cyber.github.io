// FLARE 방문 통계 (유님 전용). 구글 애널리틱스 기록을 1시간마다 모아 둔 자료를 /api/admin/stats 로 읽습니다.
'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('fa.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('fa.' + k, JSON.stringify(v)); } catch { /* 저장 공간 없음 */ } },
  };
  const RANGES = [['d1', '오늘'], ['d7', '7일'], ['d28', '28일'], ['d90', '90일'], ['open', '새 사이트']];
  const PREV = { d1: '어제', d7: '앞 7일', d28: '앞 28일', d90: '앞 90일' };
  const PAGES = { '/': '메인', '/about': '소개', '/tour': '다이빙 투어', '/tour-fun': '펀다이빙', '/tour-padi': 'PADI 강습', '/tour-free': '프리다이빙', '/tour-team': '팀 투어', '/price': '가격안내', '/booking': '예약하기', '/booking-form': '예약 양식', '/refund': '환불 정책', '/health': '건강 체크리스트', '/faq': 'FAQ', '/column': '칼럼 목록', '/legal': '개인정보 처리방침', '/waiver-form': '면책서류' };
  const ACTS = { click_kakao_inquiry: '카카오톡 문의', click_line_inquiry: 'LINE 문의', click_whatsapp_inquiry: 'WhatsApp 문의', chat_handoff: 'AI 상담에서 카톡·메신저로 연결', calculator_inquiry: '요금 계산기에서 문의', open_booking_form: '예약 양식 열기', booking_submit: '예약 양식 접수', chat_booking_submit: 'AI 대화로 예약 접수', chat_open: 'AI 상담 열기', chat_question: 'AI 상담에서 질문', use_calculator: '요금 계산기 사용', interact_availability_calendar: '공석 달력 누름', chat_availability: 'AI 상담에서 공석 확인', click_hotel_affiliate: '추천 숙소 링크' };
  const DEVICE = { mobile: '휴대폰', desktop: 'PC', tablet: '태블릿', 'smart tv': 'TV' };
  let countryName = (id, en) => en;
  try { const dn = new Intl.DisplayNames(['ko'], { type: 'region' }); countryName = (id, en) => { try { return /^[A-Z]{2}$/.test(id) ? dn.of(id) : '알 수 없음'; } catch { return en; } }; } catch { /* 옛 브라우저 */ }

  // 통계 숫자는 기기에 저장하지 않고, 로그인이 확인된 뒤 서버에서 받은 것만 보여 줍니다.
  let data = null, columns = LS.get('statcols', []);
  let range = LS.get('st.range', 'd7'), seg = LS.get('st.seg', 'all'), metric = 'views', sort = 'views', opened = '';

  // ---------- 도우미 ----------
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const num = (n) => Number(n || 0).toLocaleString('ko-KR');
  const pct = (a, b) => (b ? (Math.round((a / b) * 1000) / 10).toLocaleString('ko-KR') + '%' : '–');
  const dur = (s) => { s = Math.round(s); return s >= 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s + '초'; };
  const clean = (p) => (p.length > 1 ? p.replace(/(\.html)?\/*$/, '') || '/' : p);
  const md = (s) => +s.slice(4, 6) + '월 ' + +s.slice(6, 8) + '일';
  // 같은 페이지의 옛 주소(끝에 / 등)를 한 줄로 합칩니다.
  const group = (rows, keyOf, from) => { const m = new Map(); for (const r of rows || []) { const k = keyOf(r), v = r.slice(from), o = m.get(k); if (o) v.forEach((x, i) => { o[i] += x; }); else m.set(k, v.slice()); } return m; };
  const byTop = (m) => [...m].sort((a, b) => b[1][0] - a[1][0]);
  function srcName(s) {
    const [a, b = ''] = s.split(' / ');
    if (/^\(direct\)|^\(not set\)/.test(a)) return a === '(direct)' ? '주소 직접 입력·즐겨찾기·앱' : '알 수 없음';
    if (/chatgpt|openai|gemini|perplexity|claude|copilot/i.test(a) || b === 'ai-assistant') return 'AI (' + a.replace(/^www\./, '') + ')';
    if (/cpc|paid/.test(b)) return a + ' 광고';
    if (/naver/.test(a)) return /blog/.test(a) ? '네이버 블로그' : '네이버';
    if (a === 'google') return b === 'organic' ? '구글 검색' : '구글 (' + b + ')';
    if (/instagram|^ig$/.test(a)) return '인스타그램';
    if (/facebook|^fb$/.test(a)) return '페이스북';
    if (/kakao/.test(a)) return '카카오톡';
    if (/^daum/.test(a)) return '다음 검색';
    if (/yahoo/.test(a)) return '야후 검색';
    if (/bing/.test(a)) return '빙 검색';
    return a;
  }
  function pageName(p) {
    const c = columns.find((x) => x.path === p); if (c) return '칼럼: ' + c.title;
    const m = p.match(/^\/(en|ja)(\/.*)?$/);
    if (m) { const n = PAGES[m[2] && m[2] !== '/' ? m[2] : '/']; if (n) return (m[1] === 'en' ? '영어 ' : '일본어 ') + n; }
    return PAGES[p] || p;
  }
  const isCol = (p) => p.startsWith('/column-');

  // ---------- 서버 ----------
  async function api(path, opt) {
    const r = await fetch('/api/admin/' + path, { credentials: 'same-origin', headers: { accept: 'application/json', 'content-type': 'application/json' }, ...opt });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.ok === false) { const e = new Error(j.error || 'http ' + r.status); e.code = j.error || 'http'; throw e; }
    return j;
  }
  // 칼럼 제목·공개일은 홈페이지의 RSS에서 읽으므로 새 칼럼도 자동으로 나옵니다.
  async function loadColumns() {
    const x = new DOMParser().parseFromString(await (await fetch('/rss.xml')).text(), 'text/xml');
    const list = [...x.querySelectorAll('item')].map((i) => {
      const t = (n) => (i.querySelector(n) ? i.querySelector(n).textContent : '');
      return { path: clean(new URL(t('link'), location.origin).pathname), title: t('title'), at: Date.parse(t('pubDate')) || 0 };
    }).filter((c) => isCol(c.path));
    if (list.length) { columns = list; LS.set('statcols', list); }
  }
  function showLogin(msg) { $('app').hidden = true; $('login').hidden = false; $('loginMsg').textContent = msg || ''; }
  async function load() {
    if (data) { $('app').hidden = false; render(); }
    $('loading').hidden = false;
    let fail = '';
    try {
      const [j] = await Promise.all([api('stats'), loadColumns().catch(() => {})]);
      data = j.stats;
    } catch (e) {
      if (e.code === 'login') { data = null; $('main').textContent = ''; $('loading').hidden = true; return showLogin(); }
      fail = e.code === 'not_ready' || e.code === 'bad_action' ? '아직 모아 둔 통계가 없습니다. 구글 권한을 연결하면 숫자가 나타납니다.'
        : '새 통계를 불러오지 못했습니다. 위의 ⟳ 버튼으로 다시 시도해 주십시오.';
    }
    // 로그인한 이 기기로 홈페이지를 볼 때는 방문 통계에 세지 않도록 표시
    try { localStorage.setItem('fd.me', '1'); } catch { /* 저장 공간 없음 */ }
    $('loading').hidden = true; $('login').hidden = true; $('app').hidden = false;
    render(fail);
  }
  $('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('loginForm').querySelector('button'); btn.disabled = true; $('loginMsg').textContent = '';
    try { await api('login', { method: 'POST', body: JSON.stringify({ password: $('pw').value }) }); $('pw').value = ''; $('login').hidden = true; await load(); }
    catch (err) { $('loginMsg').textContent = err.code === 'wrong_password' ? '비밀번호가 맞지 않습니다.' : err.code === 'rate_limited' ? '잠시 후 다시 시도해 주십시오.' : '연결하지 못했습니다. 잠시 후 다시 시도해 주십시오.'; }
    finally { btn.disabled = false; }
  });
  $('reloadBtn').addEventListener('click', load);

  // ---------- 고르는 단추 ----------
  function buttons(box, list, cur, on) {
    box.textContent = '';
    for (const [k, t] of list) { const b = el('button', '', t); b.type = 'button'; b.setAttribute('aria-pressed', String(k === cur)); b.addEventListener('click', () => on(k)); box.append(b); }
  }

  // ---------- 막대 그래프 (하루 한 칸) ----------
  function bars(rows, unit, h = 150) {
    const NS = 'http://www.w3.org/2000/svg', W = Math.max(260, Math.min(1008, $('main').clientWidth - 32)), L = 30, B = 20, T = 8, n = rows.length;
    const s = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ch'); svg.setAttribute('viewBox', `0 0 ${W} ${h}`); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `날짜별 ${unit}. ` + rows.map((r) => md(r[0]) + ' ' + r[1]).join(', '));
    const max = Math.max(2, ...rows.map((r) => r[1])), pow = 10 ** Math.floor(Math.log10(max / 2)), step = Math.max(1, [1, 2, 5, 10].map((x) => x * pow).find((x) => x * 2 >= max) || max), top = max <= step ? step : step * 2;
    const y = (v) => T + (h - B - T) * (1 - v / top), w = (W - L) / n, bw = Math.min(24, Math.max(1, w - (w > 6 ? 2 : 1)));
    for (let v = 0; v <= top; v += step) { s('line', { x1: L, x2: W, y1: y(v), y2: y(v), stroke: '#e3e7ea' }, svg); s('text', { x: L - 5, y: y(v) + 4, 'text-anchor': 'end' }, svg).textContent = num(v); }
    const every = Math.ceil(n / Math.max(3, Math.floor((W - L) / 64)));
    rows.forEach((r, i) => {
      const cx = L + w * (i + 0.5), g = s('g', {}, svg);
      let bar = null;
      if (r[1] > 0) { const x = cx - bw / 2, yy = y(r[1]), rr = Math.min(4, bw / 2, y(0) - yy); bar = s('path', { class: 'b', d: `M${x} ${y(0)}V${yy + rr}Q${x} ${yy} ${x + rr} ${yy}H${x + bw - rr}Q${x + bw} ${yy} ${x + bw} ${yy + rr}V${y(0)}Z` }, g); }
      const hit = s('rect', { x: L + w * i, y: 0, width: w, height: h - B, fill: 'transparent' }, g);
      const on = () => { const b = hit.getBoundingClientRect(), t = $('tip'); t.textContent = `${md(r[0])} · ${unit} ${num(r[1])}`; t.hidden = false; t.style.left = Math.max(6, Math.min(innerWidth - t.offsetWidth - 6, b.left + b.width / 2 - t.offsetWidth / 2)) + 'px'; t.style.top = Math.max(6, b.top - 26) + 'px'; if (bar) bar.classList.add('on'); };
      const off = () => { $('tip').hidden = true; if (bar) bar.classList.remove('on'); };
      hit.addEventListener('pointerenter', on); hit.addEventListener('pointerdown', on); hit.addEventListener('pointerleave', off);
      if ((n - 1 - i) % every === 0) s('text', { x: Math.min(W - 16, Math.max(L + 12, cx)), y: h - 5, 'text-anchor': 'middle' }, svg).textContent = +r[0].slice(4, 6) + '/' + +r[0].slice(6, 8);
    });
    return svg;
  }
  // 기간에 맞는 날짜 목록(방문이 없던 날은 0). '오늘'은 흐름이 보이도록 최근 14일을 그립니다.
  function days() {
    const key = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');
    const end = new Date(new Date(data.at).getTime() + 9 * 36e5), n = { d1: 14, d7: 7, d28: 28, d90: 90 }[range] || Math.min(120, Math.round((Date.parse(key(end).replace(/(....)(..)(..)/, '$1-$2-$3')) - Date.parse(data.open)) / 864e5) + 1);
    return Array.from({ length: n }, (_, i) => key(new Date(end.getTime() - (n - 1 - i) * 864e5)));
  }
  const fill = (list, m) => list.map((d) => [d, m.get(d) || 0]);

  // ---------- 화면 ----------
  function diff(cur, prev) {
    if (!PREV[range] || prev == null) return '';
    return `${PREV[range]} ${num(prev)}` + (prev && range !== 'd1' ? ` (${cur >= prev ? '+' : '−'}${Math.abs(Math.round(((cur - prev) / prev) * 100))}%)` : '');
  }
  function table(heads, rows) {
    const t = el('table', 'li'), h = el('tr'), th = el('thead'), tb = el('tbody');
    heads.forEach((x) => h.append(el('th', '', x))); th.append(h); t.append(th, tb);
    rows.forEach((r) => { const tr = el('tr'); r.forEach((x) => tr.append(el('td', '', typeof x === 'number' ? num(x) : x))); tb.append(tr); });
    return t;
  }
  function section(box, title, sub) { box.append(el('h2', '', title)); if (sub) box.append(el('p', 'sub', sub)); }

  function render(fail) {
    buttons($('ranges'), RANGES, range, (k) => { range = k; LS.set('st.range', k); render(); });
    buttons($('segs'), [['all', '전체'], ['kr', '한국만']], seg, (k) => { seg = k; LS.set('st.seg', k); render(); });
    const main = $('main'); main.textContent = '';
    if (fail) main.append(el('p', 'none', fail));
    const R = data && data.ranges && data.ranges[range] && data.ranges[range][seg];
    if (!R) { if (!fail) main.append(el('p', 'none', '통계를 불러오는 중입니다.')); return; }
    const users = R.total[0], pages = group(R.pages, (r) => clean(r[0]), 1), P = R.prev;
    const colViews = [...pages].reduce((a, [p, v]) => a + (isCol(p) ? v[0] : 0), 0);

    // 1. 큰 숫자
    const tiles = el('div', 'tiles');
    for (const [k, v, d] of [['방문자', users, diff(users, P && P.total[0])], ['조회수', R.total[1], diff(R.total[1], P && P.total[1])], ['칼럼 조회수', colViews, diff(colViews, P && P.columns)], ['한 사람이 머문 시간', dur(users ? R.total[3] / users : 0), P && PREV[range] ? PREV[range] + ' ' + dur(P.total[0] ? P.total[3] / P.total[0] : 0) : '']]) {
      const t = el('div', 'tile'); t.append(el('div', 'k', k), el('div', 'v', typeof v === 'number' ? num(v) : v)); if (d) t.append(el('div', 'd', d)); tiles.append(t);
    }
    main.append(tiles);

    // 2. 방문자 대비 비율
    section(main, '방문자 중 문의·예약 비율', `방문자 ${num(users)}명 가운데 버튼을 누른 사람의 비율입니다. 한 사람이 여러 번 눌러도 1명으로 셉니다.`);
    const fn = el('div', 'funnel');
    for (const [k, t] of [['talk', '문의 버튼 누름'], ['form', '예약 양식 버튼 누름'], ['done', '예약 접수 완료']]) {
      const n = R.step[k], f = el('div', 'fr'), p = el('div', 'p', pct(n, users)), tr = el('div', 'track'), i = el('i');
      p.append(el('small', '', num(n) + '명')); i.style.width = users ? Math.min(100, (n / users) * 100) + '%' : 0; tr.append(i);
      f.append(el('div', 'n', t), p, tr);
      if (P && PREV[range]) f.append(el('div', 'd', `${PREV[range]} ${pct(P.step[k], P.total[0])} (${num(P.step[k])}명)`));
      fn.append(f);
    }
    main.append(fn);

    // 3. 날짜별
    const D = days();
    section(main, '날짜별 흐름', range === 'd1' ? '최근 14일입니다. 막대를 누르면 숫자가 나옵니다.' : '막대를 누르면 숫자가 나옵니다.');
    const pick = el('div', 'pick'), chart = el('div');
    const M = { views: ['조회수', (r) => r[2]], users: ['방문자', (r) => r[1]], cols: ['칼럼 조회수'] };
    const draw = () => {
      buttons(pick, Object.keys(M).map((k) => [k, M[k][0]]), metric, (k) => { metric = k; draw(); });
      const m = metric === 'cols' ? new Map([...group(data.colDaily[seg], (r) => r[0], 2)].map(([k, v]) => [k, v[0]])) : new Map((data.daily[seg] || []).map((r) => [r[0], M[metric][1](r)]));
      chart.textContent = ''; chart.append(bars(fill(D, m), M[metric][0]));
    };
    main.append(pick, chart); draw();

    // 4. 칼럼
    const talk = group(R.pageTalk, (r) => clean(r[0]), 1), form = group(R.pageForm, (r) => clean(r[0]), 1), S = data.ranges[range].all.search, search = group((S || []).map((r) => [clean(r[0].split('?')[0]), r[1], r[2]]), (r) => r[0], 1);
    const known = new Set(columns.map((c) => c.path));
    const list = columns.concat([...pages.keys()].filter((p) => isCol(p) && !known.has(p)).map((p) => ({ path: p, title: p, at: 0 })))
      .map((c) => { const v = pages.get(c.path) || [0, 0, 0]; return { ...c, views: v[0], users: v[1], sec: v[1] ? v[2] / v[1] : 0, talk: (talk.get(c.path) || [0])[0], form: (form.get(c.path) || [0])[0] }; });
    const SORT = { views: (a, b) => b.views - a.views || b.at - a.at, ask: (a, b) => (b.talk + b.form) - (a.talk + a.form) || b.views - a.views, sec: (a, b) => b.sec - a.sec || b.views - a.views, at: (a, b) => b.at - a.at };
    section(main, `칼럼 ${list.length}편`, '칼럼을 누르면 날짜별 조회수와 들어온 경로가 나옵니다.');
    const sp = el('div', 'pick'), ul = el('ul', 'cols');
    const drawCols = () => {
      buttons(sp, [['views', '조회수 많은 순'], ['ask', '문의·예약 순'], ['sec', '오래 읽은 순'], ['at', '최신 글']], sort, (k) => { sort = k; drawCols(); });
      const top = Math.max(1, ...list.map((c) => c.views)); ul.textContent = '';
      list.sort(SORT[sort]).forEach((c, i) => {
        const li = el('li'), b = el('button', 'crow'), mid = el('div', 't', c.title), cnt = el('div', 'c', num(c.views)), tr = el('div', 'track'), bar = el('i');
        b.type = 'button';
        const when = c.at ? new Date(c.at + 9 * 36e5) : null, bits = [];
        if (when) bits.push(`${when.getUTCMonth() + 1}월 ${when.getUTCDate()}일 공개`);
        if (c.views) bits.push('평균 ' + dur(c.sec) + ' 읽음');
        if (c.talk) bits.push(`문의 ${num(c.talk)}명 (${pct(c.talk, c.users)})`);
        if (c.form) bits.push(`예약 버튼 ${num(c.form)}명 (${pct(c.form, c.users)})`);
        mid.append(el('div', 'm', bits.join(' · '))); cnt.append(el('small', '', '조회')); bar.style.width = (c.views / top) * 100 + '%'; tr.append(bar);
        b.append(el('span', 'r', i + 1), mid, cnt, tr); li.append(b); ul.append(li);
        const open = opened === c.path; b.setAttribute('aria-expanded', String(open));
        b.addEventListener('click', () => { opened = open ? '' : c.path; drawCols(); });
        if (open) li.append(detail(c));
      });
    };
    const detail = (c) => {
      const box = el('div', 'more-in'), dl = el('dl'), add = (k, v) => dl.append(el('dt', '', k), el('dd', '', v));
      add('방문자', num(c.users) + '명');
      add('문의 버튼', `${num(c.talk)}명 (${pct(c.talk, c.users)})`);
      add('예약 버튼', `${num(c.form)}명 (${pct(c.form, c.users)})`);
      const s = search.get(c.path);
      if (S) add(seg === 'kr' ? '구글 검색(모든 나라)' : '구글 검색', s ? `결과에 ${num(s[1])}번 보임, ${num(s[0])}번 누름` : '아직 기록 없음');
      const src = byTop(group((R.colSrc || []).filter((r) => clean(r[0]) === c.path), (r) => srcName(r[1]), 2)).slice(0, 5);
      if (src.length) add('들어온 경로', src.map(([k, v]) => `${k} ${num(v[0])}`).join(', '));
      const m = new Map([...group((data.colDaily[seg] || []).filter((r) => clean(r[1]) === c.path), (r) => r[0], 2)].map(([k, v]) => [k, v[0]]));
      box.append(dl);
      if ([...m.keys()].some((d) => D.includes(d))) box.append(bars(fill(D, m), '조회수', 110));
      const a = el('a', '', '칼럼 열기'); a.href = c.path; a.target = '_blank'; a.rel = 'noopener'; box.append(a);
      return box;
    };
    main.append(sp, ul); drawCols();

    // 5. 나머지
    const two = el('div', 'two'), part = (t, sub, h, rows) => { const d = el('div'); section(d, t, sub); d.append(rows.length ? table(h, rows) : el('p', 'none', '기록이 없습니다.')); two.append(d); };
    part('어디서 왔나', '', ['경로', '방문 횟수', '비율'], byTop(group(R.src, (r) => srcName(r[0]), 1)).slice(0, 10).map(([k, v]) => [k, v[0], pct(v[0], R.total[2])]));
    part('다른 페이지', '', ['페이지', '조회수', '방문자'], byTop(pages).filter(([p]) => !isCol(p)).slice(0, 10).map(([p, v]) => [pageName(p), v[0], v[1]]));
    part('누른 버튼', '', ['버튼', '누른 횟수'], byTop(group(R.acts, (r) => ACTS[r[0]] || r[0], 2)).map(([k, v]) => [k, v[0]]));
    part(seg === 'kr' ? '기기' : '나라와 기기', '', ['구분', '방문자', '비율'], (seg === 'kr' ? [] : byTop(group(R.country, (r) => countryName(r[1], r[0]), 2)).slice(0, 7).map(([k, v]) => [k, v[0], pct(v[0], users)])).concat(byTop(group(R.device, (r) => DEVICE[r[0]] || r[0], 1)).map(([k, v]) => [k, v[0], pct(v[0], users)])));
    main.append(two);

    // 6. 읽는 법
    const note = el('div', 'note'), nl = el('ul'), at = new Date(data.at);
    for (const t of [`마지막으로 모은 시각은 ${at.toLocaleString('ko-KR', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}입니다. 1시간마다 새로 모으며, 오늘과 어제 숫자는 나중에 조금 늘 수 있습니다.`,
      '문의·예약 버튼 기록은 2026년 12월 19일부터 있습니다. 그 전 기간이 섞이면 비율이 실제보다 낮게 나옵니다.',
      '외국의 자동 접속(로봇)이 섞일 수 있어, 손님 반응은 한국만으로 보시는 편이 정확합니다.',
      '이 화면에 로그인한 기기로 홈페이지를 보면 통계에 세지 않습니다.',
      '구글 검색 기록은 2~3일 늦게 들어옵니다.']) nl.append(el('li', '', t));
    note.append(nl); main.append(note);
  }
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (data && !$('app').hidden) render(); }, 200); });
  addEventListener('scroll', () => { $('tip').hidden = true; }, { passive: true });
  load();
})();
