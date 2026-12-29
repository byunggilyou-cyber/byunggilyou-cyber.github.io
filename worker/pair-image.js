// 인스타그램 '1명 더 모집' 사진 (/pair-image/ko-2027-03-13.jpg)
// 바탕 사진(img/pair/ko.jpg)의 날짜 띠에 월·일 조각을 끼워 넣습니다. 조각은 tools/pair_tiles.py 가 만들며,
// 같은 품질·같은 재시작 간격(반 줄 = 544px)으로 저장되어 있어 압축을 풀지 않고 구간만 바꿔 끼웁니다.
const TOP = 928 / 16, ROWS = 208 / 16; // 날짜 띠 위치 (16px 줄 단위)

// JPEG를 머리글과 재시작 구간들로 나눕니다.
export function split(u8) {
  let p = 2;
  while (u8[p + 1] !== 0xda) p += 2 + (u8[p + 2] << 8) + u8[p + 3];
  p += 2 + (u8[p + 2] << 8) + u8[p + 3];
  const head = u8.subarray(0, p), segs = [];
  let s = p;
  for (let i = p; i < u8.length - 1; i++) {
    if (u8[i] !== 0xff) continue;
    const m = u8[i + 1];
    if ((m >= 0xd0 && m <= 0xd7) || m === 0xd9) {
      segs.push(u8.subarray(s, i));
      s = i + 2;
      i++;
      if (m === 0xd9) break;
    }
  }
  return { head, segs };
}
export function compose(base, month, day) {
  const b = split(base), m = split(month).segs, d = split(day).segs;
  if (m.length !== ROWS || d.length !== ROWS || b.segs.length < (TOP + ROWS) * 2) throw new Error('pair tiles');
  const segs = b.segs.slice();
  for (let r = 0; r < ROWS; r++) {
    segs[(TOP + r) * 2] = m[r];
    segs[(TOP + r) * 2 + 1] = d[r];
  }
  const out = new Uint8Array(b.head.length + segs.reduce((n, x) => n + x.length + 2, 0));
  out.set(b.head);
  let o = b.head.length;
  segs.forEach((x, i) => {
    out.set(x, o);
    o += x.length;
    out[o++] = 0xff;
    out[o++] = i === segs.length - 1 ? 0xd9 : 0xd0 + (i % 8);
  });
  return out;
}
export async function pairImage(url, env) {
  const m = url.pathname.match(/^\/pair-image\/(ko|en|ja)-(\d{4}-(\d{2})-(\d{2}))\.jpg$/);
  const day = m && new Date(m[2] + 'T00:00:00Z');
  if (!m || !env.ASSETS || isNaN(day) || day.toISOString().slice(0, 10) !== m[2]) return new Response('Not found', { status: 404 });
  const get = async (n) => {
    const r = await env.ASSETS.fetch(new URL('/img/pair/' + n + '.jpg', url));
    if (!r.ok) throw new Error('asset ' + n);
    return new Uint8Array(await r.arrayBuffer());
  };
  try {
    const [b, mo, d] = await Promise.all([get(m[1]), get(`${m[1]}-m${+m[3]}`), get(`${m[1]}-d${+m[4]}`)]);
    return new Response(compose(b, mo, d), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=86400', 'x-robots-tag': 'noindex' } });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
