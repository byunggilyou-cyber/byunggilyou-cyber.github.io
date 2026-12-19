"""한국어 페이지(html)를 번역 단위로 나누는 도구. build_lang.py가 씁니다."""
import re, json

KO = re.compile('[가-힣]')
INLINE = {'a', 'b', 'strong', 'em', 'i', 'span', 'small', 'br', 'code', 'sup', 'sub', 'abbr', 'mark', 'u', 's', 'time', 'kbd', 'wbr'}
TOK = re.compile(r'(<!--.*?-->|<[^>]+>)', re.S)
ATTR = re.compile(r'\b(alt|title|aria-label|placeholder|content|data-copy|data-q|value|label|data-chat)="([^"]*[가-힣][^"]*)"')
STR = re.compile(r"""(?<![\w$])('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)""")


def tagname(t):
    m = re.match(r'</?\s*([a-zA-Z0-9-]+)', t)
    return m.group(1).lower() if m else ''


def walk(html, fn):
    """html을 훑으며 번역할 조각마다 fn(kind, text)를 불러 바꾼 값을 받아 새 html을 돌려줍니다.
    kind: 'seg'(본문 글 조각), 'attr'(속성 값), 'str'(스크립트 속 문자열), 'json'(구조화 데이터 문자열)"""
    parts = TOK.split(html)
    out, buf = [], []
    raw = None  # script/style 안
    rawtype = ''

    def flush():
        if not buf:
            return
        s = ''.join(buf)
        buf.clear()
        if KO.search(re.sub(r'<[^>]+>', '', s)):
            m = re.match(r'^(\s*)(.*?)(\s*)$', s, re.S)
            out.append(m.group(1) + fn('seg', m.group(2)) + m.group(3))
        else:
            out.append(s)

    def attrs(t):
        return ATTR.sub(lambda m: f'{m.group(1)}="{fn("attr", m.group(2))}"', t)

    for i, p in enumerate(parts):
        if i % 2 == 0:  # 글자
            if raw:
                out.append(script_text(p, rawtype, fn) if raw == 'script' else p)
            else:
                buf.append(p)
            continue
        if p.startswith('<!--'):
            flush(); out.append(p); continue
        name = tagname(p)
        if raw:
            if p.startswith('</') and name == raw:
                raw = None
            out.append(p)
            continue
        if name in ('script', 'style') and not p.startswith('</'):
            flush()
            raw = name
            rawtype = 'json' if 'ld+json' in p else 'js'
            out.append(attrs(p))
            continue
        if name in INLINE:
            buf.append(attrs(p))
        else:
            flush()
            out.append(attrs(p))
    flush()
    return ''.join(out)


def script_text(s, typ, fn):
    if not KO.search(s):
        return s
    if typ == 'json':
        def tr(o):
            if isinstance(o, str):
                return fn('json', o) if KO.search(o) else o
            if isinstance(o, list):
                return [tr(x) for x in o]
            if isinstance(o, dict):
                return {k: tr(v) for k, v in o.items()}
            return o
        return json.dumps(tr(json.loads(s)), ensure_ascii=False)
    def one(m):
        q, body = m.group(1)[0], m.group(1)[1:-1]
        if not KO.search(body):
            return m.group(1)
        t = fn('str', body)
        if t != body and q != '`':
            t = re.sub(r'(?<!\\)' + re.escape(q), '\u2019' if q == "'" else '\u201d', t)  # 번역문의 따옴표가 문자열을 끊지 않게
        return q + t + q
    return STR.sub(one, s)
