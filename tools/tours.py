# 다이빙 투어 허브 + 세부 4페이지 (build.py 끝에서 exec)
K='https://pf.kakao.com/_zFlZd/chat'
KICO='<svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>'
def kbtn(t='카카오톡 문의하기'): return f'<a class="btn kakao" href="{K}">{KICO}{t}</a>'
def tnav(cur):
    items=[('tour-fun.html','펀다이빙'),('tour-padi.html','PADI 라이센스 강습'),('tour-free.html','프리다이빙'),('tour-team.html','팀 투어')]
    return '<nav class="subnav wrap" aria-label="다이빙 투어 메뉴"><a href="tour.html">다이빙 투어</a>'+''.join(f'<a href="{h}"'+(' aria-current="page"' if h==cur else '')+f'>{t}</a>' for h,t in items)+'</nav>'

TOURS=[
 ('tour-fun.html','펀다이빙','라이센스가 있는 분','케라마 제도 보트 3회. 나하 숙소 픽업·드롭 포함.','¥25,000부터','kerama1'),
 ('tour-padi.html','PADI 라이센스 강습','처음 시작하는 분, 다음 단계로 가는 분','오픈워터 2일 과정, 전 과정 비치에서 한국어로 진행.','¥65,000부터','nakijin1'),
 ('tour-free.html','프리다이빙','프리다이빙 라이센스가 있는 분','보트 종일 코스. 4명부터, 나하 지역 항구 집합.','¥23,000','motobu1'),
 ('tour-team.html','팀 투어 (4인 이상)','동호회·강사 팀·지인 모임','스쿠버·프리다이빙 팀 일정을 맞춤으로 구성.','별도 상담','manza1'),
]
cards=''.join(f'<li><a class="tcard" href="{h}"><img src="img/spots/{sp(ph)}" alt="{t} - 오키나와 수중 사진" width="612" height="409" loading="lazy"><span class="tb"><span class="who">{who}</span><b>{t}</b><span class="d">{d}</span><span class="pr">{pr}</span><span class="go">자세히 보기 →</span></span></a></li>' for h,t,who,d,pr,ph in TOURS)
hub=f'''<div class="pt"><div class="wrap"><h1>다이빙 투어</h1><p>오키나와 스쿠버다이빙과 프리다이빙 투어입니다. 유병길 강사와 함께하는 팀이 안내합니다. 원하시는 투어를 골라 주십시오.</p></div></div>
<section class="band"><div class="wrap"><ul class="tcards">{cards}</ul>
<div class="acta" style="margin-top:28px"><p><b>어떤 투어가 맞을지 모르시겠다면</b><br>레벨과 마지막 다이빙 시기를 알려 주시면 맞는 투어를 안내해 드립니다.</p><div class="cta-row" style="margin-top:12px">{kbtn('카카오톡 문의하기')}</div></div>
</div></section>'''
save('tour.html',page('오키나와 다이빙 투어 · 펀다이빙, PADI 강습, 프리다이빙 - 플레어다이브','오키나와 펀다이빙(케라마 보트 3회), PADI 라이센스 강습, 프리다이빙, 4인 이상 팀 투어. 한국인 강사 유병길과 함께하는 팀이 안내합니다.',hub,'다이빙 투어'))

AVMAP={'tour-fun.html':('all','공석 달력'),'tour-padi.html':('all','공석 달력')}
def glance(rows,title='한눈에 보기'):
    return f'<section class="sumbox" aria-label="핵심 정보"><h2>{title}</h2><dl>'+''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in rows)+'</dl></section>'
def sub(fn,title,desc,h1,lead,body,ld=None):
    av=''
    if fn in AVMAP:
        pr,h=AVMAP[fn]
        av=f'<section class="band" id="avail"><div class="wrap"><div class="head"><h2>{h}</h2><p>날짜를 누르면 그날 가능한 프로그램이 나옵니다.</p></div>'+avail(pr,mini=True)+'</div></section>'
    html=f'''{tnav(fn)}<div class="pt"><div class="wrap"><h1>{h1}</h1><p>{lead}</p></div></div>
{body}
{av}
<section class="band plan"><div class="wrap"><div class="acta" style="margin:0;background:#fff"><p><b>공석은 <a href="booking.html#avail" style="color:var(--teal-d)">공석 달력</a>에서 확인하실 수 있습니다. 궁금한 점은 카카오톡으로 문의해 주십시오.</b><br>날짜, 인원, 다이빙 레벨을 알려 주십시오.</p><div class="cta-row" style="margin-top:12px">{kbtn()}<a class="btn sub" href="booking.html">예약 안내</a></div></div></div></section>'''
    save(fn,page(title,desc,html,'다이빙 투어',AVJS if av else ''),ld=ld)

kp=[p for p in PRICES if p[0]=='케라마 제도'][0]
# 본섬 지역: 12/16 유님 결정으로 가격 공개. 케라마와 분리된 '특별 투어 지역'(2일 이상 다이빙 또는 재방문 손님 전용)으로 표시. 설명은 기존 flaredive.com 펀다이빙 페이지와 유님 확정 문구 기준.
REG=[('만자','manza1','오키나와 본섬 북부','어드밴스드 이상, 수중 라이트 소지','2명',
  '산호군과 동굴 지형, 독특한 마크로 생물이 가득한 모래 지형이 있는 지역입니다. 대표 포인트 드림홀은 수직 동굴을 지나 출구에서 오키나와의 푸른 바다를 올려다보는 지형 포인트로, 부력 조절과 이퀄라이징에 문제가 없는 분께 맞습니다.'),
 ('나키진·모토부','nakijin1','오키나와 본섬 북부','오픈워터 이상','2명',
  '생명력 넘치는 오키나와 북부 바다입니다. 모토부의 민나섬은 물고기 떼와 산호초 지대, 세소코섬은 협곡과 수로 지형이 특징입니다. 나키진은 대규모 산호초 지대가 있고, 12월부터 7월까지는 목조 난파선과 만다린피시를 볼 수 있는 포인트가 열립니다.'),
 ('에몬즈','emmons1','오키나와 본섬 북부 · 난파선','어드밴스드 50로그 이상 또는 딥 다이빙 스페셜티, 전날 체크 다이빙','4명',
  '1945년 4월 6일 가미카제 공격을 받고 침몰한 미군 구축함 USS 에몬즈(USS Emmons)입니다. 가장 얕은 곳이 수심 약 35m, 깊은 곳은 45m를 넘고, 선체 길이는 약 108m입니다. 조류가 강하고 시야가 나쁜 날이 잦아 상급자만 참가할 수 있습니다. 선수·중앙·선미에 설치된 부이를 기준으로 두 번의 다이빙에서 선체를 절반씩 둘러봅니다. 배는 45m가 넘는 깊이까지 이어지지만, 안전을 위해 투어는 수심 35m까지만 진행합니다. 딥 다이빙이라 한 번의 다이빙은 20~25분으로 짧습니다. 입수와 하강은 가이드 신호에 맞춰 다 함께 하고, 가이드보다 깊이 내려가지 않으며, 감압 다이빙 없이 무감압 한계 시간(NDL) 안에서 진행합니다.'),
 ('헤도','hedo1','오키나와 본섬 최북단','어드밴스드 50로그 이상 또는 드리프트·DSMB 스페셜티, 전날 체크 다이빙','4명',
  '오키나와 본섬 최북단의 바다입니다. 수중 종유동굴과 굵직한 지형이 특징인 상급자 지역입니다. 대부분 드리프트 다이빙으로 진행하며, 안전을 위해 다이빙 시간 규칙이 엄격합니다. 40분에 SMB를 띄우고 45분에는 수면에 올라와 있어야 합니다. 나하에서 멀어 다이빙은 2회만 진행합니다.')]
RP={p[0]:(p[1],p[3]) for p in PRICES}
RP['나키진·모토부']=RP.get('나키진·모토부',('보트 2회','¥25,000'))
regcards=''.join(f'<li class="rg"><span class="rg-tag">특별 투어</span><img src="img/spots/{sp(ph)}" alt="{n} 수중 사진" width="612" height="409" loading="lazy"><div><h3>{n}</h3><p class="kw">{w}</p><p>{d}</p><p class="rg-price">{RP[n][0]} · 1인 <b>{RP[n][1]}</b></p><ul class="cond"><li><b>참가 조건</b>{lv}</li><li><b>최소 인원</b>{m}</li></ul></div></li>' for n,ph,w,lv,m,d in REG)
# 펀다이빙 페이지 요약 블록. 수온은 일본 기상청 연안 해면수온 평년값(본섬 남부), 칼럼 011과 같은 값.
WTEMP=[22.9,22.2,22.3,23.4,25.1,27.2,29.0,29.2,28.7,27.4,25.8,24.2]
def suit(m): return 's3' if 7<=m<=9 else 'sm' if m in (5,6,10,11) else 's5'
FUN_GLANCE='''<section class="band" id="season"><div class="wrap">
  <h2>월별 수온과 웻슈트</h2>
  <ol class="wt">'''+''.join(f'<li class="{suit(m)}"><b>{t:.0f}°</b><i style="height:{t*3:.0f}px"></i><span>{m}월</span></li>' for m,t in enumerate(WTEMP,1))+'''</ol>
  <ul class="wt-k"><li class="s3">3mm</li><li class="sm">3mm 또는 5mm</li><li class="s5">5mm</li></ul>
  <p class="note">일본 기상청 평년값(℃)입니다. 겨울에는 현장 수온이 20℃까지 내려가는 날도 있습니다.</p>
  <ul class="fx"><li><span>시즌</span><b>1년 내내</b></li><li><span>안내</span><b>한국어</b></li><li><span>비행기</span><b>18시간 뒤</b></li></ul>
</div></section>'''
FUN_FAQ='''<h3>자주 묻는 질문</h3>
  <details><summary>오랜만에 다이빙해도 됩니까?</summary><p>예약 양식에 마지막 다이빙 시기와 로그 수를 적어 주시면 그에 맞춰 포인트와 진행 방식을 준비합니다. 마지막 다이빙 후 시간이 꽤 지났다면 펀다이빙과 함께 핵심 스킬을 복습하는 리프레시 프로그램(+¥5,000)을 권합니다. <a href="faq.html" style="color:var(--teal-d)">자주 묻는 질문</a>에서 자세히 보실 수 있습니다.</p></details>
  <details><summary>다이빙한 날 비행기를 타도 됩니까?</summary><p>피해 주십시오. 케라마처럼 하루에 여러 번 다이빙한 뒤에는 18시간 이상 지나서 탑승해 주십시오. 귀국일에는 다이빙 일정을 잡지 마십시오.</p></details>
  <details><summary>보트에 화장실과 샤워가 있습니까?</summary><ul><li>케라마 다이빙 보트에는 화장실, 민물 샤워, 탈의 공간, 개인 짐 보관 장소, 식수가 있고, 겨울에는 컵라면용 뜨거운 물도 준비되어 있습니다. 사용한 물이 바다로 흘러가므로 샴푸류는 쓸 수 없습니다. 개인 짐의 분실·도난은 책임질 수 없으니 귀중품은 각자 잘 챙겨 주십시오.</li><li>보트에서 3회 다이빙 후 항구로 돌아오며, 중도 하선은 할 수 없습니다. 점심은 보트에서 먹습니다.</li><li>나하 항구에서 약 1시간 이동하므로 멀미가 걱정되시면 멀미약을 미리 준비해 주십시오.</li><li>겨울에는 방풍 자켓(보트코트)을 원하시는 분께 무료로 빌려 드립니다. 수량이 한정되어 있으니 미리 연락해 주십시오. 5mm 웻슈트는 유료 렌탈입니다.</li></ul></details>'''
# class="ko" 항목은 한국어로만 있는 칼럼. 영어·일본어판에서는 i18n post_re가 뺌.
FUN_COLS='''<ul class="colk"><li><a href="column-kerama.html">케라마 가이드</a></li>'''+''.join(f'<li class="ko"><a href="{h}.html">{t}</a></li>' for h,t in [
 ('column-okinawa-dive-points','포인트 비교'),('column-okinawa-diving-season','시즌 고르기'),('column-okinawa-diving-price','가격 비교'),('column-choose-dive-shop','샵 고르는 법')])+'</ul>'
FUN_REVIEW=f'''<section class="band" id="reviews"><div class="wrap">
  <div class="head"><h2>손님 후기</h2><p>{RV_LEAD}</p></div>
  {GSUM}
  <ul class="rvs fun">{''.join(rv_card(*x) for x in REVIEWS if x[0] in ('덕○','Q○○'))}</ul>
  <div class="cta-row" style="margin-top:16px"><a class="btn sub" href="{GMAP_REVIEW}" rel="noopener">구글 리뷰 전체 보기</a></div>
</div></section>'''
sub('tour-fun.html','오키나와 펀다이빙 · 케라마 스쿠버다이빙 25,000엔 - 플레어다이브','오키나와 케라마 제도 보트 펀다이빙 3회 25,000엔. 오픈워터 이상, 2명 기준, 나하 국제거리 주변 숙소 픽업·드롭 포함. 만자·에몬즈·헤도 등 본섬 지역 안내.',
 '오키나와 스쿠버다이빙, 펀다이빙','라이센스가 있는 분을 위한 보트 스쿠버다이빙입니다. 한국어로 안내하며, 나하 숙소에서 모시고 갑니다.',f'''
<section class="band"><div class="wrap">
</div>
<div class="wrap prod">
  <div class="spots one"><img class="pimg" src="img/spots/okinawa-kerama-islands-diving-1.jpg" alt="케라마 제도 수중 사진" width="612" height="409"></div>
  <div class="card pbox">
    <p class="kw" style="color:var(--teal-d);font-weight:500">케라마 제도</p>
    <p class="pp"><span>1인 요금</span> <b>{kp[3]}</b></p>
    <ul class="cond"><li><b>다이빙</b>보트 3회</li><li><b>레벨</b>{kp[6]}</li><li><b>인원</b>2명 기준 (1명은 싱글차지 ¥5,000)</li><li><b>일정</b>07:00 픽업 → 15:30 드롭</li></ul>
    <p class="inc"><b>포함</b>탱크·웨이트, 승선료, 나하 숙소 픽업·드롭, 수중 사진 촬영</p>
    <p class="inc"><b>별도</b>장비 렌탈 (풀렌탈 ¥5,000, 2일차부터 ¥3,500)</p>
    <ul class="note" style="padding-left:18px;margin-top:10px;font-size:14px"><li>1인 참가 시 싱글차지 하루 ¥5,000 (같은 날 합류자가 있으면 받지 않습니다)</li><li>프라이빗 가이드 그룹당 하루 ¥10,000 추가</li><li>예약금 1인 ¥20,000</li></ul>
  </div>
</div></section>
{FUN_GLANCE}
<section class="band plan" id="kerama"><div class="wrap art0">
  <h2>케라마 제도 보트 다이빙</h2>
  <p>케라마 제도는 오키나와 본섬에서 서쪽으로 약 40km 떨어진 해상국립공원으로, 나하 항구에서 보트로 약 1시간 거리입니다. 그날 일행의 레벨과 날씨에 맞춰 포인트를 고르며, 연중 다이빙할 수 있습니다.</p>
  {KSTR_HTML}
  <h3 id="day">하루 일정</h3>
  <p>보트에서 3회 다이빙 후 돌아옵니다. 대략적인 일정이며, 현지 상황에 따라 일부 변경될 수 있습니다. 본섬 지역은 이동 거리에 따라 픽업 시간과 일정이 달라집니다.</p>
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
  {FUN_FAQ}
  {FUN_COLS}
</div></section>
{FUN_REVIEW}
<section class="band special" id="regions"><div class="wrap">
  <div class="head"><span class="eb">SPECIAL TOUR · OKINAWA MAIN ISLAND</span><h2>특별 투어 지역: 만자, 나키진·모토부, 에몬즈, 헤도</h2><p class="sp-badge">2일 이상 다이빙하시는 분, 재방문 손님 전용</p><p>플레어다이브의 본섬 지역 다이빙은 2일 이상 다이빙하시는 분과 재방문 손님께 따로 안내합니다. 일정과 레벨, 로그 수를 카카오톡으로 알려 주시면 그날 바다에 맞는 지역을 안내해 드립니다. 날씨와 일행의 경험에 맞추어 최적의 포인트로 안내합니다.</p></div>
  <ul class="regs">{regcards}</ul>
  <p class="note">본섬 다이빙은 포인트 근처 항구까지 차로 이동하며, 매 다이빙 후 항구로 돌아옵니다. 샤워는 현지 샵이나 항구 시설을, 환복은 간이 탈의실(텐트)을 이용합니다.</p>
</div></section>''',ld=[offer_ld('케라마 제도 펀다이빙 보트 3회',25000,'오픈워터 이상, 2명 기준(1명은 싱글차지 ¥5,000). 탱크·웨이트, 승선료, 나하 숙소 픽업·드롭, 수중 사진 포함','tour-fun.html')])

# 오픈워터 2명 혜택(12/29 유님 결정): 동반 할인 + 혼자 예약한 날짜의 '1명 더 모집' 자동 표시.
# 날짜는 /api/pairs(예약 시트)에서 이 페이지 언어의 것만 받아 보여 줍니다. 없으면 목록이 숨겨집니다.
PAIR='''<div class="duo" id="pair">
  <div><h3>둘이 함께 신청하면 1인 ¥60,000</h3><p>두 분 이상이 함께 예약하시면 1인당 ¥5,000을 할인해 드립니다.</p></div>
  <div><h3>혼자 신청하셔도 1명을 더 모집합니다</h3><p>혼자 예약하시면 같은 날짜에 함께할 분을 홈페이지와 인스타그램에서 모집합니다. 짝이 정해지면 싱글차지 ¥10,000을 받지 않습니다.</p>
  <div id="pair-days" hidden style="margin-top:14px"><p><b>지금 1명을 더 모집하는 날짜</b></p><ul></ul><p class="note">날짜를 누르면 예약 양식이 열립니다. 싱글차지 없이 1인 ¥65,000입니다.</p></div></div>
</div><script>{const b=document.getElementById('pair-days'),L=document.documentElement.lang,f=new Intl.DateTimeFormat(L,{month:'long',day:'numeric',weekday:'short',timeZone:'UTC'});
fetch('/api/pairs').then(r=>r.ok?r.json():null).then(d=>{const p=(d&&d.pairs||[]).filter(x=>x.lang===L);if(!p.length)return;
b.querySelector('ul').innerHTML=p.map(x=>{const a=new Date(x.date+'T00:00:00Z'),e=new Date(+a+864e5);return `<li><a href="${L==='ko'?'':'/'+L}/booking-form?course=ow&n=1&date=${x.date}">${f.format(a)} ~ ${f.format(e)}</a></li>`;}).join('');b.hidden=false;}).catch(()=>{});}</script>'''
OW_SKILLS=['스노클링 300m 또는 10분간 수영·떠 있기','스쿠버 장비 조립과 해체','수중·수면에서 장비와 웨이트를 벗고 다시 착용','마스크와 호흡기에 들어간 물 빼기','공기 잔량 관리와 공기 고갈 상황 대처','비상 수영 상승(CESA)','수중 부력 조절','수중 컴퍼스를 이용한 항법','호흡기 트러블과 다리 쥐 대처, 지친 다이버 끌기','다이빙 후 로그 작성과 복습']
padi_incl='<div class="scroll"><table class="ptab"><thead><tr><th>항목</th><th>오픈워터</th><th>어드밴스드</th></tr></thead><tbody>'+''.join(f'<tr><td>{a}</td>'+''.join(f'<td>{x}</td>' for x in xs)+'</tr>' for a,xs in [
 ('온라인 교재 (PADI eLearning)',['포함']*2),('라이센스 발급비',['포함']*2),('교육비',['포함']*2),('장비 렌탈',['포함']*2),
 ('나하 숙소 픽업·드롭',['포함']*2),('보트 승선료',['2일차 보트 변경 시 ¥7,500','1일 포함']),('식사·음료',['별도']*2)])+'</tbody></table></div>'
sub('tour-padi.html','오키나와 PADI 오픈워터 자격증 2일 65,000엔 · 한국어 강습 - 플레어다이브','오키나와 PADI 오픈워터 2일 65,000엔(전 과정 비치), 어드밴스드 오픈워터 2일 78,000엔. eLearning 교재·발급비·장비·나하 픽업 포함, 전 과정 한국어.',
 'PADI 라이센스 강습','플레어다이브의 PADI 강습은 IDC Staff Instructor 유병길과 함께하는 팀이 전 과정 한국어로 진행합니다. 오픈워터 다이버 과정은 2일, 1인 65,000엔이며 온라인 교재, 라이센스 발급비, 장비 렌탈, 나하 숙소 픽업·드롭이 포함됩니다.',f'''
<section class="band"><div class="wrap">
  {glance([('오픈워터','2일 · ¥65,000 · 전 과정 비치'),('어드밴스드','2일 · ¥78,000 · 어드벤처 다이브 5회 (1일 보트 승선료 포함)'),('진행','전 과정 한국어. 오픈워터는 2명부터 (1명이면 싱글차지 코스당 ¥10,000)'),('공통 포함','PADI eLearning 교재, 라이센스 발급비, 교육비, 나하 숙소 픽업·드롭')])}
  <div class="scroll"><table class="ptab"><thead><tr><th>강습</th><th class="n">기간</th><th>다이빙</th><th class="y">요금</th></tr></thead><tbody>{padi}</tbody></table></div>
  <p class="note" style="margin-top:12px">체험다이빙은 진행하지 않습니다.</p>
</div></section>
<section class="band plan" id="ow"><div class="wrap art0">
  <h2>PADI 오픈워터 다이버 (2일, ¥65,000)</h2>
  <p>PADI 오픈워터 다이버는 처음 스쿠버다이빙을 배우는 분을 위한 입문 자격으로, 수료하면 버디와 함께 최대 수심 18m까지 전 세계에서 다이빙할 수 있습니다. 플레어다이브의 오픈워터 과정은 2일 동안 모두 비치에서 진행합니다. 2일차를 보트 다이빙으로 바꾸면 1인 ¥7,500이 추가됩니다.</p>
  {PAIR}
  <h3>과정 구성</h3>
  <ol><li><b>지식 개발</b> 다이빙 이론과 기본 지식은 PADI eLearning(온라인 교재)으로 미리 공부합니다. 전 섹션과 퀴즈, 최종 시험까지 5~10시간 정도 걸리며, 오키나와에 오기 전에 반드시 마쳐야 합니다. 이론 과정을 마치지 않으면 바다 실습을 시작할 수 없습니다.</li>
  <li><b>제한 수역 실습</b> 비치의 얕고 잔잔한 곳에서 장비 사용법과 수중에서 생길 수 있는 문제의 대처 방법을 익힙니다.</li>
  <li><b>개방 수역 실습</b> 비치에서 배운 스킬을 실제 바다에서 연습하며 독립적인 다이버로서의 기본기를 갖춥니다.</li></ol>
  <h3>연습하는 스킬</h3>
  <ul class="cols2">{''.join(f'<li>{x}</li>' for x in OW_SKILLS)}</ul>
  <h3>참가 조건</h3>
  <ul><li>2명부터 진행합니다. 1명만 참가하시면 싱글차지 ¥10,000(코스당)이 추가됩니다.</li><li>두 분 이상 함께 예약하시면 1인 ¥5,000을 할인합니다.</li><li>수영을 못 해도 참가할 수 있습니다. 물을 무서워하시면 미리 상담해 주십시오.</li><li>만 10세부터 만 65세까지 참가할 수 있습니다. <b>만 60세 이상은 의사 소견서를 반드시 지참</b>하셔야 하며, 없으면 당일 진행할 수 없습니다.</li><li><b>예약 전에 <a href="health.html">다이버 건강 체크리스트</a>를 반드시 확인해 주십시오.</b> 해당 항목이 있으면 나이와 관계없이 의사 소견서가 필요합니다.</li></ul>
  <h3>예약과 교재 대금</h3>
  <p class="note" style="background:#fff6e0;border-radius:8px;padding:12px 14px">PADI 오픈워터·어드밴스드 과정은 예약금 대신 1인 ¥20,000의 <b>교재 대금</b>(PADI eLearning)을 받습니다. 결제가 확인되면 교재를 등록해 드리며, 교재 특성상 <b>등록한 뒤에는 환불되지 않습니다.</b> 등록한 교재는 다른 PADI 샵이나 강사와 강습할 때도 그대로 사용할 수 있습니다. 나머지 강습 요금은 강습을 마친 뒤 정산합니다.</p>
  <h3>라이센스 발급</h3>
  <p>과정을 마치면 바로 라이센스 발급을 신청합니다. 발급된 라이센스는 PADI 앱의 디지털 카드(eCard)로 바로 확인할 수 있습니다. 카드에 들어갈 증명사진(얼굴 전체가 보이는 JPG, 350KB 이하, 짙은 안경·마스크·모자 없이)을 준비해 주십시오.</p>
</div></section>
<section class="band" id="aow"><div class="wrap art0">
  <h2>PADI 어드밴스드 오픈워터 다이버 (2일, ¥78,000)</h2>
  <p>PADI 어드밴스드 오픈워터 다이버는 오픈워터 다음 단계 과정으로, 최대 수심 30m까지 활동 범위를 넓힙니다. 오키나와의 에몬즈, 헤도 같은 유명 포인트는 어드밴스드 이상 자격을 요구합니다. 이론 시험은 없으며 eLearning으로 미리 공부하고 현지에서 강사와 복습합니다.</p>
  <h3>어드벤처 다이브 5회</h3>
  <ul><li>딥 다이빙</li><li>수중 내비게이션</li><li>피크 퍼포먼스 부력</li><li>피시 아이덴티피케이션</li><li>언더워터 내추럴리스트</li></ul>
  <h3>일정</h3>
  <ul><li><b>1일차</b> 비치 다이빙 3회</li><li><b>2일차</b> 보트 다이빙 2회. 원하시면 오후에 펀다이빙 1회를 더할 수 있습니다(1회 ¥5,000).</li></ul>
  <p>1일차 비치 다이빙을 보트 다이빙으로 바꾸면 1인 하루 ¥7,500이 추가됩니다. 다이빙이 오랜만이라면 첫날은 비치에서 천천히 적응하시길 권합니다.</p>
  <h3>참가 조건</h3>
  <ul><li>PADI 오픈워터 다이버 또는 다른 단체의 같은 레벨 자격</li><li>만 12세부터 만 65세까지 참가할 수 있습니다. 만 12~14세는 주니어 자격으로 최대 수심이 21m입니다. <b>만 60세 이상은 의사 소견서를 반드시 지참</b>하셔야 하며, 없으면 당일 진행할 수 없습니다.</li><li><b>예약 전에 <a href="health.html">다이버 건강 체크리스트</a>를 반드시 확인해 주십시오.</b> 해당 항목이 있으면 나이와 관계없이 의사 소견서가 필요합니다.</li></ul>
</div></section>
<section class="band plan" id="incl"><div class="wrap">
  <h2>강습 포함·불포함 내역</h2>
  {padi_incl}
  <p class="note">강습 중에도 안전에 문제가 없다고 판단되면 수중 사진을 무료로 촬영해 드립니다. 일정은 날씨와 해양 상태에 따라 일부 조정될 수 있습니다.</p>
</div></section>''',ld=[offer_ld(a,v,f'{b} 과정, 한국어 진행','tour-padi.html') for a,b,c,y,v in PADI])

sub('tour-free.html','오키나와 프리다이빙 투어 · 보트 종일 23,000엔 - 플레어다이브','오키나와 보트 프리다이빙 종일 23,000엔. 프리다이빙 라이센스 보유자 대상, 4명부터, 나하 지역 항구 집합. 웨이트, 승선료, 수중 사진 포함.',
 '프리다이빙','플레어다이브의 프리다이빙 투어는 프리다이빙 라이센스를 가진 분을 위한 보트 종일 코스로, 1인 23,000엔이며 4명부터 진행합니다. 4명이 모인 일행만 접수하며, 인원이 모자랄 때 다른 손님과 맞춰 드리는 상담은 받지 않습니다. 나하 지역 항구에 직접 집합합니다.','''
<section class="band"><div class="wrap">
  <div class="card" style="max-width:640px"><p class="kw" style="color:var(--teal-d);font-weight:500">보트 · 종일</p><p class="pp" style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid var(--navy);padding-bottom:8px"><span>1인</span> <b style="font-size:28px;color:var(--navy)">¥23,000</b></p>
    <p class="note" style="margin-top:10px">반일 코스는 별도로 문의해 주십시오.</p></div>
  <ul class="cond" style="max-width:640px;margin-top:16px"><li><b>인원</b>4명부터 진행. 4명이 모인 일행만 접수하며, 인원이 모자랄 때 다른 손님과 맞춰 드리는 상담은 받지 않습니다.</li><li><b>스쿠버와 함께</b>스쿠버다이빙과 프리다이빙은 같은 날 함께 진행하지 않으니, 둘 다 하시려면 서로 다른 날짜로 예약해 주십시오.</li><li><b>집합</b>나하 지역 항구 (자가집합)</li><li><b>대상</b>프리다이빙 라이센스 보유자 (단체 불문)</li><li><b>진행</b>펀다이빙만 진행합니다. 강습과 수심 트레이닝용 고정 부이 설치는 하지 않습니다.</li><li><b>일정</b>케라마 펀다이빙과 같습니다 (<a href="tour-fun.html#day" style="color:var(--teal-d)">하루 일정 보기</a>)</li></ul>
  <p class="inc" style="margin-top:14px"><b>포함</b>부이와 웨이트, 승선료, 수중 사진 촬영</p>
  <p class="inc"><b>별도</b>프리다이빙 장비 렌탈 (사전 문의)</p>
  <p class="note" style="margin-top:8px">집합 항구와 시간은 예약 확정 후 안내해 드립니다. 일정은 대략적인 기준이며, 현지 상황에 따라 일부 변경될 수 있습니다.</p>
</div></section>''',ld=[offer_ld('보트 프리다이빙 종일',23000,'프리다이빙 라이센스 보유자, 4명부터','tour-free.html')])

sub('tour-team.html','오키나와 다이빙 팀 투어 (4인 이상) · 동호회·강사 인솔 - 플레어다이브','4인 이상 스쿠버·프리다이빙 팀 투어. 단체 할인, 강사 팀 투어 특별가, 본섬 지역 포함 일정 맞춤 구성. 인원·날짜·경험 횟수를 알려 주시면 일정과 요금을 보내 드립니다.',
 '팀 투어 (4인 이상)','플레어다이브의 팀 투어는 4명 이상의 동호회, 강사가 인솔하는 팀, 지인 모임을 위한 맞춤 일정입니다. 스쿠버와 프리다이빙 모두 가능하며 단체 요금을 적용합니다.','''
<section class="band"><div class="wrap">
  <ul class="pts">
    <li><b>스쿠버·프리다이빙 모두 가능</b> <span>팀의 레벨과 목적에 맞춰 지역, 보트, 다이빙 횟수를 정합니다. 스쿠버와 프리다이빙은 같은 날 함께 진행하지 않고 날짜를 나눠 구성합니다.</span></li>
    <li><b>단체 할인</b> <span>4인 이상 팀에는 단체 요금을 적용합니다.</span></li>
    <li><b>강사 팀 투어 특별가</b> <span>강사가 직접 인솔하는 팀에는 별도 요금을 안내합니다.</span></li>
    <li><b>본섬 지역 포함 구성</b> <span>2일 이상 일정이면 만자, 나키진·모토부, 에몬즈, 헤도 등 본섬 지역도 함께 구성할 수 있습니다.</span></li>
  </ul>
  <h2 style="margin-top:32px">견적 요청 시 알려 주실 내용</h2>
  <ul class="note" style="padding-left:18px;display:grid;gap:4px"><li>인원과 날짜 (도착일·출국일)</li><li>참가자들의 대략적인 다이빙 경험 횟수</li><li>스쿠버·프리다이빙 구분과 원하는 지역</li><li>강사 인솔 여부</li></ul>
  <p class="note" style="margin-top:10px">장비 렌탈과 숙소는 일정이 정해진 뒤 알려 주셔도 됩니다. 숙소 위치는 투어 일정에 맞춰 추천하고 상담해 드립니다.</p>
  <p class="note" style="margin-top:16px"><b>4인 이상 팀의 예약금과 결제</b> 예약금은 1인 50,000원을 한국 계좌로 받습니다. 투어 요금은 다이빙을 마친 뒤 엔화로 전액 결제해 주시고, 예약금은 투어가 끝나면 입금하신 한국 계좌로 그대로 돌려 드립니다. 팀 투어는 단체 할인이 들어가 신용카드 결제를 받지 않습니다.</p>
</div></section>''')
