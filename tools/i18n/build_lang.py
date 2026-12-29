"""영어·일본어 페이지 만들기.

tools/build.py가 한국어 페이지를 만든 뒤 마지막에 이 파일을 실행합니다.
- 완성된 한국어 html을 조각으로 나눠(segs.py) 번역표 tools/i18n/<언어>.json 으로 바꿉니다.
- 결과는 /en/, /ja/ 폴더에 저장합니다. 주소는 flaredive.com/en/about 처럼 됩니다.
- 한국어 문장이 바뀌거나 새로 생기면 번역표에 없는 조각이 tools/i18n/missing-<언어>.txt 에 적힙니다.
  그 조각은 한국어 그대로 나가므로, 번역을 번역표에 넣고 다시 빌드하십시오.
- 칼럼은 번역하지 않습니다.
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.dirname(HERE))
import segs
from segs import walk, KO
import seo

WA = 'https://wa.me/818022206583'
LANGS = {
    'en': {'locale': 'en_US', 'contact': WA, 'contact_cls': 'wa', 'site_name': 'FLARE DIVE Okinawa'},
    'ja': {'locale': 'ja_JP', 'contact': seo.LINE_URL, 'contact_cls': 'ln', 'site_name': 'FLARE DIVE 沖縄'},
}
SKIP = {'column.html', 'column-kerama.html'}


def skipped(fn):
    return fn in SKIP or fn.startswith('column')  # 칼럼은 번역하지 않음

LABEL = {'ko': '한국어', 'en': 'English', 'ja': '日本語'}
ICON_WA = ('<svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>')
ICON_LINE = '<svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 4 3.5 7.3 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5 1.1-.5 5.9-3.5 8-5.9C21.4 14.3 22 12.7 22 11c0-4.4-4.5-8-10-8z"/></svg>'
KAKAO_SVG = re.compile(r'<svg class="kico"[^>]*>.*?</svg>', re.S)


def path_of(fn):
    return seo.PAGES[fn][0]


def lang_path(lang, fn):
    p = path_of(fn)
    if lang == 'ko':
        return p
    return f'/{lang}/' if p == '/' else f'/{lang}{p}'


def switcher(fn, cur):
    # 칼럼처럼 번역하지 않는 페이지는 그 언어의 첫 화면으로
    to = lambda l: lang_path(l, fn) if l == cur or not skipped(fn) else lang_path(l, 'index.html')
    links = ''.join(f'<a href="{to(l)}" hreflang="{l}" lang="{l}"' + (' aria-current="true"' if l == cur else '') + f'>{LABEL[l]}</a>'
                    for l in ['ko'] + list(LANGS))
    return f'<div class="lsw" aria-label="Language">{links}</div>'


def alternates(fn):
    if skipped(fn) or fn in seo.NOINDEX_ALWAYS or fn == '404.html':
        return ''
    t = [f'<link rel="alternate" hreflang="ko" href="{seo.SITE}{lang_path("ko", fn)}">']
    t += [f'<link rel="alternate" hreflang="{l}" href="{seo.SITE}{lang_path(l, fn)}">' for l in LANGS]
    t.append(f'<link rel="alternate" hreflang="x-default" href="{seo.SITE}{lang_path("ko", fn)}">')
    return '\n'.join(t) + '\n'


def add_common(html, fn, lang):
    """언어 바꾸기 버튼과 hreflang (모든 언어 공통)."""
    html = html.replace('</nav>', '</nav>' + switcher(fn, lang), 1)
    html = html.replace('<link rel="canonical"', alternates(fn) + '<link rel="canonical"', 1)
    return html


def localize(html, fn, lang, conf):
    pages = {v[0]: f for f, v in seo.PAGES.items()}
    def href(m):
        attr, p, frag = m.group(1), m.group(2), m.group(3) or ''
        f = pages.get(p)
        if f is None or skipped(f):
            return m.group(0)
        return f'{attr}="{lang_path(lang, f)}{frag}"'
    html = re.sub(r'(href)="(/[a-z0-9-]*)(#[^"]*)?"', href, html)
    # 검색엔진용 주소(canonical, og:url, 구조화 데이터)
    def absu(m):
        p, frag = m.group(2), m.group(3) or ''
        f = pages.get(p)
        if f is None or skipped(f):
            return m.group(0)
        return f'{m.group(1)}{seo.SITE}{lang_path(lang, f)}{frag}"'
    html = re.sub(r'(<link rel="canonical" href="|<meta property="og:url" content="|"(?:item|url)": ")' + re.escape(seo.SITE) + r'(/[a-z0-9-]*)(#[^"]*)?"', absu, html)
    html = html.replace('<html lang="ko">', f'<html lang="{lang}">', 1)
    html = html.replace('content="ko_KR"', f'content="{conf["locale"]}"')
    # 연락 버튼: 카카오톡 → WhatsApp(영어) / LINE(일본어)
    icon = ICON_WA if conf['contact_cls'] == 'wa' else ICON_LINE
    html = html.replace(seo.KAKAO, conf['contact']).replace('https://pf.kakao.com/_zFlZd', conf['contact'])
    html = KAKAO_SVG.sub(icon, html)
    html = html.replace('btn kakao', f'btn kakao {conf["contact_cls"]}').replace('cbtn k"', f'cbtn k {conf["contact_cls"]}"')
    return html


def translate(html, table, missing):
    # 짝꿍 모집일은 한국어 강습 손님용이라 영어·일본어판에서는 비우고, post_re가 그 언어 안내로 채움
    html = re.sub(r'<div id="pair-days">.*?</script>', '<div id="pair-days"></div></div>', html, flags=re.S)
    strings, code = table['strings'], table['code']
    def fn(kind, s):
        if s in code:
            for a, b in code[s]:
                s = s.replace(a, b)
            return s
        if s in strings:
            return strings[s]
        missing.setdefault(s, kind)
        return s
    return walk(html, fn)


def post(html, table):
    """스크립트 속 템플릿 문장처럼 조각으로 못 나눈 부분: 번역표의 post 목록으로 그대로 바꿈(주소 바꾼 뒤)."""
    for a, b in table.get('post', []):
        html = html.replace(a, b)
    # 블록 통째 교체(예: 후기 목록을 그 언어로 쓴 구글 리뷰로): [정규식, 바꿀 html]
    for a, b in table.get('post_re', []):
        html = re.sub(a, lambda m: b, html, flags=re.S)
    return html


KAKAO_URL = 'https://pf.kakao.com/_zFlZd/chat'
KICO_RE = re.compile(r"var KICO = '<svg.*?</svg>';", re.S)


def localize_js(lang, conf, table):
    """chat.js·avail.js를 언어별로 만들어 /<lang>/chat.js 등에 저장. 남은 한국어는 missing 목록에 넣음."""
    icon = ICON_WA if conf['contact_cls'] == 'wa' else ICON_LINE
    left = {}
    for name, subs in table.get('js', {}).items():
        s = open(os.path.join(ROOT, name), encoding='utf-8').read()
        for a, b in subs:
            if a not in s:
                left[f'js:{name}'] = a
            s = s.replace(a, b)
        s = s.replace(KAKAO_URL, conf['contact'])
        s = KICO_RE.sub(lambda m: "var KICO = '" + icon.replace(' class="kico"', '') + "';", s)
        s = KAKAO_SVG.sub(icon, s)
        open(os.path.join(ROOT, lang, name), 'w', encoding='utf-8').write(s)
    return left


def main(saved):
    """saved: build.py가 만든 파일 목록."""
    files = [f for f in saved if f in seo.PAGES and not skipped(f)]
    # 한국어 페이지에도 언어 버튼과 hreflang
    for f in saved:
        p = os.path.join(ROOT, f)
        h = open(p, encoding='utf-8').read()
        if 'class="lsw"' not in h:
            open(p, 'w', encoding='utf-8').write(add_common(h, f, 'ko'))
    out = {}
    for lang, conf in LANGS.items():
        table = json.load(open(os.path.join(HERE, f'{lang}.json'), encoding='utf-8'))
        missing = {}
        os.makedirs(os.path.join(ROOT, lang), exist_ok=True)
        for f in files:
            h = open(os.path.join(ROOT, f), encoding='utf-8').read()
            h = h.replace('class="lsw"', 'class="lsw-old"')  # 한국어용 버튼은 아래에서 다시 만듦
            h = re.sub(r'<div class="lsw-old".*?</div>', '', h, flags=re.S)
            h = re.sub(r'(<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n)+', '', h)
            h = translate(h, table, missing)
            h = localize(h, f, lang, conf)
            h = post(h, table)
            h = add_common(h, f, lang)
            for name in table.get('js', {}):
                h = h.replace(f'src="/{name}"', f'src="/{lang}/{name}"')
            open(os.path.join(ROOT, lang, f), 'w', encoding='utf-8').write(h)
        for k, a in localize_js(lang, conf, table).items():
            missing[a] = k
        mp = os.path.join(HERE, f'missing-{lang}.txt')
        if missing:
            open(mp, 'w', encoding='utf-8').write(''.join(f'[{k}] {s}\n---\n' for s, k in missing.items()))
            print(f'[{lang}] 번역표에 없는 조각 {len(missing)}개 → {mp}')
        elif os.path.exists(mp):
            os.remove(mp)
        out[lang] = [f for f in files if f not in seo.NOINDEX_ALWAYS and f != '404.html']
    return out


if __name__ == '__main__':
    main([f for f in os.listdir(ROOT) if f.endswith('.html')])
