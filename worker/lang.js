// 기기 언어에 맞춘 첫 화면 (2026-12-28 유님)
// - 밖에서 한국어 주소로 들어온 손님만, 같은 내용의 영어(/en/)·일본어(/ja/) 페이지로 보냅니다.
// - 손님이 언어 메뉴를 누르면 그 언어를 쿠키(fd_lang)에 1년 동안 기억하고, 기기 언어보다 먼저 따릅니다.
// - 검색 로봇·링크 미리보기 로봇, 사이트 안에서의 이동, 칼럼(한국어만 있음), 메일의 예약 확인 링크(?id=)는 보내지 않습니다.
// - 영어·일본어 주소로 직접 들어온 손님은 그 페이지를 그대로 봅니다.
const COOKIE = 'fd_lang';
const BOT = /bot|crawl|spider|slurp|scrap|preview|yeti|daumoa|facebookexternalhit|facebookcatalog|meta-external|google-|googleother|chrome-lighthouse|mediapartners|whatsapp\/|chatgpt-user|perplexity|claude-|bingpreview|embedly|iframely/i;

// Accept-Language 를 선호 순서대로. 첫 언어가 한국어·일본어면 그 언어, 그 밖에는 영어.
// 첫 언어가 달라도 목록에 한국어가 있으면(기기를 영어로 쓰는 한국 손님) 한국어로 둡니다.
export function deviceLang(header) {
  const list = (header || '').split(',').map((x, i) => {
    const [tag, ...params] = x.trim().toLowerCase().split(';');
    const q = params.map((p) => p.trim().match(/^q=([\d.]+)$/)).find(Boolean);
    return { tag: tag.trim().split('-')[0], q: q ? Number(q[1]) : 1, i };
  }).filter((x) => /^[a-z]{2,3}$/.test(x.tag) && x.q > 0).sort((a, b) => b.q - a.q || a.i - b.i).map((x) => x.tag);
  if (!list.length) return null; // 언어를 알 수 없으면 그대로 둡니다.
  if (list[0] === 'ja') return 'ja';
  return list.includes('ko') ? 'ko' : 'en';
}

// 주소의 언어. 번역이 없는 주소(칼럼·관리 앱·파일)는 null.
function pathLang(path, translated) {
  const m = path.match(/^\/(en|ja)(\/.*)$/);
  const rest = m ? m[2] : path;
  return rest === '/' || translated.has(rest) ? (m ? m[1] : 'ko') : null;
}

// 돌려주는 값: { to } 이동할 주소, { cookie } 기억할 언어 쿠키, { vary } 언어에 따라 달라지는 주소인지
export function pickLang(request, url, translated) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return {};
  const here = pathLang(url.pathname, translated);
  if (!here) return {};
  const h = request.headers;
  const vary = here === 'ko';
  let from = null;
  try { from = new URL(h.get('referer')); } catch { /* 밖에서 온 손님 */ }
  if ((from && from.host === url.host) || h.get('sec-fetch-site') === 'same-origin') {
    // 사이트 안에서 언어가 바뀌는 이동은 언어 메뉴를 누른 경우뿐입니다. 한국어만 있는 칼럼에서 넘어온 것도 같습니다.
    const m = from && from.pathname.match(/^\/(en|ja)\//);
    const was = from && (m ? m[1] : 'ko');
    return was && was !== here ? { vary, cookie: `${COOKIE}=${here}; Path=/; Max-Age=31536000; Secure; SameSite=Lax` } : { vary };
  }
  if (!vary || url.searchParams.has('id') || BOT.test(h.get('user-agent') || '')) return { vary };
  const saved = (h.get('cookie') || '').match(/(?:^|;\s*)fd_lang=(ko|en|ja)(?:;|$)/);
  const want = saved ? saved[1] : deviceLang(h.get('accept-language'));
  return want && want !== 'ko' ? { vary, to: `/${want}${url.pathname}${url.search}` } : { vary };
}
