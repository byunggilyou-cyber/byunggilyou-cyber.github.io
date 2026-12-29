"""인스타그램 '1명 더 모집' 사진 조각 만들기 (한 번만 실행, 결과는 img/pair/).

worker/pair-image.js 가 바탕(<언어>.jpg)에 월(<언어>-m3.jpg)·일(<언어>-d13.jpg) 조각을 끼워 날짜별 사진을 만듭니다.
모든 조각은 같은 품질·같은 재시작 간격(34 MCU = 544px)으로 저장해야 끼울 수 있습니다.
필요: playwright(chromium), Pillow, 글꼴 폴더(@fontsource/noto-sans-kr, noto-sans-jp 를 푼 곳)
실행: python3 tools/pair_tiles.py <KR 글꼴 폴더> <JP 글꼴 폴더>
"""
import io, os, sys, subprocess, json, tempfile
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'img', 'pair')
W, H, BY, BH = 1088, 1360, 928, 208   # 날짜 띠 위치와 높이 (모두 16의 배수)
MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
TXT = {
 'ko': ('함께할 1명을 모집합니다', '시작일', '2일 과정 · 1인 ¥65,000 · 한국어 강습', lambda m: f'{m}월', lambda d: f'{d}일'),
 'en': ('One more student wanted', 'Starts', '2 days · ¥65,000 per person · in English', lambda m: MON[m-1], str),
 'ja': ('あと1名様を募集します', '開始日', '2日間 · お一人¥65,000 · 日本語講習', lambda m: f'{m}月', lambda d: f'{d}日'),
}
def main(kr, jp):
    os.makedirs(OUT, exist_ok=True)
    tmp = tempfile.mkdtemp()
    jobs = []
    photo = 'file://' + os.path.join(ROOT, 'img', 'okinawa-coral-reef-diver.jpg')
    for l, (title, lab, foot, fm, fd) in TXT.items():
        css = ''.join(f'<link rel="stylesheet" href="file://{os.path.join(jp if l=="ja" else kr, w)}.css">' for w in ('500', '700', '900'))
        fam = 'Noto Sans JP' if l == 'ja' else 'Noto Sans KR'
        head = f'<html lang="{l}"><meta charset="utf-8">{css}<style>*{{margin:0;box-sizing:border-box}}body{{background:#1c244b;color:#fff;font-family:"{fam}";overflow:hidden}}'
        jobs.append((f'{l}', W, H, head + f'''.p{{height:640px;background:url({photo}) 0 40%/cover}}.b{{height:8px;background:#54C4D0}}
.e{{padding:44px 64px 0;font-weight:700;font-size:34px;color:#54C4D0;letter-spacing:1px}}h1{{padding:10px 64px 0;font-weight:900;font-size:{78 if l!='en' else 70}px;line-height:1.25;letter-spacing:-1px;white-space:nowrap}}
.l{{position:absolute;left:64px;top:{BY-62}px;font-size:36px;font-weight:500;color:#cfd6ee}}.f{{position:absolute;left:64px;top:{BY+BH+40}px;font-size:40px;font-weight:700}}
.s{{position:absolute;left:64px;right:64px;top:{H-116}px;border-top:2px solid #46507f;padding-top:22px;font-size:34px;font-weight:700;display:flex;justify-content:space-between;color:#cfd6ee}}</style>
<div class="p"></div><div class="b"></div><div class="e">OKINAWA · PADI OPEN WATER</div><h1>{title}</h1><div class="l">{lab}</div><div class="f">{foot}</div><div class="s"><span>FLARE DIVE</span><span>flaredive.com</span></div>'''))
        half = head + f'body{{width:544px;height:{BH}px;font-weight:900;font-size:176px;line-height:{BH-8}px;white-space:nowrap;color:#54C4D0;letter-spacing:-3px}}</style>'
        for m in range(1, 13): jobs.append((f'{l}-m{m}', 544, BH, half + f'<div style="padding-left:58px;text-align:left">{fm(m)}</div>'))
        for d in range(1, 32): jobs.append((f'{l}-d{d}', 544, BH, half + f'<div style="padding-left:0;text-align:left">{fd(d)}</div>'))
    spec = []
    for n, w, h, html in jobs:
        p = os.path.join(tmp, n + '.html'); open(p, 'w', encoding='utf-8').write(html); spec.append([p, os.path.join(tmp, n + '.png'), w, h])
    js = '''const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
for(const [f,o,w,h] of JSON.parse(require('fs').readFileSync(process.argv[2]))){await p.setViewportSize({width:w,height:h});await p.goto('file://'+f);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:o});}await b.close();})();'''
    sj, jj = os.path.join(tmp, 'r.cjs'), os.path.join(tmp, 's.json')
    open(sj, 'w').write(js); json.dump(spec, open(jj, 'w'))
    subprocess.run(['node', sj, jj], check=True)
    for (n, w, h, _), (_, png, _, _) in zip(jobs, spec):
        im = Image.open(png).convert('RGB'); assert im.size == (w, h)
        im.save(os.path.join(OUT, n + '.jpg'), 'JPEG', quality=88, subsampling='4:2:0', optimize=False, progressive=False, restart_marker_blocks=34)
if __name__ == '__main__': main(*sys.argv[1:3])
