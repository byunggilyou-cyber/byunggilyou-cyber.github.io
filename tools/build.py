import re,json,subprocess
import os,sys
S=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
sys.path.insert(0,S)
from seo import *
import seo
# 사진 파일 이름: 검색용 영문 키워드 (예: kerama1 → okinawa-kerama-islands-diving-1.jpg)
SPN={'kerama': 'okinawa-kerama-islands-diving', 'manza': 'okinawa-manza-diving', 'motobu': 'okinawa-motobu-diving', 'nakijin': 'okinawa-nakijin-diving', 'emmons': 'okinawa-uss-emmons-wreck-diving', 'hedo': 'okinawa-cape-hedo-diving'}
def sp(ph):
    m=re.match(r'([a-z]+)(\d+)$',ph); return f'{SPN[m[1]]}-{m[2]}.jpg'
from faq_data import FAQ,TOP as FAQ_TOP
css=open(S+'old.css').read()
css=re.sub(r'^/\*.*?\*/\n','',css,flags=re.S)
css='\n'.join(l for l in css.splitlines() if not re.match(r'^\.(progs|pg|chat|msg|cbox)\b',l) and 'progs{grid' not in l)
css='''/* VOICE everyday travel; polite adult tone carried over from the current flaredive.com
   IDEA the current site, simplified: home = price, areas, instructor, booking
   PICTURE one reef photo up top; area photos open in a gallery
   COLOUR white ground, logo teal #54c4d0 point, navy #1c244b headings, body #333
   TYPE Noto Sans KR
   LAYOUT home in six blocks; details live on menu pages */
'''+css+'''
.ptab{width:100%;border-collapse:collapse;font-size:16px}
.ptab th{text-align:left;font-weight:500;color:var(--mute);font-size:14px;padding:8px 12px;border-bottom:2px solid var(--navy)}
.ptab td{padding:14px 12px;border-bottom:1px solid var(--line);vertical-align:top}
.ptab td.y,.ptab th.y{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.ptab td.y{font-weight:700;color:var(--navy);font-size:18px}
.ptab tr.hl td{background:var(--pane)}
.ptab tr.hl td:first-child{box-shadow:inset 3px 0 0 var(--teal)}
.ptab .s{display:block;font-size:13px;color:var(--teal-d);font-weight:500}
.ptab .c{font-size:14px;color:#555}
.pfoot{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 20px;margin-top:14px;font-size:15px;color:#555}
.pfoot a{color:var(--teal-d);font-weight:500}
@media(max-width:600px){.ptab th.n,.ptab td.n{display:none}.ptab td{padding:12px 8px}.ptab th{padding:8px}}
.ptab .m{display:none;font-size:13px;color:#555;font-weight:400;margin-top:2px}
@media(max-width:600px){.ptab .m{display:block}}
.incl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:16px}
.incl>div{border:1px solid var(--line);border-radius:8px;padding:14px 16px}
.incl b{color:var(--navy);display:block;margin-bottom:6px}
.incl ul{margin:0;padding-left:18px;font-size:15px;display:grid;gap:2px}
@media(max-width:600px){.incl{grid-template-columns:minmax(0,1fr)}}
.mbar{display:none}
.mb-ai{background:var(--navy);color:#fff;border:0;font:inherit;font-weight:700;cursor:pointer}
@media(max-width:760px){.fc-launch{display:none!important}}
.cbox{background:var(--pane,#f2f9fa);border-top:1px solid var(--line);padding:28px 0}
.cbox .wrap{padding-left:20px;padding-right:20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px 28px}
.cbox h2{font-size:20px;margin:0 0 4px}.cbox p{margin:0;font-size:14.5px;color:#555}
.cbtns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.cbtn{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border-radius:8px;border:1px solid var(--line);background:#fff;color:var(--ink,#333);font:inherit;font-size:14px;font-weight:600;text-decoration:none;cursor:pointer}
.cbtn:hover{border-color:var(--teal)}.cbtn.k{background:#FEE500;border-color:#FEE500;color:#191919}.cbtn.l{background:#06C755;border-color:#06C755;color:#fff}.cbtn.ai{background:var(--navy);border-color:var(--navy);color:#fff}
footer .cbtns a{margin:0}
@media(max-width:760px){.mbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;position:fixed;left:0;right:0;bottom:0;z-index:50;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line);box-shadow:0 -2px 10px rgba(0,0,0,.06)}.mbar .btn{width:100%;justify-content:center;text-align:center}body{padding-bottom:72px}}
.steps{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;counter-reset:st}
.steps li{background:#fff;border:1px solid var(--line);border-radius:8px;padding:12px 14px;font-size:15px;counter-increment:st}
.steps li::before{content:counter(st);display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--teal);color:#0a112d;font-weight:700;font-size:14px;margin-right:8px}
.steps b{color:var(--navy);font-weight:500}
@media(max-width:820px){.steps{grid-template-columns:minmax(0,1fr)}}
.bsum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,48px)}
@media(max-width:820px){.bsum{grid-template-columns:minmax(0,1fr)}}
.bksteps p{margin-top:6px;font-size:14px;color:#555}
.bkchk{list-style:none;margin:16px 0 0;padding:0;border-top:1px solid var(--line)}
.bkchk li{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:4px 20px;align-items:center;padding:14px 4px;border-bottom:1px solid var(--line);scroll-margin-top:80px}
.bkchk h3{font-size:16px;margin:0}.bkchk p{margin:0;font-size:15px;color:#555}
.bkchk .go a{color:var(--teal-d);font-weight:500;font-size:15px;display:inline-block;padding:6px 0}
@media(max-width:820px){.bkchk li{grid-template-columns:minmax(0,1fr)}}
.fold{border:1px solid var(--line);border-radius:8px;padding:0;margin-top:12px;background:#fff;scroll-margin-top:80px}
.fold>summary{padding:16px 18px;font-size:17px;font-weight:700}
.fold-in{padding:0 18px 20px}.fold-in h3{margin-top:20px}.fold .card{margin-top:14px}
.note{margin-top:14px;font-size:15px;color:#555}
.cta-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.pt{padding:clamp(28px,4vw,52px) max(5vw,16px) 0}
.pt h1{font-size:clamp(28px,4vw,40px)}
.pt p{margin-top:8px;color:#555;max-width:40em}
.pts3{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:820px){.pts3{grid-template-columns:minmax(0,1fr)}}
.spots-m{}
@media(max-width:599px){.spots{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sp:first-child{grid-column:1/-1}.sp .t{padding:10px 12px 12px}.sp p{font-size:14px}.sp h3{font-size:16px}}
.chip{display:inline-block;font-size:14px;border:1px solid var(--line);border-radius:20px;padding:2px 10px;margin:4px 6px 0 0;color:#555}
'''
css+='''
.crumb,.art{box-sizing:border-box;padding-left:max(5vw,16px);padding-right:max(5vw,16px)}
.crumb{font-size:14px;color:var(--mute);padding-top:20px;display:block}.crumb a{color:var(--teal-d);display:inline;padding:0;min-height:0}
.art{max-width:calc(760px + 10vw);padding-top:12px;padding-bottom:48px}
.art .kw,.ccard .kw{font-size:13px;color:var(--teal-d);font-weight:500}
.art h1{font-size:clamp(26px,4vw,36px);line-height:1.35;margin:6px 0 12px}
.art .lead{font-size:17px;color:#444}
.art h2{font-size:22px;margin:40px 0 12px;scroll-margin-top:80px}
.art p,.art li{line-height:1.8}
.art ul{padding-left:20px;display:grid;gap:4px}
.art a{color:var(--teal-d)}
.art .btn{color:inherit}.art .btn.main{color:#0a112d}
.author{display:flex;gap:12px;align-items:center;margin:20px 0 4px;padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.author img{width:56px;height:56px;border-radius:50%;object-fit:cover;flex:none}
.author b{display:block;color:var(--navy)}.author span{display:block;font-size:13px;color:#555}
.sumbox{background:var(--pane);border-left:3px solid var(--teal);border-radius:6px;padding:16px 20px;margin:24px 0}
.sumbox h2{margin:0 0 8px;font-size:18px}
.sumbox dl{display:grid;grid-template-columns:110px minmax(0,1fr);gap:6px 12px;margin:0}
.sumbox dt{font-weight:500;color:var(--navy)}.sumbox dd{margin:0}
@media(max-width:480px){.sumbox dl{grid-template-columns:minmax(0,1fr)}.sumbox dd{margin-bottom:6px}}
.toc{border:1px solid var(--line);border-radius:6px;padding:14px 20px}.toc ol{margin:6px 0 0;padding-left:20px}
.afig{margin:20px 0}.afig img{width:100%;height:auto;border-radius:6px}.afig figcaption{font-size:13px;color:var(--mute);margin-top:4px}
.acta{background:var(--pane);border-radius:8px;padding:20px;margin:36px 0 8px}
.rel .rlist{list-style:none;padding:0}.rel .rlist li{border-bottom:1px solid var(--line);padding:8px 0}
.tags span{display:inline-block;font-size:13px;color:#555;border:1px solid var(--line);border-radius:20px;padding:2px 10px;margin:4px 6px 0 0}
.cols{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.ccard a{display:block;height:100%;border:1px solid var(--line);border-radius:8px;padding:18px;color:inherit;text-decoration:none}
.ccard h2{font-size:18px;margin:6px 0}.ccard p{font-size:15px;color:#555;margin:0}
.ccard .go{display:inline-block;margin-top:10px;font-size:14px;font-weight:500;color:var(--teal-d)}
.ccard:not(.soon) a{border-color:var(--teal);box-shadow:inset 3px 0 0 var(--teal)}
.ccard.soon a{pointer-events:none;background:#fafafa}.ccard.soon .go{color:var(--mute)}
.chub{display:grid;grid-template-columns:minmax(0,1fr) 260px;gap:32px;align-items:start}
@media(max-width:820px){.chub{grid-template-columns:minmax(0,1fr)}.cside{order:-1}}
.crows{list-style:none;margin:0;padding:0}
.crow{border-bottom:1px solid var(--line)}
.crow a,.crow .in{display:grid;grid-template-columns:150px minmax(0,1fr);gap:16px;padding:16px 0;color:inherit;text-decoration:none;position:relative}
.crow img{width:150px;height:100px;object-fit:cover;border-radius:6px}
.crow h2{font-size:18px;margin:4px 0;line-height:1.4}.crow a:hover h2{color:var(--teal-d)}
.crow p{margin:0;font-size:15px;color:#555}.crow .tags{margin-top:6px}
.crow .kw{font-size:13px;color:var(--teal-d);font-weight:500}
.crow.soon{opacity:.6}.crow .wait{position:absolute;right:0;top:16px;font-size:12px;color:var(--mute);border:1px solid var(--line);border-radius:4px;padding:1px 6px}
@media(max-width:480px){.crow a,.crow .in{grid-template-columns:96px minmax(0,1fr);gap:12px}.crow img{width:96px;height:72px}.crow h2{font-size:16px}.crow .tags{display:none}}
.cside{border:1px solid var(--line);border-radius:8px;padding:16px 18px;position:sticky;top:84px}
@media(max-width:820px){.cside{position:static}}
.cside h2{font-size:15px;color:var(--navy);margin:0 0 8px}.cside h2+ul,.cside h2+p{margin-bottom:16px}
.clist{list-style:none;padding:0;margin:0}.clist a{display:flex;justify-content:space-between;padding:6px 0;color:inherit;text-decoration:none;border-bottom:1px solid var(--line)}
.clist a[aria-current]{color:var(--teal-d);font-weight:500}.clist span{color:var(--mute);font-size:14px}
.cside .tags a{display:inline-block;font-size:13px;color:#555;border:1px solid var(--line);border-radius:20px;padding:2px 10px;margin:4px 6px 0 0;text-decoration:none}
@media(max-width:820px){.cside .tags,.cside h2+ul+h2{display:none}.cside h2+ul{margin-bottom:0}.cside .clist{display:flex;flex-wrap:wrap;gap:6px}.cside .clist a{border:1px solid var(--line);border-radius:20px;padding:4px 12px;gap:6px}}
'''
css+='''
.btn.kakao{background:#FEE500;color:#191919;gap:6px}.btn.kakao:hover{background:#f2da00}.btn.kakao .kico{flex:none}
.spots.one{grid-template-columns:minmax(0,1fr)!important}.spots.one .sp:first-child img{aspect-ratio:16/9}
@media(min-width:760px){.spots.one .sp{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:stretch}.spots.one .sp img{height:100%;aspect-ratio:auto!important}.spots.one .sp .t{padding:28px;display:flex;flex-direction:column;justify-content:center;gap:10px}.spots.one .sp .t *{margin-top:0!important}}
.others{margin-top:14px;padding:14px 16px;border:1px dashed var(--line);border-radius:8px;font-size:15px;color:#444}.others b{color:var(--navy)}
'''
css+='''
/* section separation */
.sec{border-top:1px solid var(--line)}
.sec.plan{border-top:0}
.head{display:block;margin-bottom:28px}
.head .eb,.eb{display:block;font-size:12px;font-weight:700;letter-spacing:.14em;color:var(--teal-d);margin-bottom:6px}
.head h2::after,.band>.wrap>h2::after{content:"";display:block;width:36px;height:3px;background:var(--teal);border-radius:2px;margin-top:12px}
.head p{margin-top:12px;color:#555;max-width:40em}
.panel{background:#fff;border:1px solid var(--line);border-radius:10px;padding:8px 16px 16px}
.panel .others{margin-top:4px}
.card{background:#fff;border:1px solid var(--line);border-radius:10px;padding:clamp(18px,3vw,28px)}
.card h3{font-size:20px;margin-bottom:12px}
.plan .spots .sp{background:#fff}
.bsum{gap:20px}
.why h2{font-size:clamp(20px,2.4vw,26px)}
.pfoot{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
.facts{border-bottom:0}
@media(max-width:600px){.panel{padding:4px 8px 12px}}
'''
css+='''
/* r7: customer-first home */
.hero img{height:clamp(200px,34vw,420px)}
.hero .hook{margin-top:14px;font-size:clamp(17px,1.8vw,20px);color:var(--navy);display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px}
.hero .hook b{font-size:clamp(24px,2.6vw,30px)}
.hero .hook span{font-size:15px;color:#555}
.btn.big{min-height:54px;padding:0 26px;font-size:17px}
.tlink{align-self:center;color:var(--teal-d);font-weight:500;padding:8px 4px}
.facts ul.chips{display:flex;flex-wrap:wrap;gap:6px 20px;padding:12px max(5vw,16px)}
.facts ul.chips li{border:0;padding:0;font-size:14px;font-weight:500}
.facts ul.chips li::before{content:"✓ ";color:var(--teal-d)}
.prod{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:20px;align-items:stretch}
.prod .spots.one .sp{display:block;height:100%}
.prod .spots.one .sp img{height:100%;min-height:260px;aspect-ratio:auto!important}
.prod .spots{height:100%}
.prod .sp .t{display:none!important}
.prod .sp{position:relative}
.prod .sp::after{content:"사진 더 보기";position:absolute;right:12px;bottom:12px;background:rgba(10,17,45,.75);color:#fff;font-size:13px;padding:4px 10px;border-radius:20px}
.pbox .pp{display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid var(--navy);padding-bottom:10px}
.pbox .pp span{color:#555}.pbox .pp b{font-size:34px;color:var(--navy);font-variant-numeric:tabular-nums}
.cond{list-style:none;padding:0;margin:12px 0;display:grid;gap:0}
.cond li{display:grid;grid-template-columns:64px minmax(0,1fr);padding:8px 0;border-bottom:1px solid var(--line)}
.cond b{color:var(--mute);font-weight:500;font-size:14px}
.inc{font-size:14px;color:#444;margin-top:8px;display:grid;grid-template-columns:40px minmax(0,1fr)}
.inc b{color:var(--navy)}
html:not([lang=ko]) .inc{grid-template-columns:96px minmax(0,1fr)}
html[lang=ja] body{word-break:normal;line-break:strict;overflow-wrap:anywhere;font-family:"Hiragino Sans","Hiragino Kaku Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans KR",sans-serif}
html[lang=en] .prod .sp::after{content:"More photos"}html[lang=ja] .prod .sp::after{content:"写真をもっと見る"}
.pbox .cta-row{margin-top:16px}.pbox .cta-row .btn{width:100%}
.pbox .links{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:12px;font-size:14px}
.pbox .links a{color:var(--teal-d)}
@media(max-width:820px){.prod{grid-template-columns:minmax(0,1fr)}.prod .spots.one .sp img{min-height:0;aspect-ratio:16/9!important}}
.prod+.others{background:#fff}
@media(max-width:820px){.why figure img{aspect-ratio:16/10;max-height:260px;object-position:center 30%}}
@media(max-width:760px){.hd>.btn.kakao{display:none}}
@media(max-width:600px){.facts ul.chips{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px}.facts ul.chips li{font-size:13px}}
'''
css+='''
/* r8: tours */
.tcards{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.tcard{display:grid;grid-template-columns:180px minmax(0,1fr);border:1px solid var(--line);border-radius:10px;overflow:hidden;text-decoration:none;color:inherit;height:100%;background:#fff;transition:border-color .15s}
.tcard:hover{border-color:var(--teal)}
.tcard img{width:100%;height:100%;object-fit:cover}
.tb{display:flex;flex-direction:column;gap:4px;padding:18px 20px}
.tb .who{font-size:13px;color:var(--teal-d);font-weight:500}
.tb b{font-size:20px;color:var(--navy)}
.tb .d{font-size:15px;color:#555}
.tb .pr{font-weight:700;color:var(--navy);margin-top:4px}
.tb .go{margin-top:auto;padding-top:8px;font-size:14px;font-weight:500;color:var(--teal-d)}
@media(max-width:900px){.tcards{grid-template-columns:minmax(0,1fr)}}
@media(max-width:480px){.tcard{grid-template-columns:110px minmax(0,1fr)}.tb{padding:14px}.tb b{font-size:17px}.tb .d{font-size:14px}}
.subnav{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding:12px max(5vw,16px) 0;font-size:14px}
.subnav a{flex:none;text-decoration:none;color:var(--navy);border:1px solid var(--line);border-radius:20px;padding:6px 14px}
.subnav a:first-child{border:0;color:var(--mute);padding-left:0}
.subnav a[aria-current]{background:var(--navy);color:#fff;border-color:var(--navy)}
.pimg{width:100%;height:100%;object-fit:cover;border-radius:8px;min-height:240px}
.two2{grid-template-columns:repeat(2,minmax(0,1fr))}
@media(max-width:700px){.two2{grid-template-columns:minmax(0,1fr)}}
@media(max-width:760px){nav a{padding:10px 8px;font-size:14px}}
header nav a[aria-current]{font-weight:700;box-shadow:inset 0 -2px 0 var(--navy);border-radius:0}
.subnav a[aria-current]{box-shadow:none;border-radius:20px}

/* 공석 달력 */
.avail{background:#fff;border:1px solid var(--line);border-radius:12px;padding:18px;max-width:720px}
.av-load,.av-hint,.av-alt{color:var(--mute);font-size:14px}
.av-fail p{margin-bottom:12px}
.av-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
.av-tab{border:1px solid var(--line);background:#fff;border-radius:20px;padding:7px 14px;font:inherit;font-size:14px;cursor:pointer;color:var(--ink)}
.av-tab[aria-selected=true]{background:var(--navy);border-color:var(--navy);color:#fff}
.av-nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.av-month{font-size:18px;color:var(--navy);margin:0}
.av-arrow{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:#fff;font-size:22px;cursor:pointer;color:var(--navy)}
.av-arrow:disabled{opacity:.3;cursor:default}
.av-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
.av-wd{text-align:center;font-size:12px;color:var(--mute);padding:4px 0}
.av-wd.sun{color:#c0392b}.av-wd.sat{color:#2c6fb7}
.av-day{min-height:52px;border:0;border-radius:8px;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 0}
.av-day .d{font-size:15px;font-weight:500}
.av-day .t{font-size:11px}
.av-day.s-open{background:#e3f5f7;color:var(--teal-d)}
.av-day.s-ask{background:#fff4cc;color:#7a5c00}
.av-day.s-closed{background:#f1f1f1;color:#6b6b6b}
.av-day.s-closed .d{text-decoration:line-through}
.av-day.off{background:transparent;color:#ccc;cursor:default}
.av-day[aria-pressed=true]{outline:2px solid var(--navy);outline-offset:1px}
.av-detail{margin-top:14px;padding-top:14px;border-top:1px solid var(--line);min-height:48px}
.av-detail p{margin:0 0 10px}
.av-detail .s{font-weight:500}.av-detail .s-open{color:var(--teal-d)}.av-detail .s-ask{color:#7a5c00}.av-detail .s-closed{color:#888}
.av-foot{margin-top:12px;font-size:13px;color:var(--mute)}
.av-warn{margin:10px 0;padding:10px 12px;border-left:3px solid var(--teal);background:#f2fafb;color:var(--navy);font-size:14px}
.av-legend{display:flex;gap:14px;list-style:none;padding:0;margin:0 0 6px}
.av-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.av-legend .s-open{background:#e3f5f7;box-shadow:inset 0 0 0 1px var(--teal)}.av-legend .s-ask{background:#fff4cc;box-shadow:inset 0 0 0 1px #e0b400}.av-legend .s-closed{background:#f1f1f1;box-shadow:inset 0 0 0 1px #ccc}
.av-team p{margin-bottom:12px}
.avail.mini{padding:14px}.avail.mini .av-day{min-height:44px}
'''
css+='''
/* r9 policy pages */
.hotels{columns:2;gap:16px;padding-left:18px;margin:10px 0 14px}.hotels li{margin:4px 0;break-inside:avoid}.hotels a{color:var(--teal-d)}.hotels a.hbk{display:inline-block;margin-left:6px;padding:1px 8px;border:1px solid var(--teal);border-radius:12px;font-size:12px;text-decoration:none;white-space:nowrap}.note.aff{font-size:12px;color:#777;margin:-6px 0 12px}.htabs{margin:10px 0 0}.htabs input{position:absolute;opacity:0;pointer-events:none}.htabs label{display:inline-block;margin:0 6px 6px 0;padding:5px 14px;border:1px solid #ccc;border-radius:18px;font-size:14px;cursor:pointer;background:#fff}.htabs input:checked+label{background:var(--teal);border-color:var(--teal);color:#fff;font-weight:700}.htabs input:focus-visible+label{outline:2px solid var(--teal-d)}.hpanel{display:none}#hp-0:checked~.hpanel:nth-of-type(1){display:block}#hp-1:checked~.hpanel:nth-of-type(2){display:block}#hp-2:checked~.hpanel:nth-of-type(3){display:block}#hp-3:checked~.hpanel:nth-of-type(4){display:block}@media(max-width:600px){.hotels{columns:1}}
.pol .card{margin-top:16px}.pol .card h2{font-size:20px;margin-bottom:10px}
.pol ul{padding-left:20px}.pol li{margin:6px 0}
.pol .ptab td{padding:10px 8px}
.hcl{margin-top:12px;border-top:1px solid var(--line)}
.hc{border-bottom:1px solid var(--line)}.hc summary{cursor:pointer;padding:14px 4px;font-weight:500;color:var(--navy);display:flex;gap:10px;align-items:center}
.hc .no{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--teal);color:#fff;font-size:13px;flex:none}
.hc ul{padding:0 8px 14px 44px}
.wfq{display:flex;gap:28px;align-items:center;flex-wrap:wrap;background:var(--pane);border-radius:8px;padding:24px}
.wfq-t{flex:1 1 300px}
.wfq-q{flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;color:var(--mute);font-size:13px;text-decoration:none}
.wfq-q img{width:200px;height:200px;background:#fff;border:1px solid var(--line);border-radius:8px;padding:6px}
'''
css+='''
/* r10: 검색·전환 보강 */
.vh{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.why4{padding-top:20px;padding-bottom:20px;background:var(--pane)}
.w4{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.w4 li{background:#fff;border:1px solid var(--line);border-radius:10px;padding:16px 18px}
.w4 b{display:block;color:var(--navy);margin-bottom:4px}.w4 span{font-size:14px;color:#555;line-height:1.6}
@media(max-width:900px){.w4{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.w4{grid-template-columns:minmax(0,1fr)}.w4 li{padding:12px 14px}}
.fit{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.fit a{display:flex;flex-direction:column;gap:4px;height:100%;border:1px solid var(--line);border-radius:10px;padding:18px;text-decoration:none;color:inherit;background:#fff}
.fit a:hover{border-color:var(--teal)}.fit .who{font-size:13px;color:var(--teal-d);font-weight:500}.fit b{font-size:18px;color:var(--navy)}
.fit .d{font-size:14px;color:#555}.fit .go{margin-top:auto;padding-top:8px;font-size:14px;color:var(--teal-d);font-weight:500}
@media(max-width:900px){.fit{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.fit{grid-template-columns:minmax(0,1fr)}}
.regs{list-style:none;margin:20px 0 0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.rg{border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.rg img{width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;display:block}
.rg>div{padding:16px 18px}.rg h3{font-size:19px}.rg .kw{font-size:13px;color:var(--teal-d);font-weight:500;margin:2px 0 8px}.rg p{font-size:15px;line-height:1.7}
.rg .cond li{grid-template-columns:88px minmax(0,1fr);font-size:14px}
@media(max-width:760px){.regs{grid-template-columns:minmax(0,1fr)}}
.art0>*{max-width:860px}.art0 h3{font-size:18px;margin:22px 0 8px;color:var(--navy)}.art0 p,.art0 li{line-height:1.8}
.art0 ul,.art0 ol{padding-left:20px;display:grid;gap:4px}.art0 a{color:var(--teal-d)}
.art0 .sched{padding:0;gap:0;margin-top:12px}#day{scroll-margin-top:84px}
.cols2{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:28px}@media(max-width:600px){.cols2{grid-template-columns:minmax(0,1fr)}}
.sumbox{max-width:860px}
.pay{margin-top:12px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:#fff}
.pay-h{margin:0 0 8px;font-size:13px;color:var(--mute,#69727d)}
.pay-r{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.pay-r>div{display:flex;flex-direction:column;gap:2px;background:var(--pane,#f2f9fa);border-radius:8px;padding:10px 12px}
.pay-r small{font-size:12.5px;color:#555}.pay-r b{font-size:18px;color:var(--navy);font-variant-numeric:tabular-nums}.pay-r span{font-size:12px;color:var(--mute,#69727d)}
.sum .pp{margin:2px 0 0;text-align:right;font-size:13.5px;color:#555}
.sum .pay{display:block}.sum .pay-r{display:grid}.sum .pay-r>div{display:flex;flex-direction:column;justify-content:flex-start}
.tl{list-style:none;padding:0;margin:12px 0;display:grid;gap:0;max-width:640px}
.tl li{display:grid;grid-template-columns:90px minmax(0,1fr);padding:10px 0;border-bottom:1px solid var(--line)}.tl b{color:var(--teal-d)}
.cred{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:16px}.cred p{margin-top:8px;line-height:1.8}
@media(max-width:760px){.cred{grid-template-columns:minmax(0,1fr)}}
.specs{list-style:none;padding:0;margin:10px 0 0;display:flex;flex-wrap:wrap;gap:8px}
.specs li{font-size:14px;border:1px solid var(--line);border-radius:20px;padding:3px 12px;background:#fff}
.chk3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}
.chk3>div{border:1px solid var(--line);border-radius:8px;padding:14px 16px;font-size:14px;line-height:1.7}
.chk3 b{display:block;color:var(--navy);font-size:15px;margin-bottom:4px}.chk3 a{color:var(--teal-d)}
.chk3 .warn{border-color:#e0b400;background:#fffbea}
@media(max-width:820px){.chk3{grid-template-columns:minmax(0,1fr)}}
.ids{list-style:none;padding:0;margin:8px 0 0;display:grid;gap:6px}
.ids li{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;font-size:14px}.ids .k{color:var(--mute);min-width:88px}.ids .v{font-weight:500;color:var(--navy)}
.cp{border:1px solid var(--line);background:#fff;border-radius:6px;padding:4px 10px;font:inherit;font-size:13px;cursor:pointer;min-height:32px}
footer .fid{margin-top:8px;font-size:13px;color:var(--mute);line-height:1.7}
#calc textarea{width:100%;margin-top:12px;font:inherit;font-size:14px;border:1px solid var(--line);border-radius:8px;padding:10px;background:#fafafa;color:#333;resize:vertical}
#calc input[type=text]{width:100%;min-height:46px;font:inherit;font-size:16px;padding:0 12px;border:1px solid #cfd9dc;border-radius:6px;background:#fff;color:var(--ink)}
.askb{border:1px solid var(--line);border-radius:12px;padding:18px;background:#fff;margin-top:16px}
.askb .resp{background:#eef9fa;border-left:4px solid var(--teal);padding:10px 12px;border-radius:6px;font-size:14px;line-height:1.7;margin:0 0 10px}.askb .resp b{display:block;color:var(--navy)}
.ask-t{width:100%;margin:8px 0 12px;font:inherit;font-size:14px;line-height:1.7;border:1px solid var(--line);border-radius:8px;padding:10px;background:#fafafa;color:#333;resize:vertical}
.exg{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:16px}
.ex h3{font-size:17px;color:var(--navy);margin:0 0 8px}.ex table{width:100%;border-collapse:collapse;font-size:14px}.ex td{padding:6px 0;border-bottom:1px solid var(--line)}.ex td.n{text-align:right;white-space:nowrap}.ex tr.tot td{font-weight:700;color:var(--teal-d);font-size:16px}.ex .note{margin-top:8px;font-size:13px}
.yt{margin:20px 0}.yt-b{position:relative;display:block;width:100%;padding:0;border:0;background:#000;cursor:pointer;aspect-ratio:16/9;overflow:hidden;border-radius:10px}.yt-b img{width:100%;height:100%;object-fit:cover;opacity:.85}.yt-p{position:absolute;left:50%;top:50%;width:68px;height:48px;margin:-24px 0 0 -34px;background:#f00;border-radius:12px}.yt-p:after{content:"";position:absolute;left:27px;top:14px;border-style:solid;border-width:10px 0 10px 18px;border-color:transparent transparent transparent #fff}.yt iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:10px}.yt figcaption{font-size:13px;color:var(--mute);margin-top:6px}
.colcta{margin:28px 0}
.rvs{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.rv{border:1px solid #dadce0;border-radius:12px;padding:16px 18px;background:#fff}
.rv-h{display:grid;grid-template-columns:40px 1fr;column-gap:12px;align-items:center;margin:0}.rv-h i{grid-row:1/3;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:18px;color:#fff;background:#17808c}
.rv:nth-child(4n+2) .rv-h i{background:#5c6bc0}.rv:nth-child(4n+3) .rv-h i{background:#a1542f}.rv:nth-child(4n) .rv-h i{background:#5f6368}
.rv-h b{font-size:15px;font-weight:500;color:#202124;line-height:1.4}.rv-h span{font-size:13px;color:#5f6368;line-height:1.4}
.st{color:#fbbc04;letter-spacing:1px}.rv-s{margin:10px 0 4px;font-size:13px;color:#5f6368}.rv-s .st{font-size:15px;margin-right:4px}.rv-t{font-size:15px;line-height:1.7;color:#202124;margin:0}
.gsum{display:inline-flex;align-items:center;gap:10px;margin-top:14px;text-decoration:none;color:#5f6368;font-size:14px}.gsum b{font-size:34px;font-weight:500;line-height:1;color:#202124}.gsum .st{font-size:18px}
.band.special{background:linear-gradient(180deg,#0f2a44 0,#163a5c 100%);color:#e8f1f6}.band.special .head h2,.band.special .head p{color:#fff}.band.special .eb{color:#8fe0e8}.band.special .note{color:#c9d8e2}
.band.special .ptab{background:#fff;color:#333}.band.special .ptab .note{color:var(--mute)}.band.special .rg{border-color:#2c5578;position:relative;color:#333}
.sp-badge{display:inline-block;margin:6px 0 10px;padding:4px 12px;border-radius:20px;background:#f2c14e;color:#1c244b!important;font-weight:700;font-size:14px}
.rg-tag{position:absolute;top:10px;left:10px;background:#f2c14e;color:#1c244b;font-size:12px;font-weight:700;padding:3px 10px;border-radius:12px}
.rg-price{font-size:15px;color:var(--navy);margin:8px 0}.rg-price b{font-size:18px}
.toast{margin-top:10px;padding:10px 12px;border-radius:8px;background:var(--navy);color:#fff;font-size:14px}
.fqnav{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px}.fqnav a{font-size:14px;border:1px solid var(--line);border-radius:20px;padding:4px 12px;text-decoration:none;color:var(--navy)}
.faqg{scroll-margin-top:80px}.faqg h2{font-size:20px;color:var(--teal-d);margin-top:28px}
details p a{color:var(--teal-d);font-weight:500}
.avail:has(.av-load){min-height:420px}
.lb[hidden]{display:none!important}
.hmedia{position:relative}.hmedia .hvid{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 55%;opacity:0;transition:opacity .6s}
.hmedia .hvid.on{opacity:1}
/* 12/17 대문: 영상 크게, 제목·버튼을 영상 위에 */
.hero{position:relative;overflow:hidden;background:#0b1d33}
.hero .hmedia img{height:clamp(480px,84svh,820px)}
.hero .hmedia::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(to top,rgba(6,20,40,.82) 0%,rgba(6,20,40,.45) 38%,rgba(6,20,40,.08) 68%,rgba(6,20,40,0) 100%)}
.hero .txt{position:absolute;left:0;right:0;bottom:0;z-index:2;margin:0 auto;padding-bottom:clamp(28px,7vh,72px)}
.hero h1{color:#fff;text-shadow:0 2px 14px rgba(0,0,0,.35)}
.hero .hook{color:#fff}.hero .hook b{color:#fff}.hero .hook span{color:rgba(255,255,255,.9)}
.hero .tlink{text-decoration:none;color:#fff;border:1px solid rgba(255,255,255,.8);border-radius:999px;padding:10px 18px;background:rgba(255,255,255,.1)}
.hero .tlink:hover{background:rgba(255,255,255,.22)}
@media(max-width:600px){.hero .hmedia img{height:clamp(460px,78svh,640px)}.hero .cta{gap:8px}.hero .tlink{padding:9px 14px;font-size:14px}}
/* AI 상담 띠 */
.aib{background:var(--navy);color:#fff;padding:22px 0}
.aib .wrap{padding-left:20px;padding-right:20px;display:flex;align-items:center;justify-content:space-between;gap:16px 28px;flex-wrap:wrap}
.aib-t{flex:1 1 380px}.aib h2{font-size:clamp(19px,2vw,23px);color:#fff;margin:6px 0 4px}.aib p{font-size:14.5px;color:rgba(255,255,255,.85);margin:0}
.aib-badge{display:inline-block;font-size:12.5px;font-weight:700;color:var(--navy);background:var(--teal);border-radius:999px;padding:2px 10px}
.aib-c{display:flex;flex-direction:column;gap:10px;align-items:flex-start}
.aib-go{background:var(--teal);color:var(--navy);font-weight:700;border:0;cursor:pointer}
.aib-q{display:flex;gap:8px;flex-wrap:wrap}.aib-q button{font:inherit;font-size:13.5px;color:#fff;background:transparent;border:1px solid rgba(255,255,255,.5);border-radius:999px;padding:6px 12px;cursor:pointer}.aib-q button:hover{background:rgba(255,255,255,.12)}
/* 펀다이빙: 월별 수온, 요약 칸, 칼럼 링크 */
.wt{list-style:none;margin:16px 0 0;padding:0;display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:clamp(3px,1vw,12px);align-items:end;max-width:760px}
.wt li{display:flex;flex-direction:column;align-items:center;font-size:13px;color:var(--mute)}.wt b{color:var(--navy);font-size:14px}.wt span{white-space:nowrap;letter-spacing:-.03em}
.wt i{display:block;width:100%;max-width:36px;border-radius:4px 4px 0 0;margin:2px 0 4px}
.wt .s3 i,.wt-k .s3::before{background:#54c4d0}.wt .sm i,.wt-k .sm::before{background:#17808c}.wt .s5 i,.wt-k .s5::before{background:#1c244b}
.wt-k{list-style:none;margin:10px 0 6px;padding:0;display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px;color:#333}.wt-k li::before{content:"";display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.fx{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:760px}
.fx li{background:var(--pane);border-radius:8px;padding:12px 8px;text-align:center}.fx span{display:block;font-size:13px;color:var(--mute)}.fx b{color:var(--navy);font-size:15px;line-height:1.45;word-break:keep-all}
.art0 ul.colk{list-style:none;margin:20px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.art0 .colk li{margin:0;width:auto}
.colk a{display:block;font-size:14px;border:1px solid var(--teal-d);border-radius:20px;padding:6px 14px;text-decoration:none;color:var(--teal-d);background:#fff}
/* 케라마 장점 */
.kstr{list-style:none;margin:0 0 22px;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.kstr li{background:#fff;border:1px solid var(--line);border-left:4px solid var(--teal);border-radius:8px;padding:12px 14px}
.kstr b{display:block;color:var(--navy);font-size:16px}.kstr span{font-size:14px;color:#555;line-height:1.6}
@media(max-width:900px){.kstr{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.kstr{grid-template-columns:minmax(0,1fr)}}
/* 언어 바꾸기, WhatsApp·LINE 버튼 (영어·일본어 페이지) */
.lsw{display:flex;align-items:center;font-size:14px;margin-left:8px;flex:none;border:1.5px solid var(--navy);border-radius:999px;padding:2px 3px 2px 10px;background:#fff}
.lsw::before{content:"";width:17px;height:17px;margin-right:5px;flex:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231c244b' stroke-width='2'%3E%3Ccircle cx='12' cy='12' r='9.5'/%3E%3Cpath d='M2.5 12h19M12 2.5c3 3 3 16 0 19M12 2.5c-3 3-3 16 0 19'/%3E%3C/svg%3E") center/contain no-repeat}
.lsw a{padding:5px 11px;border-radius:999px;color:var(--navy);font-weight:600;text-decoration:none;min-height:0;white-space:nowrap}
.lsw a[aria-current]{color:#fff;background:var(--navy)}
@media(max-width:760px){.lsw{order:-1;margin:0 0 0 auto}}
@media(min-width:761px) and (max-width:1250px){.logo small{display:none}.lsw a{padding:5px 8px}}
@media(min-width:761px) and (max-width:1060px){.hd{flex-wrap:wrap;gap:4px 12px}.hd nav{order:3;width:100%;margin:0 -8px}.lsw{margin-left:auto}}
.btn.kakao.wa,.cbtn.k.wa{background:#25D366;border-color:#25D366;color:#fff}.btn.kakao.wa:hover{background:#1ebe5a}
.btn.kakao.ln,.cbtn.k.ln{background:#06C755;border-color:#06C755;color:#fff}.btn.kakao.ln:hover{background:#05b04b}
@media(max-width:760px){
.w4,.kstr{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px}
.w4 li,.kstr li{background:none;border:0;border-radius:0;padding:0 0 0 20px;position:relative}
.w4 li::before,.kstr li::before{content:"✓";position:absolute;left:0;top:0;color:var(--teal-d);font-weight:700}
.w4 b,.kstr b{font-size:14px;font-weight:600;margin:0;line-height:1.5}
.w4 span,.kstr span{display:none}
.why4{padding-top:16px;padding-bottom:16px}.kstr{margin-bottom:18px}
main .btn.kakao:not(#c-send),main .btn[data-chat]:not(.aib-go){display:none}
main .cta-row:not(:has(> :not(.kakao):not([data-chat]))){display:none}
}
/* 예약하기: 하단에 항상 떠 있는 예약 버튼 두 개 (PC·휴대폰 공통) */
.bkp .fc-launch{display:none!important}
.bkp .bkbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;position:fixed;left:0;right:0;bottom:0;z-index:50;padding:12px max(16px,calc((100vw - 760px)/2)) calc(12px + env(safe-area-inset-bottom));background:#fff;border-top:2px solid var(--teal);box-shadow:0 -6px 24px rgba(28,36,75,.18)}
.bkbar .btn{width:100%;min-height:60px;padding:6px 10px;border-radius:10px;font-size:19px;line-height:1.3;text-align:center}
.bkbar .bkgo{background:var(--teal);color:#0a112d}.bkbar .bkgo:hover{background:#3fb3c0}
.bkp{padding-bottom:88px}.bkp .pt{padding-bottom:24px}
@media(max-width:760px){.bkp .bkbar{gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}.bkbar .btn{font-size:16px;min-height:58px;word-break:keep-all}
.bkp main .btn.kakao{display:inline-flex!important}}
/* 오픈워터 2명 혜택 */
.duo{display:grid;grid-template-columns:1fr 1.4fr;gap:14px;margin:18px 0}.duo>div{background:#fff;border:1px solid var(--line);border-top:3px solid var(--teal);border-radius:8px;padding:18px 20px}.duo h3{margin:0 0 8px}.duo ul{list-style:none;padding:0;margin:12px 0;display:flex;flex-wrap:wrap;gap:8px}.duo li{margin:0;padding:6px 12px;border-radius:6px;background:#e9f7f9;color:var(--navy);font-size:15px}.duo .note{font-size:14px;margin:0 0 12px}@media(max-width:760px){.duo{grid-template-columns:minmax(0,1fr)}}
'''
open(OUT+'style.css','w').write(css)

# 공석 달력 데이터 주소: 샵 계정 Apps Script 웹 앱 URL로 교체 (지금은 견본)
AVAIL_URL='/api/avail'
def avail(product='fun',tabs=False,mini=False):
    return f'<div class="avail{" mini" if mini else ""}" data-src="{AVAIL_URL}" data-product="{product}"'+(' data-tabs="1"' if tabs else '')+'></div>'
AVJS='<script src="avail.js" defer></script>'

LEGAL_LINK='<a href="legal.html">사업자 정보·개인정보 처리방침</a>'
NAV=[('소개','about.html'),('다이빙 투어','tour.html'),('가격안내','price.html'),('예약하기','booking.html'),('칼럼','column.html'),('FAQ','faq.html')]
IG_ICO='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
ML_ICO='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>'
CONTACT_BTNS=(f'<a class="cbtn k" href="{KAKAO}" target="_blank" rel="noopener">{ICON_KAKAO}카카오톡</a>'
  f'<a class="cbtn l" href="{LINE_URL}" target="_blank" rel="noopener">LINE</a>'
  f'<a class="cbtn" href="https://www.instagram.com/flare_dive_travel/" target="_blank" rel="noopener">{IG_ICO}Instagram</a>'
  f'<a class="cbtn" href="mailto:{EMAIL}">{ML_ICO}이메일</a>')
CONTACT_BOX=(f'<aside class="cbox" aria-label="직접 문의하기"><div class="wrap"><div><h2>직접 문의하기</h2>'
  '<p>궁금한 점은 AI 상담이 24시간 바로 답합니다. 강사와 직접 이야기하시려면 카카오톡으로 연락해 주십시오.<br>예약하신 분은 예약번호를 함께 보내 주시면 바로 확인합니다. 투어 중(오전 7시~오후 3시 30분 무렵)에는 답변이 늦을 수 있습니다.</p></div>'
  f'<div class="cbtns"><button type="button" class="cbtn ai" data-chat="">AI 상담</button>{CONTACT_BTNS}</div></div></aside>')
def page(title,desc,body,cur,script='',ld=''):
    nav=''.join(f'<a href="{h}"'+(' class="price"' if t=='가격안내' else '')+(' aria-current="page"' if t==cur else '')+f'>{t}</a>' for t,h in NAV)
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<!--SEO-->
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
{ld}</head>
<body>
<header><div class="hd">
  <a class="logo" href="index.html"><img src="img/logo.jpg" alt="FLARE Dive&amp;Travel" width="126" height="43"><small>유병길 강사</small></a>
  <nav aria-label="메인 메뉴">{nav}</nav>
  <a class="btn kakao" href="https://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>문의하기</a>
</div></header>
<main>
{body}
</main>
{CONTACT_BOX}
<footer class="band"><div class="wrap">
  <div><b>FLARE DIVE · 유병길</b><p style="margin-top:6px">PADI IDC Staff Instructor #261547<br>오키나와 케라마·본섬 보트 다이빙</p></div>
  <div><b>문의</b><div class="cbtns">{CONTACT_BTNS}</div><p class="fid">카카오톡 채널 {KAKAO_NAME} · LINE {LINE_ID}</p></div>
  <div><b>더 보기</b><a href="https://blog.naver.com/flaredive">네이버 블로그</a><a href="https://www.youtube.com/channel/UCfcu0dgi0GXDbDYLTdf3WcA">YouTube</a><a href="column.html">칼럼</a><a href="faq.html">FAQ</a><a href="refund.html">환불 정책</a><a href="health.html">다이버 건강 체크리스트</a><a href="waiver-form.html">면책서류 작성</a>{LEGAL_LINK}</div>
</div></footer>
<div class="mbar" aria-label="빠른 메뉴"><button type="button" class="btn mb-ai" data-chat="">AI 상담 · 공석</button><a class="btn kakao" href="{KAKAO}">{ICON_KAKAO}카카오톡 문의</a></div>
{script}
<script src="chat.js" defer></script>
<script src="track.js" defer></script>
</body>
</html>
'''
SAVED={}
def save(fn,html,ld=None,og=None,og_type='website'):
    t=re.search(r'<title>(.*?)</title>',html).group(1); d=re.search(r'<meta name="description" content="(.*?)">',html).group(1)
    import html as H
    extra=seo.head(fn,H.unescape(t),H.unescape(d),og,og_type)+ld_tag([breadcrumb_ld(fn)]+(ld or []))
    html=finish(fn,html.replace('<!--SEO-->\n',extra))
    open(OUT+fn,'w').write(html); SAVED[fn]=(H.unescape(t),H.unescape(d))
ESC="const esc=s=>String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));"

PRICES=[('케라마 제도','보트 3회','2명','¥25,000',True,'초보부터 상급자까지 가장 추천','오픈워터 이상'),
('만자','보트 2회','2명','¥23,000',False,'','어드밴스드 이상, 수중 라이트 소지'),
('나키진·모토부','보트 2회','2명','¥25,000',False,'','오픈워터 이상'),
('에몬즈','보트 2회','4명','¥28,000',False,'','어드밴스드 50로그 이상 또는 딥 스페셜티, 전날 체크 다이빙'),
('헤도','보트 2회','4명','¥33,000',False,'','어드밴스드 50로그 이상 또는 드리프트·DSMB 스페셜티, 전날 체크 다이빙')]
INCL='''<div class="incl"><div><b>요금에 포함</b><ul><li>탱크·웨이트</li><li>승선료</li><li>나하 숙소 픽업·드롭</li><li>수중 사진 촬영 무료 서비스</li></ul></div><div><b>준비물</b><ul><li>다이빙 장비 (렌탈 가능)</li><li>식사 및 음료</li><li>수영복, 수건</li><li>멀미약</li></ul></div></div>'''
FRONT=['케라마 제도']
OTHERS='<p class="others"><b>본섬 지역 (만자, 나키진·모토부, 에몬즈, 헤도)</b><br>2일 이상 다이빙하시는 분과 재방문 손님께 따로 안내하는 특별 투어 지역입니다. <a href="tour-fun.html#regions">지역별 요금과 참가 조건 보기</a></p>'
def ptable():
    lv=lambda l:f'<span style="color:#cc3366">{l}</span>' if l=='확인 필요' else l
    rows=''.join(f'<tr{" class=hl" if hl else ""}><td><b style="color:var(--navy)">{a}</b>{f"<span class=s>{tag}</span>" if tag else ""}<span class="m">{lv(l)} · 최소 {m}</span></td><td style="white-space:nowrap">{d}</td><td class="n">{lv(l)}</td><td class="n">{m}부터</td><td class="y">{y}</td></tr>' for a,d,m,y,hl,tag,l in PRICES if a in FRONT)
    return f'<div class="scroll"><table class="ptab"><thead><tr><th>지역</th><th>다이빙</th><th class="n">레벨</th><th class="n">최소 인원</th><th class="y">1인 요금</th></tr></thead><tbody>{rows}</tbody></table></div>'

# ---------- 첫 문의 양식 복사 + 투어 중 답변 안내 (예약·메인·투어 페이지 문의 영역)
ASK_TEXT='\n'.join(['[플레어다이브 문의]','희망 날짜: ','인원: ','코스 (케라마 펀다이빙 / PADI 강습 / 프리다이빙 / 팀 투어): ','자격증 레벨과 로그 수: ','마지막 다이빙 시기: ','숙소 이름: ','장비 렌탈 (풀렌탈 / 일부 / 없음): '])
def ask_box(i='ask'):
    return f'''<div class="askb" id="{i}"><p class="resp"><b>투어 중에는 답변이 늦을 수 있습니다</b> 오전 7시부터 오후 3시 30분 무렵까지는 바다에서 투어를 진행하고 있어 바로 확인하기 어렵습니다. 메시지를 남겨 주시면 투어를 마친 뒤 순서대로 답변드립니다.</p>
<p class="note">아래 양식을 복사해 빈칸을 채워 보내 주시면 한 번에 안내해 드릴 수 있습니다.</p>
<textarea class="ask-t" readonly rows="8" aria-label="문의 양식">{ASK_TEXT}</textarea>
<div class="cta-row"><button class="btn sub ask-copy" type="button">문의 양식 복사</button><a class="btn kakao" href="{KAKAO}">{ICON_KAKAO}카카오톡으로 보내기</a></div>
<p class="toast ask-toast" hidden>복사했습니다. 카카오톡이나 LINE 대화창에 붙여 넣어 주십시오.</p></div>'''
ASKJS='''<script>document.querySelectorAll('.askb').forEach(b=>{const t=b.querySelector('.ask-t'),m=b.querySelector('.ask-toast');b.querySelector('.ask-copy').addEventListener('click',()=>{const done=ok=>{if(!ok){t.focus();t.select();}m.hidden=!ok;window.fdTrack&&fdTrack('copy_inquiry_template',{type:'blank_form'});};navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(t.value).then(()=>done(true),()=>done(false)):done(false);});});</script>'''

# ---------- 유튜브 가볍게 넣기: 사진만 먼저 보이고, 누를 때 영상 플레이어를 불러옵니다. 영상 정보(VideoObject)도 함께 만듭니다.
def yt(vid,title,desc,upload_date):
    html=f'<figure class="yt"><button type="button" class="yt-b" data-id="{vid}" aria-label="{title} 영상 재생"><img src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg" alt="{title}" width="480" height="360" loading="lazy"><span class="yt-p" aria-hidden="true"></span></button><figcaption>{title}</figcaption></figure>'
    ld={"@context":"https://schema.org","@type":"VideoObject","name":title,"description":desc,"thumbnailUrl":f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg","uploadDate":upload_date,"embedUrl":f"https://www.youtube-nocookie.com/embed/{vid}","contentUrl":f"https://www.youtube.com/watch?v={vid}"}
    return html,ld
YTJS='''<script>document.addEventListener('click',e=>{const b=e.target.closest('.yt-b');if(!b)return;const f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+b.dataset.id+'?autoplay=1';f.title=b.getAttribute('aria-label');f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.loading='lazy';b.replaceWith(f);});</script>'''

exec(open(S+'pages_main.py').read())
exec(open(S+'columns.py').read())
exec(open(S+'tours.py').read())
exec(open(S+'policy.py').read())
exec(open(S+'bookform.py').read())

# ---------- 404: 없는 주소로 왔을 때 (Cloudflare가 404 상태로 보여 줌, 검색 제외)
nf=f'''<div class="pt"><div class="wrap"><h1>페이지를 찾을 수 없습니다</h1><p>주소가 바뀌었거나 없어진 페이지입니다. 아래에서 원하시는 안내를 골라 주십시오.</p></div></div>
<section class="band"><div class="wrap">
  <ul class="tcards">{cards}</ul>
  <div class="cta-row" style="margin-top:24px"><a class="btn sub" href="price.html">가격안내</a><a class="btn sub" href="booking.html#avail">공석 달력</a><a class="btn sub" href="faq.html">자주 묻는 질문</a><a class="btn kakao" href="{KAKAO}">{ICON_KAKAO}카카오톡 문의하기</a></div>
</div></section>'''
save('404.html',page('페이지를 찾을 수 없습니다 - 플레어다이브','요청하신 페이지를 찾을 수 없습니다. 오키나와 펀다이빙, PADI 강습, 프리다이빙, 팀 투어 안내로 이동해 주십시오.',nf,''))
print('built')
# ---------- 영어·일본어 페이지 (tools/i18n/build_lang.py, 번역표 tools/i18n/<언어>.json)
sys.path.insert(0,S+'i18n')
import build_lang
LANG_FILES=build_lang.main(list(SAVED))

# ---------- 사이트맵·RSS·llms.txt·robots (worker/site-files.js 로 저장, Workers가 직접 응답)
SKIP_MAP=set(seo.NOINDEX_ALWAYS)  # 검색 금지(noindex) 페이지는 사이트맵에 넣지 않음
mods=[]
for f in PAGES:
    if f in SAVED and f not in SKIP_MAP:
        r=subprocess.run(['git','log','-1','--format=%cs','--',f],cwd=OUT,capture_output=True,text=True).stdout.strip()
        changed=subprocess.run(['git','diff','--quiet','HEAD','--',f],cwd=OUT).returncode!=0
        mods.append((f,seo.TODAY if (changed or not r) else r))
mods+=[(SITE+build_lang.lang_path(l,f),d) for l,fs in LANG_FILES.items() for f,d in list(mods) if f in fs]
rss_items=[(c[0],c[1],c[2],c[6]) for c in LIVE]+[('tour-fun.html',*SAVED['tour-fun.html'],'2026-12-15'),('tour-padi.html',*SAVED['tour-padi.html'],'2026-12-15'),('faq.html',*SAVED['faq.html'],'2026-12-15')]
U=lambda f:SITE+PAGES[f][0]
llms=f'''# 플레어다이브 FLARE DIVE (오키나와 한국어 다이빙 가이드)

> 오키나와 나하를 거점으로 한국인 강사 유병길과 함께하는 팀이 안내하는 스쿠버다이빙·프리다이빙 투어와 PADI 강습입니다. 대표 코스는 케라마 제도 보트 펀다이빙 3회 1인 25,000엔(나하 국제거리 주변 숙소 픽업·드롭 포함)입니다. 손님 개인의 다이빙 보험은 요금에 포함되지 않으며, 개인 다이빙 보험(DAN 등) 가입을 강력히 권장합니다. 모든 금액은 1인 기준 엔화(JPY)입니다.

## 강사
- 유병길 (YOU BYUNGGIL), PADI IDC Staff Instructor #261547, 일본 국가자격 잠수사(潜水士)
- 2009년 프로 라이센스 취득, 2015년부터 오키나와 다이빙 가이드
- Dive Magazine(영국) 수중 사진가 소개 기사: {DIVE_MAG}
- 하루 한 팀만 소규모로 안내합니다. 한국어·일본어 상담

## 펀다이빙 (모두 보트 다이빙)
- 케라마 제도 보트 3회: 1인 25,000엔, 오픈워터 이상, 2명 기준. 1명이면 싱글차지 5,000엔(하루당, 같은 날 합류자가 생기면 없음). 프라이빗 가이드 그룹당 하루 10,000엔
- 포함: 탱크·웨이트, 승선료, 나하 국제거리 주변 숙소 픽업·드롭, 수중 사진 촬영
- 별도: 장비 렌탈, 식사·음료
- 국제거리 주변이 아닌 숙소는 픽업 없이 나하 미에구스쿠(三重城) 항구로 직접 집합
- 케라마 보트에 응급 산소 탑재, 감압증 의심 시 재압 치료 병원(남부도쿠슈카이 병원 등)으로 연계
- 요금에 손님 개인의 다이빙 보험은 포함되지 않음. 만에 하나의 사고에 대비해 개인 다이빙 보험(DAN 등) 가입을 강력히 권장
- 하루 일정(대략): 07:00 나하 숙소 픽업, 08:00 출항, 보트에서 3회 다이빙과 점심, 14:30 귀항, 15:30 숙소 드롭
- 본섬 특별 투어 지역(2일 이상 다이빙 손님과 재방문 손님 전용, 모두 보트 2회, 1인 요금):
  - 만자 23,000엔 (어드밴스드 이상·수중 라이트, 2명부터)
  - 나키진·모토부 25,000엔 (오픈워터 이상, 2명부터)
  - 에몬즈(난파선) 28,000엔 (어드밴스드 50로그 이상 또는 딥 다이빙 스페셜티, 전날 체크 다이빙, 4명부터)
  - 헤도 33,000엔 (어드밴스드 50로그 이상 또는 드리프트·DSMB 스페셜티, 전날 체크 다이빙, 4명부터)
- 오랜만에 다이빙하시는 분(블랭크 다이버): 리프레시 프로그램 +5,000엔, 펀다이빙과 함께 진행
- 체험다이빙(무자격자 대상)은 진행하지 않습니다. 고래 투어는 2027년도 시즌에 진행하지 않습니다

## PADI 강습 (한국어 진행)
- 오픈워터 다이버: 2일, 65,000엔, 전 과정 비치에서 진행. 2명부터 진행(1명이면 싱글차지 코스당 10,000엔, 2명 이상 함께 예약하면 1인 5,000엔 할인), 2일차를 보트로 바꾸면 7,500엔 추가
- 어드밴스드 오픈워터: 2일, 78,000엔, 어드벤처 다이브 5회(1일 보트 승선료 포함)
- PADI 강습은 오픈워터와 어드밴스드만 진행. 라이센스는 PADI 앱 디지털 카드(eCard)로 확인
- 포함: PADI eLearning 교재, 라이센스 발급비, 교육비, 장비 렌탈, 나하 숙소 픽업·드롭
- 예약 시 예약금 대신 1인 20,000엔의 교재 대금(PADI eLearning)을 받음. 교재 특성상 등록 후 환불 불가(기상 악화 포함), 등록한 교재는 다른 PADI 샵에서도 사용 가능

## 프리다이빙
- 보트 종일: 1인 23,000엔, 프리다이빙 라이센스 보유자, 4명부터, 나하 지역 항구 자가집합
- 4명이 모인 일행만 접수. 인원이 모자랄 때 다른 손님과 맞추는 상담은 받지 않음
- 스쿠버다이빙과 프리다이빙은 같은 날 함께 진행하지 않음. 둘 다 하려면 서로 다른 날짜로 예약

## 장비 렌탈
- 풀렌탈 5,000엔(2일차부터 3,500엔), 기본 렌탈 4,000엔(2일차부터 3,000엔), 도수 마스크 1,000엔
- 겨울 방풍 자켓(보트코트)은 희망자에게 무료 대여(수량 한정, 미리 연락). 5mm 웻슈트는 유료 렌탈

## 예약·결제·환불
- 예약 순서: 공석 확인 → 예약 양식 → 예약금 결제 → 확정. 전날·당일 예약 불가
- 예약금: 1인 20,000엔 (Square 카드 결제 링크). 잔금: 다이빙 후 신용카드 또는 엔화 현금
- 투어일 8일 전까지 취소: 예약금 전액 환불 / 7일 전부터: 예약금 환불 불가 / 전날·당일 취소, 연락 없는 불참: 투어 요금 전액
- 기상 악화로 투어 취소: 예약금 전액 환불
- 투어 진행 여부는 손님의 안전을 최우선으로 판단합니다. 당일 일기 예보와 현장의 실제 바다 상황을 함께 확인하고, 안전하게 진행하기 어렵다고 판단되면 저희가 먼저 투어를 취소하고 예약금을 전액 환불해 드립니다. 투어를 진행하기로 한 날에는 보트와 강사가 이미 준비되어 있습니다. 이때 개인 판단으로 당일 취소하시면 투어 요금 100%가 청구되니 양해 부탁드립니다.
- 연령: 만 10세 이상. PADI 강습은 만 65세까지이며 만 60세 이상은 의사 소견서 필수
- 건강: 예약 전에 건강 체크리스트 확인 필수. 펀다이빙 등은 PADI 다이버 메디컬 질의서 기준, 해당 항목이 있으면 의사 소견서
- 소견서 언어: 한국어·일본어·영어. 그 밖의 언어는 PADI 메디컬 양식

## 문의
- 카카오톡 채널 "{KAKAO_NAME}": {KAKAO}
- LINE {LINE_ID}: {LINE_URL}
- 이메일: {EMAIL}

## 페이지
- [메인]({U('index.html')})
- [강사 소개]({U('about.html')})
- [펀다이빙·본섬 지역]({U('tour-fun.html')})
- [PADI 강습]({U('tour-padi.html')})
- [프리다이빙]({U('tour-free.html')})
- [팀 투어]({U('tour-team.html')})
- [가격안내]({U('price.html')})
- [예약하기·공석 달력]({U('booking.html')})
- [자주 묻는 질문]({U('faq.html')})
- [환불 정책]({U('refund.html')})
- [다이버 건강 체크리스트]({U('health.html')})
- [칼럼 목록]({U('column.html')})
'''+''.join(f"- [{c[1]}]({U(c[0])})\n" for c in LIVE)+f'''- [사업자 정보·개인정보]({U('legal.html')})
'''
seo.REDIRECTS['/wp-content/uploads/2025/03/10346K-다이버-메디컬-양식-Diver-Medical-1.pdf']=PDF if PDF.startswith('http') else '/'+PDF
open(OUT+'worker/site-files.js','w').write(seo.worker_module(mods,rss_items,llms))
print('pages',len(SAVED),'sitemap',len(mods))
