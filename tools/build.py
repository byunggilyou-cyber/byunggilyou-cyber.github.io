import re,json
S='/mnt/project-files/homepage-design/'
OUT='/mnt/project-files/homepage-design/'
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
@media(max-width:760px){.mbar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;position:fixed;left:0;right:0;bottom:0;z-index:50;padding:8px 12px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid var(--line);box-shadow:0 -2px 10px rgba(0,0,0,.06)}.mbar .btn{width:100%;justify-content:center;text-align:center}body{padding-bottom:72px}}
.steps{list-style:none;margin:18px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;counter-reset:st}
.steps li{background:#fff;border:1px solid var(--line);border-radius:8px;padding:12px 14px;font-size:15px;counter-increment:st}
.steps li::before{content:counter(st);display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--teal);color:#0a112d;font-weight:700;font-size:14px;margin-right:8px}
.steps b{color:var(--navy);font-weight:500}
@media(max-width:820px){.steps{grid-template-columns:minmax(0,1fr)}}
.bsum{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,48px)}
@media(max-width:820px){.bsum{grid-template-columns:minmax(0,1fr)}}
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
.av-day.s-closed{background:#f1f1f1;color:#a3a3a3}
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
.hotels{columns:2;gap:16px;padding-left:18px;margin:10px 0 14px}.hotels li{margin:4px 0;break-inside:avoid}.hotels a{color:var(--teal-d)}@media(max-width:600px){.hotels{columns:1}}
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
open(OUT+'style.css','w').write(css)

# 공석 달력 데이터 주소: 샵 계정 Apps Script 웹 앱 URL로 교체 (지금은 견본)
AVAIL_URL='/api/avail'
def avail(product='fun',tabs=False,mini=False):
    return f'<div class="avail{" mini" if mini else ""}" data-src="{AVAIL_URL}" data-product="{product}"'+(' data-tabs="1"' if tabs else '')+'></div>'
AVJS='<script src="avail.js" defer></script>'

NAV=[('소개','about.html'),('다이빙 투어','tour.html'),('가격안내','price.html'),('예약하기','booking.html'),('칼럼','column.html'),('FAQ','faq.html')]
def page(title,desc,body,cur,script='',ld=''):
    nav=''.join(f'<a href="{h}"'+(' class="price"' if t=='가격안내' else '')+(' aria-current="page"' if t==cur else '')+f'>{t}</a>' for t,h in NAV)
    return f'''<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><!-- 공개 전 임시: 검색 색인 금지. flaredive.com 공개 때 삭제 -->
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
{ld}</head>
<body>
<header><div class="hd">
  <a class="logo" href="index.html"><img src="img/logo.jpg" alt="FLARE Dive&amp;Travel" width="126" height="43"><small>유병길 강사</small></a>
  <nav aria-label="메인 메뉴">{nav}</nav>
  <a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>문의하기</a>
</div></header>
<main>
{body}
</main>
<footer class="band"><div class="wrap">
  <div><b>FLARE DIVE · 유병길</b><p style="margin-top:6px">PADI IDC Staff Instructor #261547<br>오키나와 케라마·본섬 보트 다이빙</p></div>
  <div><b>문의</b><a href="http://pf.kakao.com/_zFlZd/chat">카카오톡 채팅</a><a href="https://page.line.me/203zwhso">LINE</a><a href="https://www.instagram.com/flare_dive_travel/">Instagram</a><a href="mailto:padi261547@gmail.com">이메일</a></div>
  <div><b>더 보기</b><a href="https://blog.naver.com/flaredive">네이버 블로그</a><a href="https://www.youtube.com/channel/UCfcu0dgi0GXDbDYLTdf3WcA">YouTube</a><a href="column.html">칼럼</a><a href="faq.html">FAQ</a><a href="refund.html">환불 정책</a><a href="health.html">다이버 건강 체크리스트</a><a href="waiver-form.html">면책서류 작성</a></div>
</div></footer>
<div class="mbar" aria-label="빠른 메뉴"><a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>카카오톡 문의</a><a class="btn sub" href="price.html">가격 보기</a></div>
{script}
<script src="chat.js" defer></script>
</body>
</html>
'''
ESC="const esc=s=>String(s).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));"

PRICES=[('케라마 제도','보트 3회','1명','¥25,000',True,'초보부터 상급자까지 가장 추천','오픈워터 이상'),
('만자','보트 2회','2명','¥23,000',False,'','어드밴스드 이상, 수중 라이트 소지'),
('나키진·모토부','보트 2회','2명','¥25,000',False,'','오픈워터 이상'),
('에몬즈','보트 2회','4명','¥28,000',False,'','어드밴스드 50로그 이상 또는 딥 스페셜티, 전날 체크 다이빙'),
('헤도','보트 2회','4명','¥33,000',False,'3회 ¥38,000','어드밴스드 50로그 이상 또는 드리프트·DSMB 스페셜티, 전날 체크 다이빙')]
INCL='''<div class="incl"><div><b>요금에 포함</b><ul><li>다이빙 보험</li><li>탱크·웨이트</li><li>승선료</li><li>나하 숙소 픽업·드롭</li><li>수중 사진 촬영 무료 서비스</li></ul></div><div><b>준비물</b><ul><li>다이빙 장비 (렌탈 가능)</li><li>식사 및 음료</li><li>수영복, 수건</li><li>멀미약</li></ul></div></div>'''
FRONT=['케라마 제도']
OTHERS='<p class="others"><b>본섬 지역 (만자, 나키진·모토부, 에몬즈, 헤도)</b><br>2일 이상 다이빙하시는 분과 재방문 손님께 따로 안내합니다. 일정과 레벨을 카카오톡으로 알려 주십시오.</p>'
def ptable():
    lv=lambda l:f'<span style="color:#cc3366">{l}</span>' if l=='확인 필요' else l
    rows=''.join(f'<tr{" class=hl" if hl else ""}><td><b style="color:var(--navy)">{a}</b>{f"<span class=s>{tag}</span>" if tag else ""}<span class="m">{lv(l)} · 최소 {m}</span></td><td style="white-space:nowrap">{d}</td><td class="n">{lv(l)}</td><td class="n">{m}부터</td><td class="y">{y}</td></tr>' for a,d,m,y,hl,tag,l in PRICES if a in FRONT)
    return f'<div class="scroll"><table class="ptab"><thead><tr><th>지역</th><th>다이빙</th><th class="n">레벨</th><th class="n">최소 인원</th><th class="y">1인 요금</th></tr></thead><tbody>{rows}</tbody></table></div>'

LD=json.dumps({"@context":"https://schema.org","@type":"LocalBusiness","name":"FLARE DIVE 플레어다이브 (유병길 강사)","url":"https://flaredive.com/","areaServed":"Okinawa, Japan","email":"padi261547@gmail.com","founder":{"@type":"Person","name":"유병길","jobTitle":"PADI IDC Staff Instructor #261547"},
 "makesOffer":[{"@type":"Offer","name":f"{a} {d}","price":y.replace('¥','').replace(',',''),"priceCurrency":"JPY"} for a,d,m,y,hl,t,l in PRICES if a in FRONT]+[{"@type":"Offer","name":"PADI 오픈워터 3일","price":"99000","priceCurrency":"JPY"}]},ensure_ascii=False)

SPOTJS="""const S=[
 {n:'케라마 제도',d:'초보부터 상급자까지 가장 추천하는 해상국립공원. 나하 항구에서 보트로 약 1시간, 투명한 시야와 바다거북.',lv:'보트 3회 · 1명부터',ph:['kerama1','kerama2','kerama3']}];
$('spot-list').innerHTML=S.map((x,i)=>`<button class="sp" type="button" data-i="${i}"><img src="img/spots/${x.ph[0]}.jpg" alt="${esc(x.n)} 수중 사진" width="612" height="409" loading="lazy"><span class="t"><h3>${esc(x.n)}</h3><p>${esc(x.d)}</p><span class="lv">${esc(x.lv)}</span><span class="more">사진 ${x.ph.length}장 보기</span></span></button>`).join('');
const lb=$('lb'),rail=$('lb-rail');let cur=0,cnt=0,last=null;
const show=()=>{$('lb-n').textContent=`${cur+1} / ${cnt}`;};
const go=n=>{cur=Math.max(0,Math.min(cnt-1,n));rail.children[cur]?.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});show();};
const open=i=>{const x=S[i];last=document.activeElement;$('lb-t').textContent=x.n;rail.innerHTML=x.ph.map(f=>`<img src="img/spots/${f}.jpg" alt="${esc(x.n)}에서 촬영한 사진">`).join('');cnt=x.ph.length;cur=0;lb.classList.add('on');document.body.style.overflow='hidden';rail.scrollLeft=0;show();$('lb-x').focus();};
const close=()=>{lb.classList.remove('on');document.body.style.overflow='';last&&last.focus();};
$('spot-list').addEventListener('click',e=>{const b=e.target.closest('.sp');if(b)open(+b.dataset.i);});
$('lb-x').addEventListener('click',close);$('lb-p').addEventListener('click',()=>go(cur-1));$('lb-nx').addEventListener('click',()=>go(cur+1));
rail.addEventListener('scroll',()=>{const n=Math.round(rail.scrollLeft/(rail.clientWidth+12));if(n!==cur&&n<cnt){cur=n;show();}},{passive:true});
document.addEventListener('keydown',e=>{if(!lb.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(cur-1);if(e.key==='ArrowRight')go(cur+1);});"""
LB='<div class="lb" id="lb" role="dialog" aria-modal="true" aria-labelledby="lb-t"><div class="bar"><h3 id="lb-t"></h3><button class="x" id="lb-x" aria-label="닫기">×</button></div><div class="rail" id="lb-rail"></div><div class="nav"><button id="lb-p" aria-label="이전 사진">‹</button><span id="lb-n"></span><button id="lb-nx" aria-label="다음 사진">›</button></div></div>'

# ---------- index
idx=f'''<section class="hero">
  <img src="img/reef.jpg" alt="오키나와 바다 산호초 위를 지나는 다이버와 물고기 떼" width="768" height="512" fetchpriority="high">
  <div class="txt wrap">
    <h1>오키나와 다이빙, 한국인 강사가 직접 안내합니다</h1>
    <p class="hook">케라마 제도 보트 3회 <b>¥25,000</b><span>나하 국제거리 주변 숙소 픽업·드롭 포함</span></p>
    <div class="cta"><a class="btn kakao big" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>카카오톡 문의하기</a><a class="tlink" href="booking.html#avail">공석 달력 보기</a><a class="tlink" href="#price">요금과 조건 보기</a></div>
  </div>
</section>
<div class="facts"><ul class="chips">
  <li>PADI IDC Staff Instructor #261547</li>
  <li>2009년 프로 라이센스 취득</li>
  <li>2015년부터 오키나와 다이빙 가이드</li>
  <li>나하 국제거리 주변 숙소 픽업·드롭</li>
</ul></div>

<section class="band sec plan" id="price"><div class="wrap">
  <div class="head"><span class="eb">FUN DIVING</span><h2>케라마 제도 펀다이빙</h2><p>오키나와에서 초보자부터 상급자까지 가장 폭넓게 추천하는 해상국립공원입니다. 나하 항구에서 보트로 약 1시간, 투명한 시야와 바다거북을 만날 수 있습니다.</p></div>
  <div class="prod">
    <div class="spots one" id="spot-list"></div>
    <div class="card pbox">
      <p class="pp"><span>1인 요금</span><b>¥25,000</b></p>
      <ul class="cond"><li><b>다이빙</b>보트 3회</li><li><b>레벨</b>오픈워터 이상</li><li><b>인원</b>1명부터 출발</li><li><b>일정</b>07:00 픽업 → 15:30 드롭</li></ul>
      <p class="inc"><b>포함</b>다이빙 보험, 탱크·웨이트, 승선료, 나하 숙소 픽업·드롭, 수중 사진 촬영</p>
      <p class="inc"><b>별도</b>장비 렌탈 (풀렌탈 ¥5,000, 2일차부터 ¥3,500)</p>
      <div class="cta-row"><a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>카카오톡 문의하기</a></div>
      <p class="links"><a href="price.html">요금 세부 조건</a><a href="booking.html#day">하루 일정</a><a href="column-kerama.html">케라마 다이빙 가이드</a></p>
    </div>
  </div>
  {OTHERS}
</div></section>

<section class="band sec" id="about"><div class="wrap">
  <div class="head"><span class="eb">INSTRUCTOR</span><h2>강사 소개</h2></div>
  <div class="why">
  <figure><img src="img/yoo.jpg" alt="보트 위의 유병길 강사" width="428" height="576" loading="lazy"><figcaption>대표강사 유병길 · PADI IDC Staff Instructor #261547</figcaption></figure>
  <div>
    <h2>바다에서 가장 믿을 수 있는 강사이고자 합니다</h2>
    <p class="lead">한 분 한 분의 다이빙을 직접 챙깁니다.</p>
    <ul class="pts" style="grid-template-columns:minmax(0,1fr)">
      <li><b>안전과 장비</b><span>그날의 바다와 손님 컨디션을 보고 포인트를 정하며, 렌탈 장비는 정기적으로 점검합니다.</span></li>
      <li><b>현지 다이빙 보트와의 연계</b><span>같은 지역이라도 보트에 따라 포인트와 성격이 다르기에, 손님의 레벨과 스타일에 맞는 보트를 고릅니다.</span></li>
      <li><b>숙소 픽업·드롭</b><span>나하 국제거리 주변 숙소에서 아침에 출발하고, 다이빙 후 숙소까지 모셔다 드립니다.</span></li>
    </ul>
    <p style="margin-top:20px"><a class="btn sub" href="about.html">강사 소개 더 보기</a></p>
  </div>
  </div>
</div></section>

<section class="band sec plan" id="booking"><div class="wrap">
  <div class="head"><span class="eb">BOOKING</span><h2>예약과 자주 묻는 질문</h2></div>
  <div class="bsum">
  <div class="card">
    <h3>예약 안내</h3>
    <ol class="steps" style="grid-template-columns:minmax(0,1fr)">
      <li><b>공석 확인</b></li><li><b>예약 양식 작성</b></li><li><b>예약금 결제</b> · 인원 × ¥20,000</li><li><b>예약 확정</b></li>
    </ol>
    <p class="note">픽업 가능 지역: 나하 국제거리 주변 숙소</p>
    <div class="cta-row"><a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>카카오톡 문의하기</a><a class="btn sub" href="booking.html">예약 안내 자세히</a></div>
  </div>
  <div class="card">
    <h3>자주 묻는 질문</h3>
    <div id="faq-list" style="margin-top:8px"></div>
    <p style="margin-top:18px"><a href="faq.html" style="color:var(--teal-d);font-weight:500">전체 FAQ 보기</a></p>
  </div>
  </div>
</div></section>
'''+LB
idxjs='''<script src="faq-data.js"></script>
<script>
{
const $=s=>document.getElementById(s);
'''+ESC+'''
const TOP=['수영을 못 해도 다이빙을 할 수 있나요?','꼭 챙겨야 할 준비물이 있나요?','예약금이 있나요?','투어 전날 / 당일 예약도 가능한가요?','숙소로 픽업 해주시나요?'];
const all=(window.FAQ||[]).flatMap(g=>g[1]);
$('faq-list').innerHTML=TOP.map(q=>all.find(x=>x[0]===q)).filter(Boolean).map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');
'''+SPOTJS+'''
}
</script>'''
open(OUT+'index.html','w').write(page('오키나와 스쿠버다이빙 · 한국인 강사 유병길 - 플레어다이브','오키나와 케라마·본섬 보트 펀다이빙과 PADI 강습. 한국인 강사가 직접 안내하며 나하 국제거리 주변 숙소 픽업·드롭을 제공합니다. 케라마 보트 3회 25,000엔.',idx,'',idxjs,f'<script type="application/ld+json">{LD}</script>\n'))

# ---------- price
PADI=[('PADI 오픈워터 다이버','3일','수영장 및 비치','¥99,000',False),('PADI 어드밴스드 오픈워터 다이버','2일','5회 (1일 보트 승선료 포함)','¥78,000',True),('PADI 레스큐 다이버','2일','4회','¥87,000',True),('EFR (응급처치)','0.5일','–','¥20,000',True)]  # 다이브마스터는 숨김(12/8 유님)
padi=''.join(f'<tr><td><b style="color:var(--navy)">{a}</b></td><td class="n">{b}</td><td>{c}</td><td class="y">{y}</td></tr>' for a,b,c,y,q in PADI)
RENT=[('BCD','¥1,000'),('호흡기','¥1,000'),('웻슈트','¥1,000'),('오리발','¥500'),('부츠','¥500'),('스노클','¥500'),('마스크','¥500'),('도수 마스크','¥1,000'),('수중 카메라 (메모리카드 별도)','¥4,000'),('수중 라이트','¥1,000'),('다이브 컴퓨터','¥2,000'),('나이트록스 (1탱크당)','¥1,500')]
rent=''.join(f'<tr><td>{a}</td><td class="y" style="font-size:16px">{y}</td></tr>' for a,y in RENT)
pr=f'''<div class="pt"><div class="wrap"><h1>가격안내</h1><p>모든 펀다이빙은 보트 다이빙으로 진행합니다. 요금은 1인 기준이며 나하 숙소 픽업·드롭이 포함되어 있습니다.</p></div></div>
<section class="band"><div class="wrap">
  <h2>펀다이빙</h2>
  <div style="margin-top:16px">{ptable()}</div>
  {OTHERS}
  {INCL}
  <ul class="note" style="padding-left:18px;display:grid;gap:4px">
    <li>케라마 제도는 1명부터 출발합니다. 1인 참가 시 싱글차지 ¥5,000이 추가되며, 같은 날 다른 예약자가 합류하면 받지 않습니다.</li>
    <li>프라이빗 가이드를 원하시면 그룹당 ¥10,000이 추가됩니다.</li>
  </ul>
</div></section>
<section class="band plan" id="padi"><div class="wrap">
  <h2>PADI 강습</h2>
  <p class="note">전 과정 한국어로 진행합니다. IDC Staff Instructor로서 강사 과정도 상담 가능합니다.</p>
  <div class="scroll" style="margin-top:16px;background:#fff"><table class="ptab"><thead><tr><th>강습</th><th class="n">기간</th><th>다이빙</th><th class="y">요금</th></tr></thead><tbody>{padi}</tbody></table></div>
  <p class="note">스페셜티 코스와 패키지 구성은 문의해 주십시오.</p>
</div></section>
<section class="band" id="rental"><div class="wrap bsum">
  <div>
    <h2>장비 렌탈</h2>
    <div class="scroll" style="margin-top:16px"><table class="ptab"><thead><tr><th>세트</th><th class="y">요금</th></tr></thead><tbody>
      <tr class="hl"><td><b style="color:var(--navy)">풀렌탈</b><span class="c" style="display:block">기본 렌탈 + 다이브 컴퓨터, 라이트</span></td><td class="y">¥5,000<span class="s" style="text-align:right">2일차부터 ¥3,500</span></td></tr>
      <tr><td><b style="color:var(--navy)">기본 렌탈</b><span class="c" style="display:block">BC, 호흡기, 슈트, 스노클, 마스크, 부츠, 핀</span></td><td class="y">¥4,000<span class="s" style="text-align:right">2일차부터 ¥3,000</span></td></tr>
    </tbody></table></div>
  </div>
  <div>
    <h2 style="font-size:22px;margin-top:8px">개별 장비</h2>
    <div class="scroll" style="margin-top:12px"><table class="ptab"><tbody>{rent}</tbody></table></div>
  </div>
</div></section>
<section class="band plan" id="team"><div class="wrap">
  <h2>팀 투어 (4인 이상)</h2>
  <p class="note">스쿠버·프리다이빙 팀 일정을 구성해 드립니다. 단체 할인과 강사 팀 투어 특별가가 있으며, 일정과 요금은 별도로 상담합니다.</p>
  <div class="cta-row"><a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>팀 투어 문의</a></div>
</div></section>
<div style="padding:16px max(5vw,16px) 24px"><p class="sample wrap" style="margin-top:0">PADI 강습(오픈워터 제외)과 개별 렌탈 요금은 기존 홈페이지 가격표에서 옮겼습니다.</p></div>'''
open(OUT+'price.html','w').write(page('오키나와 다이빙 가격 · 케라마 펀다이빙 요금 - 플레어다이브','케라마 보트 3회 25,000엔부터. 지역별 펀다이빙, 오픈워터 3일 99,000엔, 장비 렌탈 요금과 포함사항을 안내합니다.',pr,'가격안내'))

# ---------- booking
bk='''<div class="pt"><div class="wrap"><h1>예약하기</h1><p>공석 확인부터 예약 확정까지의 흐름과 당일 일정, 픽업 안내입니다.</p></div></div>
<section class="band plan" id="avail"><div class="wrap">
  <div class="head"><h2>공석 달력</h2><p>날짜를 누르면 그날 가능한 프로그램이 나옵니다. 1인 강사가 하루 한 팀만 안내하므로, 다른 투어가 있는 날은 마감으로 표시됩니다.</p></div>
  '''+avail('all')+'''
</div></section>
<section class="band"><div class="wrap">
  <h2>예약 흐름</h2>
  <ol class="steps">
    <li><b>공석 확인</b><br><span class="c" style="font-size:14px;color:#555">위 <a href="#avail" style="color:var(--teal-d)">공석 달력</a>을 보고 <a href="http://pf.kakao.com/_zFlZd/chat" style="color:var(--teal-d)">카카오톡</a>으로 날짜, 인원, 코스를 알려 주십시오.</span></li>
    <li><b>예약 양식 작성</b><br><span style="font-size:14px;color:#555">레벨, 마지막 다이빙 시기, 렌탈 사이즈 등. 작성 전에 <a href="health.html" style="color:var(--teal-d)">건강 체크리스트</a>를 확인해 주십시오.</span></li>
    <li><b>예약금 결제</b><br><span style="font-size:14px;color:#555">인원 × ¥20,000 결제 링크(Square)를 메일로 보내 드립니다.</span></li>
    <li><b>예약 확정</b><br><span style="font-size:14px;color:#555">결제 확인 후 확정 메일과 안내문을 보내 드립니다.</span></li>
  </ol>
  <div class="links" style="margin-top:16px"><a class="l" href="refund.html">환불 정책</a><a class="l" href="health.html">다이버 건강 체크리스트</a></div>
</div></section>
<section class="band plan" id="plan"><div class="wrap">
  <div class="head"><h2>예상 요금 계산</h2><p>날짜별 공석은 위 공석 달력에서 확인하실 수 있습니다.</p></div>
  <form class="card" id="calc" onsubmit="return false" style="max-width:640px">
    <label for="c-course">코스</label>
    <select id="c-course"></select>
    <div class="row">
      <div><label for="c-date">날짜</label><input type="date" id="c-date" value="2027-05-15"></div>
      <div><label for="c-n">인원</label><input type="number" id="c-n" min="1" max="12" value="2"></div>
      <div><label for="c-r">풀렌탈 인원</label><input type="number" id="c-r" min="0" max="12" value="1"></div>
    </div>
    <label class="chk" id="c-privrow"><input type="checkbox" id="c-priv"> 프라이빗 가이드 (그룹당 +¥10,000)</label>
    <div class="sum" id="c-sum" aria-live="polite"></div>
    <div class="cta-row"><a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>이 내용으로 문의하기</a></div>
  </form>
</div></section>
<section class="band" id="day"><div class="wrap bsum">
  <div>
    <h2>하루 일정</h2>
    <p class="note">케라마 제도 보트 다이빙 기준입니다. 보트에서 3회 다이빙 후 돌아오며, 중도 하선은 불가합니다. 본섬 지역은 이동 거리에 따라 픽업 시간과 일정이 달라집니다.</p>
    <p class="note">대략적인 일정이며, 현지 상황에 따라 일부 변경될 수 있습니다.</p>
  </div>
  <ol class="sched">
    <li><b>07:00</b><span>나하 숙소 픽업</span></li>
    <li><b>07:30</b><span>항구 도착, 장비 세팅 및 다이빙 브리핑</span></li>
    <li><b>08:00</b><span>케라마 제도로 출항</span></li>
    <li><b>09:00</b><span>케라마 도착, 1회 다이빙</span></li>
    <li><b>10:00</b><span>포인트 이동, 2회 다이빙</span></li>
    <li><b>11:00</b><span>보트에서 점심 식사</span></li>
    <li><b>12:00</b><span>3회 다이빙</span></li>
    <li><b>14:30</b><span>항구 도착, 로그 작성</span></li>
    <li><b>15:30</b><span>숙소 드롭</span></li>
  </ol>
</div></section>
<section class="band plan" id="pickup"><div class="wrap bsum">
  <div class="box" style="background:#fff"><h3>픽업 가능 지역</h3><p>나하 국제거리 주변 숙소</p></div>
  <div class="box" style="background:#fff"><h3>추천 숙소</h3><p>픽업이 편리한 국제거리 주변 숙소입니다. 이름을 누르면 구글 지도가 열립니다.</p><ul class="hotels"><li><a href="https://maps.app.goo.gl/fv5Pz4wspKC5cGJx9" rel="noopener" target="_blank">호텔 아베스트 나하 코쿠사이도오리</a></li><li><a href="https://maps.app.goo.gl/gPDKEZthrLavDnVVA" rel="noopener" target="_blank">알몬트 호텔 나하 겐초마에</a></li><li><a href="https://maps.app.goo.gl/4jNj14BUwER7gUhV8" rel="noopener" target="_blank">호텔 그레이스리 나하</a></li><li><a href="https://maps.app.goo.gl/xiFQZgSc6AHDCKHQ8" rel="noopener" target="_blank">호텔 콜렉티브</a></li><li><a href="https://maps.app.goo.gl/kyNPUSa92k4MefGU8" rel="noopener" target="_blank">HOTEL LANTANA Naha Kokusai Street</a></li><li><a href="https://maps.app.goo.gl/qGm2rxyKvRrPsPQG7" rel="noopener" target="_blank">호텔 JAL시티 나하</a></li><li><a href="https://maps.app.goo.gl/BX1RFiaJvR8bbqNC7" rel="noopener" target="_blank">호텔 아트 스테이 나하</a></li><li><a href="https://maps.app.goo.gl/FZGes7kuFwzHBTd88" rel="noopener" target="_blank">JR 규슈 호텔 블라섬 나하</a></li><li><a href="https://maps.app.goo.gl/g8JfAhFstn5wJv4d7" rel="noopener" target="_blank">STRATA Naha</a></li><li>마이플레이스 게스트하우스</li></ul><p class="note" style="margin-top:0">그 외 숙소도 가능하지만, 픽업·드롭 가능 여부는 카카오톡으로 문의해 주십시오.</p><p>픽업은 대체로 오전 7시 전후로 이른 편이라 호텔 조식은 어려울 수 있습니다. 전날 편의점에서 아침과 점심을 준비해 두시길 권합니다.</p></div>
</div></section>'''
bkjs='''<script>
{
const C=[
 {id:'kerama',n:'케라마 제도 (보트 3회)',p:25000,min:1,single:5000,priv:10000}];
const $=s=>document.getElementById(s);
const yen=v=>'¥'+v.toLocaleString('ko-KR');
$('c-course').innerHTML=C.map(c=>`<option value="${c.id}">${c.n} · ${yen(c.p)}</option>`).join('');
const calc=()=>{
  const c=C.find(x=>x.id===$('c-course').value);
  const n=Math.max(1,Math.min(12,parseInt($('c-n').value,10)||1));
  const r=Math.max(0,Math.min(n,parseInt($('c-r').value,10)||0));
  $('c-privrow').style.display=c.priv?'flex':'none';
  const priv=c.priv&&$('c-priv').checked?c.priv:0;
  const single=c.single&&n===1&&!priv?c.single:0;
  const base=c.p*n,rent=r*5000,tot=base+single+priv+rent,dep=n*20000;
  let h=`<div><span>${c.n} × ${n}명</span><span class="n">${yen(base)}</span></div>`;
  if(single)h+=`<div><span>싱글차지 (합류자 발생 시 없음)</span><span class="n">${yen(single)}</span></div>`;
  if(priv)h+=`<div><span>프라이빗 가이드</span><span class="n">${yen(priv)}</span></div>`;
  if(rent)h+=`<div><span>풀렌탈 × ${r}명</span><span class="n">${yen(rent)}</span></div>`;
  h+=`<div class="tot"><span>합계</span><span class="n">${yen(tot)}</span></div>`;
  h+=`<div><span>예약금 (${n}명 × ¥20,000)</span><span class="n">${yen(dep)}</span></div>`;
  if(n<c.min)h+=`<p class="warn">${c.min}명부터 출발하는 코스입니다. 다른 예약자와의 합류 여부는 문의해 주십시오.</p>`;
  $('c-sum').innerHTML=h;
};
['c-course','c-n','c-r','c-priv'].forEach(id=>$(id).addEventListener('input',calc));
calc();
}
</script>'''
open(OUT+'booking.html','w').write(page('오키나와 다이빙 예약 · 나하 픽업 안내 - 플레어다이브','공석 확인부터 예약 확정까지 4단계. 나하 국제거리 주변 숙소 픽업, 하루 일정, 예상 요금을 안내합니다.',bk,'예약하기',bkjs+AVJS))

# ---------- about
ab='''<section class="band"><div class="wrap why">
  <figure><img src="img/yoo.jpg" alt="보트 위의 유병길 강사" width="428" height="576"><figcaption>대표강사 유병길</figcaption></figure>
  <div>
    <h1 style="font-size:clamp(28px,4vw,40px)">바다에서 가장 믿을 수 있는 강사이고자 합니다</h1>
    <p class="lead">2009년 프로 라이센스를 취득했고, 2015년부터 오키나와에서 다이빙 가이드로 일하고 있습니다. 케라마 제도부터 본섬 최북단까지, 한 분 한 분의 다이빙을 직접 챙깁니다.</p>
    <ul class="pts">
      <li><b>안전 제일</b><span>그날의 바다 상태와 손님 컨디션을 보고 포인트를 정합니다.</span></li>
      <li><b>철저히 관리된 장비</b><span>모든 렌탈 장비는 정기적인 점검과 수리를 거칩니다.</span></li>
      <li><b>소규모 안내</b><span>처음이거나 오랜만에 다이빙하시는 분도 불안하지 않도록 천천히 진행합니다.</span></li>
      <li><b>케라마부터 본섬 전역까지</b><span>2015년부터 오키나와 곳곳의 바다를 안내해 왔습니다.</span></li>
      <li><b>현지 다이빙 보트와의 연계</b><span>손님의 레벨과 리퀘스트에 맞춰 목적지와 보트를 정합니다. 같은 지역이라도 보트에 따라 포인트와 성격이 다르기에, 손님의 스타일에 맞는 다이빙을 안내합니다.</span></li>
      <li><b>숙소 픽업·드롭</b><span>나하 국제거리 주변 숙소에서 아침에 출발하고, 다이빙 후 숙소까지 모셔다 드립니다.</span></li>
    </ul>
  </div>
</div></section>
<section class="band plan"><div class="wrap">
  <h2>자격</h2>
  <p class="note">PADI Dive Instructor #261547 · IDC Staff Instructor · 일본 잠수사</p>
  <div style="margin-top:10px"><span class="chip">Peak Performance Buoyancy</span><span class="chip">Digital Underwater Photographer</span><span class="chip">Enriched Air Diver</span><span class="chip">Deep Diver</span><span class="chip">Drift Diver</span><span class="chip">Night Diver</span><span class="chip">Sidemount Diver</span><span class="chip">Equipment Specialist</span><span class="chip">Project AWARE</span><span class="chip">AWARE Coral Reef Conservation</span></div>
  <p class="sample">자격 목록은 기존 소개 페이지에서 옮겼습니다.</p>
</div></section>'''
open(OUT+'about.html','w').write(page('오키나와 한국인 다이빙 강사 유병길 - 플레어다이브','PADI IDC Staff Instructor 유병길. 2009년 프로 라이센스 취득, 2015년부터 오키나와 다이빙 가이드.',ab,'소개'))

# ---------- faq
fq='''<div class="pt"><div class="wrap" style="max-width:860px"><h1>자주 묻는 질문</h1><p class="sample">기존 홈페이지 FAQ를 옮겼습니다. 현재 운영과 다른 항목만 고치고 <span class="q">수정</span>으로 표시했습니다.</p></div></div>
<section class="band" style="padding-top:8px"><div class="wrap" style="max-width:860px">
  <div id="faq-list"></div>
  <div class="cta-row"><a class="btn kakao" href="http://pf.kakao.com/_zFlZd/chat"><svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>카카오톡 문의하기</a><a class="btn sub" href="booking.html">예약 안내</a></div>
</div></section>'''
fqjs='''<script src="faq-data.js"></script>
<script>
{
'''+ESC+'''
const FAQ=window.FAQ||[];
document.getElementById('faq-list').innerHTML=FAQ.map(([g,items])=>`<div class="faqg"><h2 style="font-size:20px;color:var(--teal-d);margin-top:20px">${esc(g)}</h2>${items.map(([q,a,m])=>`<details><summary>${esc(q)}${m?' <span class="q">수정</span>':''}</summary><p>${esc(a)}</p></details>`).join('')}</div>`).join('');
const ld=document.createElement('script');ld.type='application/ld+json';ld.textContent=JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":FAQ.flatMap(g=>g[1]).map(([q,a])=>({"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}}))});document.head.appendChild(ld);
}
</script>'''
open(OUT+'faq.html','w').write(page('오키나와 다이빙 자주 묻는 질문 - 플레어다이브','수영 실력, 준비물, 예약금, 픽업, 겨울 다이빙 등 오키나와 다이빙에 관해 자주 받는 질문을 정리했습니다.',fq,'FAQ',fqjs))
exec(open(S+'columns.py').read())
exec(open(S+'tours.py').read())
exec(open(S+'policy.py').read())
print('built')
