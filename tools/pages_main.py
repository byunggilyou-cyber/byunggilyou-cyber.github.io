import re
# 메인·가격·예약·소개·FAQ 페이지 (build.py에서 exec. page, save, PRICES, INCL, OTHERS, ptable, ESC 사용)
KB=lambda t='카카오톡 문의하기',cls='': f'<a class="btn kakao{cls}" href="{KAKAO}">{ICON_KAKAO}{t}</a>'

# 대문 동영상: 파일을 img/ 에 넣고 이름을 적으면 켜집니다. 비워 두면 사진만 보입니다.
# 권장: 가로 1280px, 8~13초 무음 반복, H.264 MP4 3.5MB 이하 + 같은 장면 WebM(선택). 첫 장면 사진(POSTER)은 꼭 둡니다.
HERO_VIDEO='img/hero.mp4'  # 12/17 유님 원본 4K 7개에서 바다거북·물고기 떼·동굴 장면, 손떨림 보정·색보정
HERO_VIDEO_WEBM=''     # 예: 'img/hero.webm'
HERO_POSTER='img/okinawa-coral-reef-diver.jpg'

def hero_media():
    img=f'<img src="{HERO_POSTER}" alt="오키나와 바다 산호초 위를 지나는 다이버와 물고기 떼" width="768" height="512" fetchpriority="high">'
    if not HERO_VIDEO: return img
    src=(f'<source data-src="{HERO_VIDEO_WEBM}" type="video/webm">' if HERO_VIDEO_WEBM else '')+f'<source data-src="{HERO_VIDEO}" type="video/mp4">'
    return f'<div class="hmedia">{img}<video class="hvid" muted loop playsinline preload="none" poster="{HERO_POSTER}" aria-hidden="true" tabindex="-1">{src}</video></div>'
# 느린 회선(로밍 2G·3G), 데이터 절약 모드, 움직임 줄이기 설정이면 동영상을 받지 않고 사진만 보여 줍니다.
HEROJS='''<script>
(()=>{const v=document.querySelector('.hvid');if(!v)return;const c=navigator.connection||{};
if(c.saveData||/2g|3g/.test(c.effectiveType||'')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const go=()=>{v.querySelectorAll('source').forEach(s=>s.src=s.dataset.src);v.load();v.play().then(()=>v.classList.add('on')).catch(()=>{});};
if(document.readyState==='complete')setTimeout(go,300);else addEventListener('load',()=>setTimeout(go,300));})();
</script>''' if HERO_VIDEO else ''

def faq_item(q,a,links):
    l=''.join(f' <a href="{h}">{t}</a>' for t,h in links)
    return f'<details><summary>{q}</summary><p>{a}{(" "+l) if l else ""}</p></details>'
ALLQ={q:(q,a,l) for g,items in FAQ for q,a,l in items}
def faq_ld(qs): return {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a,l in qs]}

# 상담봇 자료용 faq-data.js (FAQ 원본은 tools/faq_data.py)
open(OUT+'faq-data.js','w').write('// 자동 생성: tools/faq_data.py 를 고치고 build.py 실행\nwindow.FAQ='+json.dumps([[g,[[q,a] for q,a,l in items]] for g,items in FAQ],ensure_ascii=False)+';\n')

ORG_LD={"@context":"https://schema.org","@graph":[{**BUSINESS,**BUSINESS_EXTRA},PERSON]}
KER=[p for p in PRICES if p[0]=='케라마 제도'][0]
COND=f'<ul class="cond"><li><b>다이빙</b>보트 3회</li><li><b>레벨</b>{KER[6]}</li><li><b>인원</b>2명 기준 (1명은 싱글차지 ¥5,000)</li><li><b>일정</b>07:00 픽업 → 15:30 드롭</li></ul>'
INC_LINE='<p class="inc"><b>포함</b>탱크·웨이트, 승선료, 나하 숙소 픽업·드롭, 수중 사진 촬영</p><p class="inc"><b>별도</b>장비 렌탈 (풀렌탈 ¥5,000, 2일차부터 ¥3,500), 식사</p>'
KPH=['kerama1','kerama2','kerama3']
SPOT_BTN=f'<button class="sp" type="button" data-i="0"><img src="img/spots/{sp(KPH[0])}" alt="케라마 제도 수중 사진" width="612" height="409" loading="lazy"><span class="t"><h3>케라마 제도</h3><span class="more">사진 {len(KPH)}장 보기</span></span></button>'
SPOTJS="""const S=[{n:'케라마 제도',ph:"""+json.dumps([sp(x) for x in KPH])+"""}];
const lb=$('lb'),rail=$('lb-rail');let cur=0,cnt=0,last=null;
const show=()=>{$('lb-n').textContent=`${cur+1} / ${cnt}`;};
const go=n=>{cur=Math.max(0,Math.min(cnt-1,n));rail.children[cur]?.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});show();};
const open=i=>{const x=S[i];last=document.activeElement;$('lb-t').textContent=x.n;rail.innerHTML=x.ph.map(f=>`<img src="img/spots/${f}" alt="${esc(x.n)}에서 촬영한 사진">`).join('');cnt=x.ph.length;cur=0;lb.hidden=false;lb.classList.add('on');document.body.style.overflow='hidden';rail.scrollLeft=0;show();$('lb-x').focus();};
const close=()=>{lb.classList.remove('on');lb.hidden=true;document.body.style.overflow='';last&&last.focus();};
$('spot-list').addEventListener('click',e=>{const b=e.target.closest('.sp');if(b)open(+b.dataset.i);});
$('lb-x').addEventListener('click',close);$('lb-p').addEventListener('click',()=>go(cur-1));$('lb-nx').addEventListener('click',()=>go(cur+1));
rail.addEventListener('scroll',()=>{const n=Math.round(rail.scrollLeft/(rail.clientWidth+12));if(n!==cur&&n<cnt){cur=n;show();}},{passive:true});
document.addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')go(cur-1);if(e.key==='ArrowRight')go(cur+1);});"""
LB='<div class="lb" id="lb" role="dialog" aria-modal="true" aria-labelledby="lb-t" hidden><div class="bar"><h3 id="lb-t">사진</h3><button class="x" id="lb-x" aria-label="닫기">×</button></div><div class="rail" id="lb-rail"></div><div class="nav"><button id="lb-p" aria-label="이전 사진">‹</button><span id="lb-n"></span><button id="lb-nx" aria-label="다음 사진">›</button></div></div>'

# ---------- index
WHY=[('공인 자격을 갖춘 전문 강사','PADI IDC Staff Instructor #261547<br>일본 국가자격 잠수사'),
 ('소규모 팀 안내','유병길 강사와 함께하는 팀<br>상담·일정은 대표강사가 직접'),
 ('나하 숙소 픽업·드롭','국제거리 주변 숙소<br>렌터카 없이 참가'),
 ('수중 사진 무료','탱크·웨이트·승선료 포함<br>사진은 투어 후 전달')]
# 케라마 제도의 장점 (메인 가격 구역에 표시)
KSTR=[('해상국립공원','2014년 국립공원으로 지정된 바다. 산호초가 잘 보존되어 있습니다.'),
 ('케라마 블루','맑은 날 시야가 20~30m에 이르는 투명한 바다입니다.'),
 ('바다거북','바다거북과 흰동가리를 만날 확률이 높습니다.'),
 ('다양한 지형','산호 군락부터 아치·동굴 지형까지 포인트가 다양합니다.'),
 ('초보부터 상급자까지','잔잔한 만부터 드리프트 포인트까지 레벨에 맞춰 고릅니다.'),
 ('나하에서 보트 1시간','숙소 픽업 후 나하 항구에서 바로 출항합니다.')]
KSTR_HTML='<ul class="kstr">'+''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a,b in KSTR)+'</ul>'
AI_BAND=f'''<section class="aib" aria-labelledby="aib-h"><div class="wrap">
  <div class="aib-t"><span class="aib-badge">24시간</span><h2 id="aib-h">AI 상담으로 바로 확인하십시오</h2><p>공석 확인, 요금 계산, 예약 방법을 밤에도 바로 안내합니다. 강사가 바다에 있는 낮 시간에도 기다리지 않으셔도 됩니다.</p></div>
  <div class="aib-c"><button type="button" class="btn aib-go" data-chat="">AI 상담 시작하기</button>
  <div class="aib-q"><button type="button" data-chat="이번 달 펀다이빙 공석이 있나요?">이번 달 공석</button><button type="button" data-chat="2명이 케라마 2일, 풀렌탈이면 얼마인가요?">요금 계산</button><button type="button" data-chat="예약은 어떻게 하나요?">예약 방법</button></div></div>
</div></section>'''
FIT=[('라이센스가 없는 분','PADI 오픈워터 과정','2일 · ¥65,000 · 전 과정 비치에서 한국어로 진행. 체험다이빙은 진행하지 않습니다.','tour-padi.html'),
 ('라이센스가 있는 분','케라마 제도 펀다이빙','보트 3회 · ¥25,000 · 오픈워터 이상, 2명 기준','tour-fun.html'),
 ('프리다이빙 라이센스가 있는 분','프리다이빙 보트 종일','¥23,000 · 4명부터 진행','tour-free.html'),
 ('4명 이상 일행','팀 투어','스쿠버·프리다이빙 맞춤 일정, 본섬 지역 포함 구성','tour-team.html')]
# 손님 후기: 구글 지도 리뷰 중 유님 기준(강사 이름 없거나 유병길 강사만, 사진 있는 리뷰)으로 고른 것. 12/16 수집, 이름은 일부 가림.
REVIEWS=[('덕○','2026년 10월','펀다이빙','사장님이 정말 꼼꼼하시고 체계적이십니다. 조류에 맞춰 그때그때 최적의 다이빙 코스를 만드셔서 정말 힘들지 않게 다이빙했습니다. 포인트들 특징을 잘 알려주셔서 한 번 한 번 다이빙이 정말 알찼네요.'),
 ('박○○','2026년 10월','오픈워터','친절하신 강사님 덕분에 오픈워터 과정 무사히 마쳤습니다! 차근차근 전문적으로 알려주셔서 천천히 따라가면서 배우다 보니 완전 즐길 수 있게 됐어요.'),
 ('Q○○','2026년 9월','펀다이빙','운이 너무 좋게 거북이도 만나서 같이 수영하고, 쌤이 사진 영상도 잘 찍어주셔서 너무 뜻깊고 행복한 시간이었습니다.'),
 ('강○○','2026년 7월','프리다이빙','플레어다이브를 통해 알게 된 나키진 산호군락! 미야코지마, 이시가키 다 다녀왔는데 오늘 프리다이빙 포인트 순위가 바뀌었습니다.'),
 ('D○○','2023년','펀다이빙','홈페이지에 있는 헤도 사진 보고 반해서 예약했어요. 대표님 너무 친절하시고 역시 사진 잘 찍어 주시고! 해양생물들도 다양하게 많이 봤어요.'),
 ('Y○○','2023년 4월','펀다이빙','대표님이 소규모로 안전하고 즐겁고 배울 것 많은 다이빙을 진행해 주셨어요. 오키나와의 바닷속이 너무 예뻐서 다시 와서 다이빙하고 싶다는 생각이 들었습니다.')]
GMAP_REVIEW='https://maps.app.goo.gl/nLRw4zSD1F7jPdAr5'
STARS='<span class="st" aria-hidden="true">★★★★★</span>'
# 구글 지도 후기와 같은 순서: 이름 → 별점·날짜 → 글. 여기 고른 후기는 모두 별 5개(12/26 구글 지도에서 확인).
def rv_card(n,d,c,t): return f'<li class="rv"><p class="rv-h"><i aria-hidden="true">{n[0]}</i><b>{n}</b><span>{c}</span></p><p class="rv-s">{STARS}<span class="vh">5.0</span> {d}</p><p class="rv-t">{t}</p></li>'
rv=''.join(rv_card(*x) for x in REVIEWS)
RV_LEAD='구글 지도에 남겨 주신 후기입니다. 문장은 원문에서 줄였습니다.'
GSUM=f'<a class="gsum" href="{GMAP_REVIEW}" rel="noopener"><b>5.0</b>{STARS}<span>Google 리뷰 436개</span></a>'
REVIEW_SEC=f'''<section class="band sec" id="reviews"><div class="wrap">
  <div class="head"><span class="eb">REVIEWS</span><h2>손님 후기</h2><p>{RV_LEAD}</p></div>
  {GSUM}
  <ul class="rvs">{rv}</ul>
  <div class="cta-row" style="margin-top:20px"><a class="btn sub" href="{GMAP_REVIEW}" rel="noopener">구글 리뷰 전체 보기</a></div>
</div></section>'''
idx=f'''<section class="hero">
  {hero_media()}
  <div class="txt wrap">
    <h1>오키나와 다이빙, 한국인 강사가 안내합니다</h1>
    <p class="hook">케라마 제도 보트 3회 <b>¥25,000</b><span>나하 국제거리 주변 숙소 픽업·드롭 포함</span></p>
    <div class="cta">{KB('카카오톡 문의하기',' big')}<a class="tlink" href="booking.html#avail">공석 달력 보기</a><a class="tlink" href="#price">요금과 조건 보기</a></div>
  </div>
</section>
{AI_BAND}
<section class="band sec why4" aria-labelledby="why-h"><div class="wrap">
  <h2 id="why-h" class="vh">플레어다이브를 고르는 이유</h2>
  <ul class="w4">{''.join(f'<li><b>{t}</b> <span>{d}</span></li>' for t,d in WHY)}</ul>
</div></section>

<section class="band sec plan" id="price"><div class="wrap">
  <div class="head"><span class="eb">FUN DIVING</span><h2>케라마 제도 펀다이빙</h2><p>오키나와 스쿠버다이빙에서 가장 추천하는 바다입니다. 오픈워터 이상이면 누구나 참가할 수 있습니다.</p></div>
  {KSTR_HTML}
  <div class="prod">
    <div class="spots one" id="spot-list">{SPOT_BTN}</div>
    <div class="card pbox">
      <p class="pp"><span>1인 요금</span> <b>¥25,000</b></p>
      {COND}
      {INC_LINE}
      <div class="cta-row">{KB()}</div>
      <p class="links"><a href="price.html">요금 세부 조건</a> <a href="tour-fun.html#day">하루 일정</a> <a href="column-kerama.html">케라마 다이빙 가이드</a></p>
    </div>
  </div>
  {OTHERS}
</div></section>

<section class="band sec" id="fit"><div class="wrap">
  <div class="head"><span class="eb">WHICH TOUR</span><h2>어떤 투어가 맞을까요</h2><p>플레어다이브는 체험다이빙을 진행하지 않습니다. 라이센스 여부와 일행 수에 따라 아래에서 골라 주십시오.</p></div>
  <ul class="fit">{''.join(f'<li><a href="{h}"><span class="who">{w}</span> <b>{t}</b> <span class="d">{d}</span> <span class="go">자세히 보기 →</span></a></li>' for w,t,d,h in FIT)}</ul>
</div></section>

<section class="band sec plan" id="about"><div class="wrap">
  <div class="head"><span class="eb">INSTRUCTOR</span><h2>강사 소개</h2></div>
  <div class="why">
  <figure><img src="img/okinawa-dive-instructor-you-byunggil.jpg" alt="보트 위의 유병길 강사" width="428" height="576" loading="lazy"><figcaption>대표강사 유병길 · PADI IDC Staff Instructor #261547</figcaption></figure>
  <div>
    <h2>스쿠버다이빙 교육과 가이드를 전문으로 하는 강사입니다</h2>
    <p class="lead">2009년 프로 라이센스를 취득했고, 2015년부터 오키나와 바다를 안내하고 있습니다. 처음 바다를 만나는 분께는 꼼꼼하고 친절하게 가르치고, 다시 찾아 주시는 분께는 더 좋은 바다를 안내합니다. 플레어다이브는 많은 단골손님 덕분에 운영되는 센터입니다.</p>
    <ul class="pts" style="grid-template-columns:minmax(0,1fr)">
      <li><b>다시 찾는 센터</b> <span>오키나와를 다시 찾을 때 안심하고 맡길 수 있는 곳이 되고자 합니다.</span></li>
      <li><b>안전과 장비</b> <span>그날의 바다와 손님 컨디션을 보고 포인트를 정하며, 렌탈 장비는 정기적으로 점검하고 수리합니다.</span></li>
      <li><b>현지 다이빙 보트와의 연계</b> <span>같은 지역이라도 보트에 따라 포인트와 성격이 다르기에, 손님의 레벨과 스타일에 맞는 보트를 고릅니다.</span></li>
      <li><b>숙소 픽업·드롭</b> <span>나하 국제거리 주변 숙소에서 아침에 출발하고, 다이빙 후 숙소까지 모셔다 드립니다.</span></li>
    </ul>
    <p style="margin-top:20px"><a class="btn sub" href="about.html">강사 소개 더 보기</a></p>
  </div>
  </div>
</div></section>

{REVIEW_SEC}
<section class="band sec" id="booking"><div class="wrap">
  <div class="head"><span class="eb">BOOKING</span><h2>예약과 자주 묻는 질문</h2></div>
  <div class="bsum">
  <div class="card">
    <h3>예약 안내</h3>
    <ol class="steps" style="grid-template-columns:minmax(0,1fr)">
      <li><b>공석 확인</b></li><li><b>예약 양식 작성</b></li><li><b>예약금 결제</b> · 인원 × ¥20,000</li><li><b>예약 확정</b></li>
    </ol>
    <p class="note">픽업 가능 지역: 나하 국제거리 주변 숙소</p>
    <p class="note">오전 7시부터 오후 3시 30분 무렵까지는 바다에서 투어 중이라 답변이 늦을 수 있습니다. 투어를 마친 뒤 순서대로 답변드립니다. <a href="booking.html#ask" style="color:var(--teal-d)">문의 양식 복사하기</a></p>
    <div class="cta-row">{KB()}<a class="btn sub" href="booking.html">예약 안내 자세히</a></div>
  </div>
  <div class="card">
    <h3>자주 묻는 질문</h3>
    <div style="margin-top:8px">{''.join(faq_item(*ALLQ[q]) for q in FAQ_TOP)}</div>
    <p style="margin-top:18px"><a href="faq.html" style="color:var(--teal-d);font-weight:500">전체 FAQ 보기</a></p>
  </div>
  </div>
</div></section>
'''+LB
idxjs='''<script>
{
const $=s=>document.getElementById(s);
'''+ESC+SPOTJS+'''
}
</script>'''+HEROJS
save('index.html',page('오키나와 스쿠버다이빙 · 한국인 강사 유병길 - 플레어다이브','오키나와 케라마 제도 보트 펀다이빙 3회 25,000엔, PADI 오픈워터 2일 65,000엔. 한국인 강사 유병길과 함께하는 팀이 안내하며 나하 국제거리 주변 숙소 픽업·드롭을 포함합니다.',idx,'',idxjs),
 ld=[ORG_LD,faq_ld([ALLQ[q] for q in FAQ_TOP]),{"@context":"https://schema.org","@type":"WebSite","name":"플레어다이브 오키나와","url":SITE+"/","inLanguage":"ko"}])

# ---------- price
PADI=[('PADI 오픈워터 다이버','2일','전 과정 비치','¥65,000',65000),('PADI 어드밴스드 오픈워터 다이버','2일','5회 (1일 보트 승선료 포함)','¥78,000',78000)]  # 12/17 유님: 오픈워터·어드밴스드만 진행  # 다이브마스터는 숨김(12/8 유님)
padi=''.join(f'<tr><td><b style="color:var(--navy)">{a}</b></td><td class="n">{b}</td><td>{c}</td><td class="y">{y}</td></tr>' for a,b,c,y,v in PADI)
def _ex(title,rows,total,n,note=''):
    dep=20000*n
    r=''.join(f'<tr><td>{a}</td><td class="n">¥{v:,}</td></tr>' for a,v in rows)
    return f'<div class="card ex"><h3>{title}</h3><table><tbody>{r}<tr class="tot"><td>총액</td><td class="n">¥{total:,}</td></tr></tbody></table><div class="pay"><p class="pay-h">총액은 두 번에 나누어 냅니다</p><div class="pay-r"><div><small>① 예약할 때 (카드 결제 링크)</small><b>¥{dep:,}</b><span>예약금 {n}명 × ¥20,000</span></div><div><small>② 다이빙 후 (카드·엔화 현금)</small><b>¥{total-dep:,}</b><span>잔금</span></div></div></div>'+(f'<p class="note">{note}</p>' if note else '')+'</div>'
EXAMPLES=(_ex('혼자 케라마 1일 (렌탈 없음)',[('케라마 펀다이빙 1일',25000),('싱글차지',5000)],30000,1,'같은 날 다른 예약자가 합류하면 싱글차지를 받지 않아 총액 ¥25,000입니다.')
 +_ex('2명 케라마 1일 + 풀렌탈',[('케라마 펀다이빙 1일 × 2명',50000),('풀렌탈 × 2명',10000)],60000,2,'1인당 ¥30,000입니다.')
 +_ex('2명 케라마 2일 연속 + 풀렌탈',[('케라마 펀다이빙 2일 × 2명',100000),('풀렌탈 1일차 × 2명',10000),('풀렌탈 2일차 × 2명 (할인가 ¥3,500)',7000)],117000,2,'1인당 ¥58,500입니다.'))
RENT=[('BCD','¥1,000'),('호흡기','¥1,000'),('웻슈트','¥1,000'),('오리발','¥500'),('부츠','¥500'),('스노클','¥500'),('마스크','¥500'),('도수 마스크','¥1,000'),('수중 카메라 (메모리카드 별도)','¥4,000'),('수중 라이트','¥1,000'),('다이브 컴퓨터','¥2,000'),('나이트록스 (1탱크당)','¥1,500')]
rent=''.join(f'<tr><td>{a}</td><td class="y" style="font-size:16px">{y}</td></tr>' for a,y in RENT)
pr=f'''<div class="pt"><div class="wrap"><h1>가격안내</h1><p>플레어다이브의 모든 요금은 1인 기준 엔화(JPY) 정찰제입니다. 펀다이빙은 모두 보트 다이빙이며 나하 국제거리 주변 숙소 픽업·드롭이 포함됩니다. 표시 금액은 세금 포함이며, 카드 결제 수수료는 따로 받지 않습니다.</p></div></div>
<section class="band" id="fun"><div class="wrap">
  <h2>펀다이빙</h2>
  <p class="note">케라마 제도 펀다이빙은 오픈워터 이상 다이버 대상 보트 3회 다이빙으로 1인 25,000엔이며, 2명 기준입니다(1명은 싱글차지 5,000엔).</p>
  <div style="margin-top:16px">{ptable()}</div>
  {OTHERS}
  {INCL}
  <ul class="note" style="padding-left:18px;display:grid;gap:4px">
    <li>1인 참가 시 싱글차지 ¥5,000이 추가되며, 같은 날 다른 예약자가 합류하면 받지 않습니다.</li>
    <li>프라이빗 가이드를 원하시면 그룹당 ¥10,000이 추가됩니다.</li>
  </ul>
</div></section>
<section class="band" id="calc"><div class="wrap">
  <h2>요금 계산기</h2>
  <p class="note">코스, 인원, 일수, 렌탈을 고르면 총액과 예약금을 바로 계산합니다.</p>
  <p style="margin-top:12px"><a class="btn" href="booking.html#plan">요금 계산하기</a></p>
</div></section>
<section class="band plan" id="padi"><div class="wrap">
  <h2>PADI 강습</h2>
  <p class="note">플레어다이브의 PADI 강습은 전 과정 한국어로 진행하며, 온라인 교재(PADI eLearning), 라이센스 발급비, 장비 렌탈, 나하 숙소 픽업·드롭이 요금에 포함됩니다. 과정별 내용은 <a href="tour-padi.html" style="color:var(--teal-d)">PADI 라이센스 강습</a>에서 보실 수 있습니다.</p>
  <div class="scroll" style="margin-top:16px;background:#fff"><table class="ptab"><thead><tr><th>강습</th><th class="n">기간</th><th>다이빙</th><th class="y">요금</th></tr></thead><tbody>{padi}</tbody></table></div>
  <p class="note" style="margin-top:10px">오픈워터는 2명부터 진행하며, 1명만 참가하시면 싱글차지 ¥10,000(코스당)이 추가됩니다. 두 분 이상 함께 예약하시면 1인 ¥5,000을 할인합니다. 2일차를 보트 다이빙으로 바꾸면 1인 ¥7,500이 추가됩니다.</p>
</div></section>
<section class="band" id="free"><div class="wrap">
  <h2>프리다이빙</h2>
  <div class="scroll" style="margin-top:16px"><table class="ptab"><thead><tr><th>코스</th><th class="n">인원</th><th class="y">1인 요금</th></tr></thead><tbody>
    <tr class="hl"><td><b style="color:var(--navy)">보트 프리다이빙 (종일)</b><span class="m">4명부터</span></td><td class="n">4명부터</td><td class="y">¥23,000</td></tr>
  </tbody></table></div>
  <p class="note">프리다이빙 라이센스 보유자 대상이며 나하 지역 항구에 직접 집합합니다. 4명이 모인 일행만 접수하며, 인원이 모자랄 때 다른 손님과 맞춰 드리는 상담은 받지 않습니다. 스쿠버다이빙과 프리다이빙은 같은 날 함께 진행하지 않으니, 둘 다 하시려면 서로 다른 날짜로 예약해 주십시오. 반일 코스는 별도로 문의해 주십시오. <a href="tour-free.html" style="color:var(--teal-d)">프리다이빙 안내</a></p>
</div></section>
<section class="band plan" id="rental"><div class="wrap bsum">
  <div>
    <h2>장비 렌탈</h2>
    <div class="scroll" style="margin-top:16px;background:#fff"><table class="ptab"><thead><tr><th>세트</th><th class="y">요금</th></tr></thead><tbody>
      <tr class="hl"><td><b style="color:var(--navy)">풀렌탈</b> <span class="c" style="display:block">기본 렌탈 + 다이브 컴퓨터, 라이트</span></td><td class="y">¥5,000 <span class="s" style="text-align:right">2일차부터 ¥3,500</span></td></tr>
      <tr><td><b style="color:var(--navy)">기본 렌탈</b> <span class="c" style="display:block">BC, 호흡기, 슈트, 스노클, 마스크, 부츠, 핀</span></td><td class="y">¥4,000 <span class="s" style="text-align:right">2일차부터 ¥3,000</span></td></tr>
    </tbody></table></div>
    <ul class="note" style="padding-left:18px;display:grid;gap:4px">
      <li>겨울에는 방풍 자켓(보트코트)을 원하시는 분께 무료로 빌려 드립니다. 수량이 한정되어 있으니 미리 연락해 주십시오. 5mm 웻슈트는 유료 렌탈입니다.</li>
      <li>도수 마스크(¥1,000)도 준비되어 있지만 사람에 따라 맞지 않을 수 있습니다. 가급적 일회용 콘택트렌즈를 준비해 오시길 권합니다.</li>
      <li>웻슈트는 몸무게 110kg까지 맞는 사이즈가 있으며, 그 이상은 개인 슈트를 준비해 주십시오. 두께는 수온 26℃ 이상인 여름 3mm, 그 외 시기 5mm입니다.</li>
      <li>렌탈 추가·변경은 투어 전날 정오(12:00)까지 알려 주십시오. 당일에는 픽업 후 바로 항구로 갑니다.</li>
      <li>렌탈 장비는 정기적으로 점검하고 수리합니다. 예약 양식에 키, 몸무게, 신발 사이즈를 적어 주시면 맞춰 준비합니다.</li>
      <li>오랜만에 다이빙하시는 분은 리프레시 프로그램(+¥5,000)을 펀다이빙과 함께 진행할 수 있습니다.</li>
    </ul>
  </div>
  <div>
    <h2 style="font-size:22px;margin-top:8px">개별 장비</h2>
    <div class="scroll" style="margin-top:12px;background:#fff"><table class="ptab"><tbody>{rent}</tbody></table></div>
  </div>
</div></section>
<section class="band" id="pay"><div class="wrap">
  <h2>결제 방법</h2>
  <div class="scroll" style="margin-top:16px"><table class="ptab"><thead><tr><th>구분</th><th>시기</th><th>방법</th></tr></thead><tbody>
    <tr><td><b style="color:var(--navy)">예약금</b> <span class="c" style="display:block">1인 ¥20,000</span></td><td>예약 양식 확인 후</td><td>메일로 보내 드리는 Square 결제 링크 (엔화 카드 결제)</td></tr>
    <tr><td><b style="color:var(--navy)">PADI 교재 대금</b> <span class="c" style="display:block">1인 ¥20,000</span></td><td>예약 양식 확인 후</td><td>PADI 강습은 예약금 대신 교재 대금(PADI eLearning)을 받습니다. 교재 특성상 등록한 뒤에는 환불되지 않습니다.</td></tr>
    <tr><td><b style="color:var(--navy)">잔금</b> <span class="c" style="display:block">총액 − 예약금</span></td><td>다이빙을 마친 뒤</td><td>신용카드 또는 엔화 현금</td></tr>
  </tbody></table></div>
  <p class="note">취소와 환불 기준은 <a href="refund.html" style="color:var(--teal-d)">환불 정책</a>을 확인해 주십시오. 투어 진행 여부는 손님의 안전을 최우선으로 판단합니다. 당일 일기 예보와 현장의 실제 바다 상황을 함께 확인하고, 안전하게 진행하기 어렵다고 판단되면 저희가 먼저 투어를 취소하고 예약금을 전액 환불해 드립니다. 투어를 진행하기로 한 날에는 보트와 강사가 이미 준비되어 있습니다. 이때 개인 판단으로 당일 취소하시면 투어 요금 100%가 청구되니 양해 부탁드립니다.</p>
</div></section>
<section class="band plan" id="team"><div class="wrap">
  <h2>팀 투어 (4인 이상)</h2>
  <p class="note">스쿠버·프리다이빙 팀 일정을 구성해 드립니다. 단체 할인과 강사 팀 투어 특별가가 있으며, 일정과 요금은 별도로 상담합니다.</p>
  <div class="cta-row">{KB('팀 투어 문의')}</div>
</div></section>'''
PRICE_LD=[offer_ld('케라마 제도 펀다이빙 보트 3회',25000,'오픈워터 이상, 2명 기준(1명은 싱글차지 ¥5,000). 탱크·웨이트, 승선료, 나하 숙소 픽업·드롭, 수중 사진 포함'),
 *[offer_ld(a,v,f'{b} 과정','tour-padi.html') for a,b,c,y,v in PADI],offer_ld('보트 프리다이빙 종일',23000,'프리다이빙 라이센스 보유자, 4명부터','tour-free.html')]
save('price.html',page('오키나와 다이빙 가격 · 케라마 25,000엔, 오픈워터 65,000엔 - 플레어다이브','오키나와 케라마 보트 펀다이빙 3회 25,000엔, PADI 오픈워터 2일 65,000엔, 프리다이빙 종일 23,000엔. 포함사항, 장비 렌탈, 예약금 20,000엔과 결제 방법을 안내합니다.',pr,'가격안내'),ld=PRICE_LD)

# ---------- booking
# 추천 숙소 제휴 링크
# HOTEL_PARTNERS: 제휴 회사. rate(수수료 %)가 높은 순서로 탭이 놓이고, 가장 높은 회사가 처음부터 선택돼 보입니다.
#   tag: 가입 후 받는 파트너 번호를 주소 끝에 붙일 형태(예: 'cid=1234567'). tag가 비어 있는 회사는 화면에 나오지 않습니다.
#   links: 숙소 이름 → 그 회사의 숙소 주소. 회사가 만들어 준 완성 제휴 링크를 넣을 때는 tag를 'ready'로 둡니다.
# 아무 회사도 켜져 있지 않으면 지금처럼 구글 지도 목록만 나옵니다.
AGODA='https://www.agoda.com/ko-kr/{}/hotel/okinawa-main-island-jp.html'
HOTEL_PARTNERS=[
 dict(key='trip',name='트립닷컴',rate=5,tag='',links={}),
 dict(key='agoda',name='아고다',rate=4,tag='',links={
   '알몬트 호텔 나하 겐초마에':AGODA.format('almont-hotel-naha-kenchomae'),
   '호텔 그레이스리 나하':AGODA.format('hotel-gracery-naha'),
   '호텔 콜렉티브':AGODA.format('hotel-collective'),
   'HOTEL LANTANA Naha Kokusai Street':AGODA.format('hotel-lantana-naha-kokusai-dori')}),
 dict(key='hotels',name='호텔스닷컴',rate=4,tag='',links={}),
]
HOTELS=[('호텔 아베스트 나하 코쿠사이도오리','https://maps.app.goo.gl/fv5Pz4wspKC5cGJx9'),('알몬트 호텔 나하 겐초마에','https://maps.app.goo.gl/gPDKEZthrLavDnVVA'),('호텔 그레이스리 나하','https://maps.app.goo.gl/4jNj14BUwER7gUhV8'),('호텔 콜렉티브','https://maps.app.goo.gl/xiFQZgSc6AHDCKHQ8'),('HOTEL LANTANA Naha Kokusai Street','https://maps.app.goo.gl/kyNPUSa92k4MefGU8'),('호텔 JAL시티 나하','https://maps.app.goo.gl/qGm2rxyKvRrPsPQG7'),('호텔 아트 스테이 나하','https://maps.app.goo.gl/BX1RFiaJvR8bbqNC7'),('JR 규슈 호텔 블라섬 나하','https://maps.app.goo.gl/FZGes7kuFwzHBTd88'),('STRATA Naha','https://maps.app.goo.gl/g8JfAhFstn5wJv4d7'),('마이플레이스 게스트하우스','')]
def _aff_url(pt,n):
  u=pt['links'].get(n,'')
  if not u or pt['tag']=='ready': return u
  return u+('&' if '?' in u else '?')+pt['tag']
def _hotel_ul(pt=None):
  out=[]
  for n,u in HOTELS:
    name=f'<a href="{u}" target="_blank" rel="noopener">{n}</a>' if u else n
    au=_aff_url(pt,n) if pt else ''
    bk=f' <a class="hbk" data-p="{pt["key"]}" href="{au}" target="_blank" rel="sponsored noopener">{pt["name"]} 요금 보기</a>' if au else ''
    out.append(f'<li>{name}{bk}</li>')
  return '<ul class="hotels">'+''.join(out)+'</ul>'
_ON=sorted([pt for pt in HOTEL_PARTNERS if pt['tag'] and pt['links']],key=lambda pt:-pt['rate'])
if not _ON:
  HOTEL_INTRO='픽업이 편리한 국제거리 주변 숙소입니다. 이름을 누르면 구글 지도가 열립니다.'
  HOTEL_BLOCK=_hotel_ul()
else:
  HOTEL_INTRO='픽업이 편리한 국제거리 주변 숙소입니다. 이름을 누르면 구글 지도가 열리고, "요금 보기"를 누르면 예약 사이트로 이동합니다.'+(' 위에서 원하시는 예약 사이트를 고르실 수 있습니다.' if len(_ON)>1 else '')
  if len(_ON)==1: HOTEL_BLOCK=_hotel_ul(_ON[0])
  else:
    radios=''.join(f'<input type="radio" name="hp" id="hp-{i}"{" checked" if i==0 else ""}><label for="hp-{i}">{pt["name"]}</label>' for i,pt in enumerate(_ON))
    panels=''.join(f'<div class="hpanel">{_hotel_ul(pt)}</div>' for pt in _ON)
    HOTEL_BLOCK=f'<div class="htabs">{radios}{panels}</div>'
HOTEL_AFF_NOTE='<p class="note aff">"요금 보기"는 제휴 링크입니다. 이 링크로 예약하시면 플레어다이브가 예약 사이트로부터 소정의 수수료를 받습니다. 손님이 내시는 요금은 같습니다.</p>' if _ON else ''
# 다른 페이지에 자세히 나온 내용은 한 줄과 링크로만 안내합니다: (제목, 한 줄 안내, 링크 이름, 주소, 앵커)
BKCHK=[
 ('건강 확인 (필수)','예약 전에 반드시 확인해 주십시오. 해당 항목이 있거나 만 60세 이상으로 PADI 강습을 받으시면 의사 소견서가 필요합니다.','건강 체크리스트','health.html',''),
 ('취소와 환불','투어일 8일 전까지 취소하시면 예약금을 전액 환불합니다. PADI 강습의 교재 대금은 교재를 등록한 뒤에는 환불되지 않습니다.','환불 정책','refund.html',''),
 ('하루 일정','케라마 제도 기준 오전 7시 픽업, 오후 3시 30분 숙소 드롭입니다.','하루 일정 자세히 보기','tour-fun.html#day','day'),
 ('요금','코스별 요금과 장비 렌탈 요금은 가격안내에 있습니다.','가격안내','price.html',''),
 ('비행기 탑승','하루 여러 번 다이빙한 뒤에는 최소 18시간이 지나서 타시길 권합니다. 귀국일에는 다이빙 일정을 잡지 마십시오.','탑승 기준 자세히 보기','faq.html#g2',''),
 ('면책서류와 보험','면책서류는 다이빙 전에 휴대폰으로 작성합니다. 개인 다이빙 보험(DAN 등) 가입을 강력히 권장합니다.','면책서류 작성','waiver-form.html',''),
]
BKCHK_HTML='<ul class="bkchk">'+''.join(f'<li{f" id={chr(34)}{i}{chr(34)}" if i else ""}><h3>{t}</h3><p>{d}</p><div class="go"><a href="{u}">{l}</a></div></li>' for t,d,l,u,i in BKCHK)+'</ul>'
# 순서(12/22 유님): 공석 달력 → 예약 전 확인 → 예약 흐름 → 접힌 칸. 예약 버튼은 화면 하단에 항상 떠 있음(BKBAR).
bk=f'''<div class="pt"><div class="wrap"><h1>예약하기</h1><p>공석을 먼저 확인하신 뒤 예약해 주십시오. 투어 전날과 당일 예약은 받지 않습니다.</p></div></div>
<section class="band plan" id="avail"><div class="wrap">
  <div class="head"><h2>공석 달력</h2><p>날짜를 누르면 그날 가능한 프로그램이 나옵니다. 하루 한 팀만 안내합니다.</p></div>
  {avail('all')}
</div></section>
<section class="band"><div class="wrap">
  <h2>예약 전에 확인해 주십시오</h2>
  {BKCHK_HTML}
</div></section>
<section class="band"><div class="wrap">
  <h2>예약 흐름</h2>
  <ol class="steps bksteps">
    <li><b>공석 확인</b><p>위 달력에서 날짜를 확인합니다.</p></li>
    <li><b>예약 양식 작성</b><p>2분 정도 걸립니다.</p></li>
    <li><b>예약금 결제</b><p>1인 ¥20,000. 메일을 받고 24시간 안에 결제하지 않으시면 자동으로 취소됩니다.</p></li>
    <li><b>예약 확정</b><p>확정 메일과 안내문을 보내 드립니다.</p></li>
  </ol>
</div></section>
<section class="band"><div class="wrap">
  <h2>필요하실 때 펼쳐 보십시오</h2>
  <details class="fold" id="plan"><summary>예상 요금 계산</summary><div class="fold-in">
  <p class="note">코스와 인원, 일수, 렌탈을 고르시면 총액과 예약금, 잔금이 나옵니다.</p>
  <form class="card" id="calc" onsubmit="return false" style="max-width:680px">
    <label for="c-course">코스</label>
    <select id="c-course"></select>
    <div class="row">
      <div><label for="c-date">시작일</label><input type="date" id="c-date"></div>
      <div><label for="c-n">인원</label><input type="number" id="c-n" min="1" max="12" value="2" inputmode="numeric"></div>
      <div id="c-daysrow"><label for="c-days">다이빙 일수</label><input type="number" id="c-days" min="1" max="10" value="1" inputmode="numeric"></div>
    </div>
    <div class="row" id="c-rentrow">
      <div><label for="c-rf">풀렌탈 인원</label><input type="number" id="c-rf" min="0" max="12" value="0" inputmode="numeric"></div>
      <div><label for="c-rb">기본 렌탈 인원</label><input type="number" id="c-rb" min="0" max="12" value="0" inputmode="numeric"></div>
    </div>
    <label class="chk" id="c-privrow"><input type="checkbox" id="c-priv"> 프라이빗 가이드 (그룹당 하루 +¥10,000)</label>
    <label for="c-hotel">숙소 이름 (선택)</label>
    <input type="text" id="c-hotel" maxlength="60" placeholder="예: 호텔 그레이스리 나하">
    <div class="sum" id="c-sum" aria-live="polite"></div>
    <div class="cta-row"><button type="button" class="btn kakao" id="c-send">{ICON_KAKAO}이 내용으로 카카오톡 문의하기</button><button type="button" class="btn sub" id="c-copy">내용만 복사</button></div>
    <label for="c-text" class="vh">문의 내용</label>
    <textarea id="c-text" rows="6" readonly></textarea>
    <p class="toast" id="c-toast" role="status" hidden>문의 내용이 복사되었습니다. 열리는 카카오톡 채팅창에 붙여 넣어 주십시오.</p>
    <p class="note" style="margin-top:8px">카카오톡이 열리지 않으면 카카오톡에서 채널 <b>{KAKAO_NAME}</b>을 검색해 주십시오.</p>
  </form>
  </div></details>
  <details class="fold" id="pickup"><summary>픽업 지역과 추천 숙소</summary><div class="fold-in">
  <p><b>픽업 가능 지역:</b> 나하 국제거리 주변 숙소. 오전 7시 전후에 출발하므로 아침과 점심은 전날 편의점에서 준비해 두시길 권합니다.</p>
  <p><b>그 외 지역 숙소:</b> 집합 장소로 직접 오시면 됩니다. 케라마 제도는 나하 미에구스쿠(三重城) 항구, 다른 지역은 예약 때 안내합니다.</p>
  <h3>추천 숙소</h3><p>{HOTEL_INTRO}</p>{HOTEL_BLOCK}{HOTEL_AFF_NOTE}
  </div></details>
  <details class="fold"><summary>카카오톡 문의 양식과 연락처</summary><div class="fold-in">
  {ask_box()}
  <h3>연락처</h3><p class="note">앱이 열리지 않을 때는 아래 이름이나 ID로 직접 검색해 주십시오.</p>{contact_ids()}
  </div></details>
</div></section>'''
CALC=[ # id, 이름, 1인 요금(1일), 최소 인원, 일수 고정(None=입력), 렌탈 포함 여부, 싱글차지, 프라이빗
 ('kerama','케라마 제도 펀다이빙 (보트 3회/일)',25000,1,None,False,5000,10000),
 *[(f'padi{i}',f'{a} ({b})',v,1,1,True,10000 if i==0 else 0,0) for i,(a,b,c,y,v) in enumerate(PADI)],
 ('free','보트 프리다이빙 종일',23000,4,None,None,0,0)]
# 다른 페이지에서 /booking#plan, #pickup, #ask 로 들어오면 접힌 칸을 열어 보여 줍니다.
FOLDJS='''<script>{
const f=()=>{const t=location.hash.length>1&&document.getElementById(location.hash.slice(1)),d=t&&t.closest('details');if(d){d.open=true;d.scrollIntoView({behavior:'instant'});}return d;};
addEventListener('hashchange',f);
// 공석 달력이 늦게 그려지면 아래 칸이 밀리므로, 손님이 화면을 움직이기 전까지 위치를 다시 맞춥니다.
if(f()&&window.ResizeObserver){const o=new ResizeObserver(f),s=()=>o.disconnect();o.observe(document.querySelector('.avail'));['wheel','touchstart','pointerdown','keydown'].forEach(e=>addEventListener(e,s,{once:true,passive:true}));setTimeout(s,5000);}
}</script>'''
bkjs='''<script>
{
const C='''+json.dumps([dict(id=a,n=b,p=c,min=d,fix=e,rent=f,single=g,priv=h) for a,b,c,d,e,f,g,h in CALC],ensure_ascii=False)+''';
const K='''+json.dumps(KAKAO)+''';
const $=s=>document.getElementById(s);
const yen=v=>(v<0?'-':'')+'¥'+Math.abs(v).toLocaleString('ko-KR');
const num=(id,lo,hi)=>Math.max(lo,Math.min(hi,parseInt($(id).value,10)||lo));
$('c-course').innerHTML=C.map(c=>`<option value="${c.id}">${c.n} · ${yen(c.p)}</option>`).join('');
const d0=new Date();d0.setDate(d0.getDate()+14);$('c-date').value=d0.toISOString().slice(0,10);
let text='';
const calc=()=>{
  const c=C.find(x=>x.id===$('c-course').value);
  function teamBox(tot,n){return `<div class="pay"><p class="pay-h">4인 이상 팀은 예약금을 한국 계좌로 받고 투어 후 돌려 드립니다</p><div class="pay-r"><div><small>① 예약할 때 (한국 계좌)</small><b>₩${(n*50000).toLocaleString('ko-KR')}</b><span>예약금 ${n}명 × 50,000원, 투어 후 반환</span></div><div><small>② 다이빙 후 (엔화)</small><b>${yen(tot)}</b><span>투어 요금 전액</span></div></div></div>`;}
  function payBox(dep,bal,n,P){const w=P?'교재 대금':'예약금';return `<div class="pay"><p class="pay-h">총액은 두 번에 나누어 냅니다</p><div class="pay-r"><div><small>① 예약할 때 (카드 결제 링크)</small><b>${yen(dep)}</b><span>${w} ${n}명 × ¥20,000${P?', 교재 등록 후 환불 불가':''}</span></div><div><small>② 다이빙 후 (카드·엔화 현금)</small><b>${yen(bal)}</b><span>잔금 = 총액 − ${w}</span></div></div></div>`;}
  const n=num('c-n',1,12),days=c.fix?c.fix:num('c-days',1,10);
  $('c-daysrow').style.display=c.fix?'none':'';
  $('c-rentrow').style.display=c.rent===false?'':'none';
  $('c-privrow').style.display=c.priv?'flex':'none';
  const rf=c.rent===false?Math.min(n,num('c-rf',0,12)):0, rb=c.rent===false?Math.min(n-rf,num('c-rb',0,12)):0;
  const priv=c.priv&&$('c-priv').checked?c.priv*days:0;
  const single=c.single&&n===1&&!priv?c.single*days:0;
  const dayRent=(first,next)=>first+(days-1)*next;
  const base=c.p*n*(c.fix?1:days), rent=rf*dayRent(5000,3500)+rb*dayRent(4000,3000), duo=c.id==='padi0'&&n>1?5000*n:0;
  const tot=base-duo+single+priv+rent, dep=n*20000, bal=Math.max(0,tot-dep);
  const L=[];
  L.push([`${c.n} × ${n}명`+(c.fix?'':` × ${days}일`),base]);
  if(duo)L.push([`동반 할인 (1인 ¥5,000)`,-duo]);
  if(single)L.push([`싱글차지 (합류자가 생기면 받지 않음)`,single]);
  if(priv)L.push([`프라이빗 가이드`,priv]);
  if(rf)L.push([`풀렌탈 × ${rf}명 (2일차부터 ¥3,500)`,rf*dayRent(5000,3500)]);
  if(rb)L.push([`기본 렌탈 × ${rb}명 (2일차부터 ¥3,000)`,rb*dayRent(4000,3000)]);
  let h=L.map(([a,v])=>`<div><span>${a}</span><span class="n">${yen(v)}</span></div>`).join('');
  h+=`<div class="tot"><span>예상 총액</span><span class="n">${yen(tot)}</span></div>`;
  if(n>1)h+=`<p class="pp">1인당 ${yen(Math.round(tot/n))}</p>`;
  const P=c.rent===true;
  h+=n>=4&&!P?teamBox(tot,n):payBox(dep,bal,n,P);
  if(n<c.min)h+=`<p class="warn">${c.min}명부터 진행하는 코스입니다. 다른 예약자와의 합류 여부는 문의해 주십시오.</p>`;
  if(c.rent===true)h+=`<p class="note">강습 요금에 장비 렌탈이 포함되어 있습니다.</p>`;
  if(c.rent===null)h+=`<p class="note">프리다이빙 장비 렌탈은 사전에 문의해 주십시오.</p>`;
  $('c-sum').innerHTML=h;
  const hotel=$('c-hotel').value.trim();
  text=['[플레어다이브 예약 문의]',`코스: ${c.n}`,`시작일: ${$('c-date').value}`+(c.fix?'':` / ${days}일`),`인원: ${n}명`,
    c.rent===false?`렌탈: 풀렌탈 ${rf}명, 기본 렌탈 ${rb}명`:'',priv?'프라이빗 가이드 희망':'',hotel?`숙소: ${hotel}`:'',
    (n>=4&&!P?`예상 총액: ${yen(tot)} (다이빙 후 엔화 결제, 예약금 ₩${(n*50000).toLocaleString('ko-KR')}은 한국 계좌 입금 후 반환)`:`예상 총액: ${yen(tot)} (${P?'교재 대금':'예약금'} ${yen(dep)}, 잔금 ${yen(bal)})`)].filter(Boolean).join('\\n');
  $('c-text').value=text;
};
['c-course','c-n','c-days','c-rf','c-rb','c-priv','c-date','c-hotel'].forEach(id=>$(id).addEventListener('input',calc));
const copy=()=>navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(text).then(()=>true,()=>false):Promise.resolve(false);
const sel=()=>{$('c-text').focus();$('c-text').select();};
$('c-copy').addEventListener('click',()=>copy().then(ok=>{$('c-toast').textContent='문의 내용이 복사되었습니다. 카카오톡이나 LINE 채팅창에 붙여 넣어 주십시오.';window.fdTrack&&fdTrack('copy_inquiry_template',{type:'calculator'});if(!ok)sel();$('c-toast').hidden=!ok;}));
$('c-send').addEventListener('click',()=>copy().then(ok=>{$('c-toast').textContent='문의 내용이 복사되었습니다. 열리는 카카오톡 채팅창에 붙여 넣어 주십시오.';window.fdTrack&&fdTrack('copy_inquiry_template',{type:'calculator_send'});$('c-toast').hidden=!ok;if(!ok)sel();setTimeout(()=>{location.href=K;},ok?900:2500);}));
calc();
}
</script>'''+FOLDJS+COPYJS+ASKJS
BKBAR='<div class="mbar bkbar" role="group" aria-label="예약하기"><a class="btn bkgo" href="booking-form.html">예약 양식 작성하기</a><button type="button" class="btn mb-ai" id="ai-book" data-chat="대화로 예약하고 싶습니다.">AI 상담으로 예약하기</button></div>'
bkpage=page('오키나와 다이빙 예약 · 공석 달력, 나하 픽업 - 플레어다이브','오키나와 다이빙 예약 4단계와 공석 달력, 예약 양식. 예약금 1인 20,000엔, 나하 국제거리 주변 숙소 픽업, 예상 요금 계산과 AI 상담 예약을 안내합니다.',bk,'예약하기',bkjs+AVJS)
bkpage,_n=re.subn(r'<div class="mbar".*?</div>',lambda m:BKBAR,bkpage,flags=re.S)
assert _n==1 and '<body>' in bkpage
save('booking.html',bkpage.replace('<body>','<body class="bkp">',1))

# ---------- about
SPEC=['Peak Performance Buoyancy','Digital Underwater Photographer','Enriched Air Diver','Deep Diver','Drift Diver','Night Diver','Sidemount Diver','Equipment Specialist','Project AWARE','AWARE Coral Reef Conservation']
ab=f'''<section class="band"><div class="wrap why">
  <figure><img src="img/okinawa-dive-instructor-you-byunggil.jpg" alt="보트 위의 유병길 강사" width="428" height="576" fetchpriority="high"><figcaption>대표강사 유병길 (YOU BYUNGGIL)</figcaption></figure>
  <div>
    <h1 style="font-size:clamp(28px,4vw,40px)">다이빙 교육과 가이드를 전문으로 하는 강사입니다</h1>
    <p class="lead">플레어다이브 대표강사 유병길은 2009년 프로 라이센스를 취득했고, 2015년부터 오키나와 바다를 안내하고 있습니다. PADI 강사 후보생 교육에 참여하는 IDC Staff Instructor이자 일본 국가자격 잠수사로, 다이빙 교육과 수중 가이드를 전문으로 합니다.</p>
    <p class="lead" style="margin-top:12px">처음 바다를 만나는 분께는 한 단계씩 꼼꼼하고 친절하게 가르칩니다. 오키나와 바다를 찾는 분들이 안심하고 다시 찾아 주시는 센터, 많은 단골손님 덕분에 운영되는 신뢰할 수 있는 센터가 플레어다이브입니다.</p>
    <ul class="pts">
      <li><b>처음 바다를 만나는 분께</b> <span>기초부터 천천히, 이해하실 때까지 반복해 설명합니다.</span></li>
      <li><b>다시 찾는 단골손님</b> <span>재방문 손님께는 본섬 특별 투어 지역까지 레벨에 맞춰 안내합니다.</span></li>
      <li><b>안전 제일</b> <span>그날의 바다 상태와 손님 컨디션을 보고 포인트를 정합니다.</span></li>
      <li><b>철저히 관리된 장비</b> <span>모든 렌탈 장비는 정기적인 점검과 수리를 거칩니다.</span></li>
      <li><b>소규모 안내</b> <span>처음이거나 오랜만에 다이빙하시는 분도 불안하지 않도록 천천히 진행합니다.</span></li>
      <li><b>케라마부터 본섬 전역까지</b> <span>2015년부터 오키나와 곳곳의 바다를 안내해 왔습니다.</span></li>
      <li><b>현지 다이빙 보트와의 연계</b> <span>손님의 레벨과 리퀘스트에 맞춰 목적지와 보트를 정합니다. 같은 지역이라도 보트에 따라 포인트와 성격이 다르기에, 손님의 스타일에 맞는 다이빙을 안내합니다.</span></li>
      <li><b>숙소 픽업·드롭</b> <span>나하 국제거리 주변 숙소에서 아침에 출발하고, 다이빙 후 숙소까지 모셔다 드립니다.</span></li>
    </ul>
  </div>
</div></section>
<section class="band plan" id="career"><div class="wrap">
  <h2>경력</h2>
  <ul class="tl">
    <li><b>2009년</b> <span>프로 라이센스 취득</span></li>
    <li><b>2015년~</b> <span>오키나와 다이빙 가이드 (케라마 제도, 오키나와 본섬)</span></li>
    <li><b>현재</b> <span>PADI IDC Staff Instructor #261547, 플레어다이브 대표강사</span></li>
  </ul>
  <p class="note">영국 다이빙 잡지 Dive Magazine에 오키나와의 수중 사진가로 소개되었습니다. <a href="{DIVE_MAG}" target="_blank" rel="noopener" style="color:var(--teal-d)">기사 보기 (영문)</a></p>
</div></section>
<section class="band" id="cred"><div class="wrap">
  <h2>두 가지 핵심 자격</h2>
  <div class="cred">
    <div class="card"><h3>PADI IDC Staff Instructor #261547</h3>
      <p>IDC Staff Instructor는 PADI 강사 개발 과정(IDC)에서 강사 후보생의 교육을 돕고 평가에 참여할 수 있는 상위 강사 등급입니다. 유병길 강사는 매년 PADI 교육 기준 업데이트와 책임배상보험을 갱신합니다.</p>
      <p class="note">PADI 공식 사이트의 Pro Check에서 강사 번호 261547로 현재 자격 상태를 누구나 조회할 수 있습니다.</p></div>
    <div class="card"><h3>일본 잠수사 (潜水士) 국가자격</h3>
      <p>잠수사는 일본 후생노동성 소관의 국가자격으로, 일본에서 공기 호흡 장비를 사용해 수중 업무를 하려면 필요한 면허입니다. 국가시험에 합격해 취득하며, 일본 현지 법규에 맞춰 수중 안내를 진행합니다.</p></div>
  </div>
</div></section>
<section class="band plan" id="spec"><div class="wrap">
  <h2>보유 자격</h2>
  <ul class="specs">
    <li>PADI Dive Instructor #261547</li><li>IDC Staff Instructor</li><li>Specialty Instructor</li><li>일본 잠수사 (潜水士)</li>
  </ul>
  <h3 style="font-size:17px;margin-top:20px">스페셜티</h3>
  <ul class="specs">{''.join(f'<li>{x}</li>' for x in SPEC)}</ul>
</div></section>
<section class="band" id="care"><div class="wrap">
  <h2>장비 관리</h2>
  <ul class="pts">
    <li><b>장비 정비</b> <span>모든 렌탈 장비는 오버홀(분해 정비) 교육을 받은 강사가 주기적으로 정비하고 관리합니다.</span></li>
    <li><b>안전과 비상 대비</b> <span>보트 응급 산소와 감압증 대응은 <a href="health.html#emergency" style="color:var(--teal-d)">건강 체크리스트</a>에 정리해 두었습니다.</span></li>
  </ul>
  <div class="cta-row" style="margin-top:20px">{KB()}<a class="btn sub" href="tour.html">다이빙 투어 보기</a></div>
</div></section>'''
save('about.html',page('오키나와 한국인 다이빙 강사 유병길 · PADI #261547 - 플레어다이브','플레어다이브 대표강사 유병길. PADI IDC Staff Instructor #261547, 일본 국가자격 잠수사 보유. 2009년 프로 라이센스 취득, 2015년부터 오키나와 다이빙 가이드.',ab,'소개'),
 ld=[{"@context":"https://schema.org","@type":"ProfilePage","mainEntity":PERSON},{"@context":"https://schema.org",**BUSINESS,**BUSINESS_EXTRA}])

# ---------- faq (자바스크립트 없이도 모두 읽히도록 html에 직접)
fq=f'''<div class="pt"><div class="wrap" style="max-width:860px"><h1>자주 묻는 질문</h1><p>오키나와 다이빙 예약 전에 손님들이 자주 묻는 질문 {sum(len(i) for g,i in FAQ)}가지를 정리했습니다.</p>
<nav class="fqnav" aria-label="질문 분류">{''.join(f'<a href="#g{i}">{g}</a>' for i,(g,items) in enumerate(FAQ,1))}</nav></div></div>
<section class="band" style="padding-top:8px"><div class="wrap" style="max-width:860px">
  {''.join(f'<div class="faqg" id="g{i}"><h2>{g}</h2>{"".join(faq_item(q,a,l) for q,a,l in items)}</div>' for i,(g,items) in enumerate(FAQ,1))}
  <div class="cta-row">{KB()}<a class="btn sub" href="booking.html">예약 안내</a></div>
</div></section>'''
save('faq.html',page(f'오키나와 다이빙 자주 묻는 질문 {len(ALLQ)}가지 - 플레어다이브','라이센스 없이 참가, 나하 픽업, 예약금 20,000엔, 잔금 결제, 기상 악화 환불, 비행기 탑승, 겨울 다이빙 등 오키나와 다이빙 예약 전에 자주 묻는 질문과 답.',fq,'FAQ'),
 ld=[faq_ld([x for g,items in FAQ for x in items])])
