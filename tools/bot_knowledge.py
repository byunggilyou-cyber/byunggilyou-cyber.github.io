"""상담봇 자료 만들기: 홈페이지 각 페이지의 본문 글자를 모아 worker/knowledge.js로 저장합니다.
홈페이지 내용(가격·규정·FAQ)을 바꾼 뒤에는 이 스크립트를 다시 실행해 주십시오.
    python3 tools/bot_knowledge.py
"""
import json, os, re, subprocess
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = [  # (파일, 페이지 이름) 상담봇이 링크로 안내하는 순서
    ('index.html', '메인'), ('price.html', '가격안내'), ('booking.html', '예약하기'),
    ('tour.html', '다이빙 투어'), ('tour-fun.html', '펀다이빙'), ('tour-padi.html', 'PADI 라이센스 강습'),
    ('tour-free.html', '프리다이빙'), ('tour-team.html', '팀 투어'), ('about.html', '강사 소개'),
    ('refund.html', '환불 정책'), ('health.html', '다이버 건강 체크리스트'),
    ('waiver-form.html', '면책서류 작성'), ('column-kerama.html', '칼럼: 케라마'),
]
BLOCK = {'p', 'div', 'section', 'li', 'tr', 'h1', 'h2', 'h3', 'h4', 'details', 'summary', 'br', 'table', 'ul', 'ol', 'dt', 'dd', 'figcaption'}
SKIP = {'script', 'style', 'svg', 'noscript', 'template'}


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.out, self.skip, self.inmain = [], 0, False

    def handle_starttag(self, tag, attrs):
        if tag == 'main':
            self.inmain = True
        if tag in SKIP:
            self.skip += 1
        if not self.inmain:
            return
        if tag in ('td', 'th'):
            self.out.append(' | ')
        elif tag == 'li':
            self.out.append('\n- ')
        elif tag in ('h1', 'h2', 'h3'):
            self.out.append('\n\n## ')
        elif tag in BLOCK:
            self.out.append('\n')
        else:
            self.out.append(' ')

    def handle_endtag(self, tag):
        if tag in SKIP:
            self.skip -= 1
        if tag == 'main':
            self.inmain = False
        if self.inmain:
            self.out.append('\n' if tag in BLOCK else ' ')

    def handle_data(self, data):
        if self.inmain and not self.skip:
            self.out.append(data)

    def text(self):
        t = ''.join(self.out)
        t = re.sub(r'[ \t ]+', ' ', t)
        t = re.sub(r' *\n *', '\n', t)
        t = re.sub(r'\n(\| )+', '\n', t)
        t = re.sub(r'\n{3,}', '\n\n', t)
        return t.strip()


def page_text(path):
    p = Text()
    p.feed(open(os.path.join(ROOT, path), encoding='utf-8').read())
    return p.text()


def faq_text():
    js = "global.window={};require(%s);console.log(JSON.stringify(window.FAQ))" % json.dumps(os.path.join(ROOT, 'faq-data.js'))
    groups = json.loads(subprocess.check_output(['node', '-e', js]))
    lines = []
    for name, items in groups:
        lines.append(f'\n## {name}')
        for q, a, *_ in items:
            lines.append(f'Q. {q}\nA. {a}')
    return '\n'.join(lines).strip()


def main():
    parts = []
    for path, name in PAGES:
        if os.path.exists(os.path.join(ROOT, path)):
            parts.append(f'=== 페이지: {name} ({path}) ===\n{page_text(path)}')
    parts.append(f'=== 페이지: 자주 묻는 질문 (faq.html) ===\n{faq_text()}')
    kb = '\n\n'.join(parts)
    out = os.path.join(ROOT, 'worker', 'knowledge.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('// 자동 생성 파일입니다. 직접 고치지 말고 tools/bot_knowledge.py 를 다시 실행하십시오.\n')
        f.write('export const KNOWLEDGE = ' + json.dumps(kb, ensure_ascii=False) + ';\n')
    print(f'{out}: {len(kb)}자')


if __name__ == '__main__':
    main()
