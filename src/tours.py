# 다이빙 투어 허브 + 세부 4페이지 (build.py 끝에서 exec)
K='http://pf.kakao.com/_zFlZd/chat'
KICO='<svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>'
def kbtn(t='카카오톡 문의하기'): return f'<a class="btn kakao" href="{K}">{KICO}{t}</a>'
def tnav(cur):
    items=[('tour-fun.html','펀다이빙'),('tour-padi.html','PADI 라이센스 강습'),('tour-free.html','프리다이빙'),('tour-team.html','팀 투어')]
    return '<nav class="subnav wrap" aria-label="다이빙 투어 메뉴"><a href="tour.html">다이빙 투어</a>'+''.join(f'<a href="{h}"'+(' aria-current="page"' if h==cur else '')+f'>{t}</a>' for h,t in items)+'</nav>'

TOURS=[
 ('tour-fun.html','펀다이빙','라이센스가 있는 분','케라마 제도 보트 3회. 나하 숙소 픽업·드롭 포함.','¥25,000부터','kerama1'),
 ('tour-padi.html','PADI 라이센스 강습','처음 시작하는 분, 다음 단계로 가는 분','오픈워터 3일 과정, 수영장과 비치에서 한국어로 진행.','¥99,000부터','nakijin1'),
 ('tour-free.html','프리다이빙','프리다이빙 라이센스가 있는 분','보트 종일 코스. 4명부터, 나하 지역 항구 집합.','¥23,000','motobu1'),
 ('tour-team.html','팀 투어 (4인 이상)','동호회·강사 팀·지인 모임','스쿠버·프리다이빙 팀 일정을 맞춤으로 구성.','별도 상담','manza1'),
]
cards=''.join(f'<li><a class="tcard" href="{h}"><img src="img/spots/{ph}.jpg" alt="" width="612" height="409" loading="lazy"><span class="tb"><span class="who">{who}</span><b>{t}</b><span class="d">{d}</span><span class="pr">{pr}</span><span class="go">자세히 보기 →</span></span></a></li>' for h,t,who,d,pr,ph in TOURS)
hub=f'''<div class="pt"><div class="wrap"><h1>다이빙 투어</h1><p>모든 투어는 유병길 강사가 직접 안내합니다. 원하시는 투어를 골라 주십시오.</p></div></div>
<section class="band"><div class="wrap"><ul class="tcards">{cards}</ul>
<div class="acta" style="margin-top:28px"><p><b>어떤 투어가 맞을지 모르시겠다면</b><br>레벨과 마지막 다이빙 시기를 알려 주시면 맞는 투어를 안내해 드립니다.</p><div class="cta-row" style="margin-top:12px">{kbtn('카카오톡 문의하기')}</div></div>
</div></section>'''
open(OUT+'tour.html','w').write(page('오키나와 다이빙 투어 · 펀다이빙, PADI 강습, 프리다이빙 - 플레어다이브','오키나와 펀다이빙(케라마 보트 3회), PADI 라이센스 강습, 프리다이빙, 4인 이상 팀 투어. 한국인 강사 유병길이 직접 안내합니다.',hub,'다이빙 투어'))

AVMAP={'tour-fun.html':('all','공석 달력'),'tour-padi.html':('all','공석 달력')}
def sub(fn,title,desc,h1,lead,body):
    av=''
    if fn in AVMAP:
        pr,h=AVMAP[fn]
        av=f'<section class="band" id="avail"><div class="wrap"><div class="head"><h2>{h}</h2><p>날짜를 누르면 그날 가능한 프로그램이 나옵니다.</p></div>'+avail(pr,mini=True)+'</div></section>'
    html=f'''{tnav(fn)}<div class="pt"><div class="wrap"><h1>{h1}</h1><p>{lead}</p></div></div>
{body}
{av}
<section class="band plan"><div class="wrap"><div class="acta" style="margin:0;background:#fff"><p><b>공석은 <a href="booking.html#avail" style="color:var(--teal-d)">공석 달력</a>에서 확인하실 수 있습니다. 궁금한 점은 카카오톡으로 문의해 주십시오.</b><br>날짜, 인원, 다이빙 레벨을 알려 주십시오.</p><div class="cta-row" style="margin-top:12px">{kbtn()}<a class="btn sub" href="booking.html">예약 안내</a></div></div></div></section>'''
    open(OUT+fn,'w').write(page(title,desc,html,'다이빙 투어',AVJS if av else ''))

kp=[p for p in PRICES if p[0]=='케라마 제도'][0]
sub('tour-fun.html','오키나와 펀다이빙 · 케라마 제도 보트 다이빙 - 플레어다이브','케라마 제도 보트 3회 25,000엔, 오픈워터 이상, 1명부터. 나하 국제거리 주변 숙소 픽업·드롭 포함.',
 '펀다이빙','라이센스를 가진 분을 위한 보트 다이빙입니다. 모든 펀다이빙은 보트 다이빙으로 진행합니다.',f'''
<section class="band"><div class="wrap prod">
  <div class="spots one"><img class="pimg" src="img/spots/kerama1.jpg" alt="케라마 제도 수중 사진" width="612" height="409"></div>
  <div class="card pbox">
    <p class="kw" style="color:var(--teal-d);font-weight:500">케라마 제도</p>
    <p class="pp"><span>1인 요금</span><b>{kp[3]}</b></p>
    <ul class="cond"><li><b>다이빙</b>보트 3회</li><li><b>레벨</b>{kp[6]}</li><li><b>인원</b>1명부터 출발</li><li><b>일정</b>07:00 픽업 → 15:30 드롭</li></ul>
    <p class="inc"><b>포함</b>다이빙 보험, 탱크·웨이트, 승선료, 나하 숙소 픽업·드롭, 수중 사진 촬영</p>
    <p class="inc"><b>별도</b>장비 렌탈 (풀렌탈 ¥5,000, 2일차부터 ¥3,500)</p>
    <ul class="note" style="padding-left:18px;margin-top:10px;font-size:14px"><li>1인 참가 시 싱글차지 ¥5,000 (같은 날 합류자가 있으면 받지 않습니다)</li><li>프라이빗 가이드 그룹당 ¥10,000 추가</li></ul>
  </div>
</div>
<div class="wrap">{OTHERS}<p style="margin-top:16px"><a href="column-kerama.html" style="color:var(--teal-d);font-weight:500">케라마 제도 다이빙 가이드 읽기</a> · <a href="booking.html#day" style="color:var(--teal-d);font-weight:500">하루 일정 보기</a></p></div></section>''')

sub('tour-padi.html','오키나와 PADI 라이센스 강습 · 오픈워터 3일 - 플레어다이브','PADI 오픈워터 3일 99,000엔, 수영장과 비치에서 한국어로 진행. 어드밴스드, 레스큐, EFR 과정 안내.',
 'PADI 라이센스 강습','전 과정 한국어로 진행합니다. IDC Staff Instructor로서 강사 과정도 상담 가능합니다.',f'''
<section class="band"><div class="wrap">
  <div class="scroll"><table class="ptab"><thead><tr><th>강습</th><th class="n">기간</th><th>다이빙</th><th class="y">요금</th></tr></thead><tbody>{padi}</tbody></table></div>
  <p class="note" style="margin-top:12px">오픈워터 과정은 수영장과 비치에서 진행합니다. 스페셜티 코스와 패키지 구성은 문의해 주십시오.</p>
</div></section>''')

sub('tour-free.html','오키나와 프리다이빙 투어 · 보트 종일 - 플레어다이브','프리다이빙 라이센스 보유자 대상 보트 프리다이빙. 종일 23,000엔, 4명부터. 나하 지역 항구 집합, 케라마 보트 일정과 같습니다.',
 '프리다이빙','숨을 참고 수중으로 직접 내려가는 다이빙입니다. 프리다이빙 라이센스를 가진 분이 대상이며, 보트로 진행합니다.','''
<section class="band"><div class="wrap">
  <div class="card" style="max-width:640px"><p class="kw" style="color:var(--teal-d);font-weight:500">보트 · 종일</p><p class="pp" style="display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid var(--navy);padding-bottom:8px"><span>1인</span><b style="font-size:28px;color:var(--navy)">¥23,000</b></p>
    <p class="note" style="margin-top:10px">반일 코스(1인 ¥18,000)는 별도 문의로 안내합니다.</p></div>
  <ul class="cond" style="max-width:640px;margin-top:16px"><li><b>인원</b>4명부터 진행</li><li><b>집합</b>나하 지역 항구 (자가집합)</li><li><b>대상</b>프리다이빙 라이센스 보유자</li><li><b>일정</b>케라마 펀다이빙과 같습니다 (<a href="booking.html#day" style="color:var(--teal-d)">하루 일정 보기</a>)</li></ul>
  <p class="inc" style="margin-top:14px"><b>포함</b>다이빙 보험, 웨이트, 승선료, 수중 사진 촬영</p>
  <p class="inc"><b>별도</b>프리다이빙 장비 렌탈 (사전 문의)</p>
  <p class="note" style="margin-top:8px">집합 항구와 시간은 예약 확정 후 안내해 드립니다. 일정은 대략적인 기준이며, 현지 상황에 따라 일부 변경될 수 있습니다.</p>
</div></section>''')

sub('tour-team.html','오키나와 다이빙 팀 투어 (4인 이상) - 플레어다이브','4인 이상 스쿠버·프리다이빙 팀 투어. 단체 할인, 강사 팀 투어 특별가, 일정 맞춤 구성.',
 '팀 투어 (4인 이상)','동호회, 강사가 인솔하는 팀, 지인 모임을 위한 맞춤 일정입니다.','''
<section class="band"><div class="wrap">
  <ul class="pts">
    <li><b>스쿠버·프리다이빙 모두 가능</b><span>팀의 레벨과 목적에 맞춰 지역, 보트, 다이빙 횟수를 정합니다.</span></li>
    <li><b>단체 할인</b><span>4인 이상 팀에는 단체 요금을 적용합니다.</span></li>
    <li><b>강사 팀 투어 특별가</b><span>강사가 직접 인솔하는 팀에는 별도 요금을 안내합니다.</span></li>
    <li><b>본섬 지역 포함 구성</b><span>2일 이상 일정이면 만자, 나키진·모토부, 에몬즈, 헤도 등 본섬 지역도 함께 구성할 수 있습니다.</span></li>
  </ul>
  <p class="note" style="margin-top:16px">인원, 날짜, 레벨, 원하는 지역을 알려 주시면 일정과 요금을 정리해 보내 드립니다.</p>
</div></section>''')
