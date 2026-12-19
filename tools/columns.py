# 칼럼 페이지 생성 (build.py 마지막에서 exec로 실행됨: page, ptable, PRICES, INCL, OUT 사용)
K='https://pf.kakao.com/_zFlZd/chat'
UPDATED='2026-12-03'  # 처음 쓴 날
MODIFIED='2026-12-15'  # 마지막으로 고친 날 (내용을 고치면 바꿈)
AUTHOR='<aside class="author"><img src="img/okinawa-dive-instructor-you-byunggil.jpg" alt="유병길 강사" width="64" height="64" loading="lazy"><div><b>글 · 유병길</b><span>PADI IDC Staff Instructor #261547 · 2009년 프로 라이센스 취득 · 2015년부터 오키나와 다이빙 가이드</span><span>최종 수정 '+MODIFIED+'</span></div></aside>'
def cta(detail_href,detail_label):
    return f'<div class="acta colcta"><p><b>이 글을 쓴 유병길 강사와 함께하는 팀이 안내합니다</b><br>PADI IDC Staff Instructor #261547. 날짜와 인원, 다이빙 레벨을 알려 주시면 맞는 일정을 안내해 드립니다.</p><div class="cta-row" style="margin-top:12px"><a class="btn sub" href="{detail_href}">{detail_label}</a><a class="btn sub" href="booking.html#avail">공석 달력 확인</a><a class="btn sub" href="booking.html#plan">예상 요금 계산</a><a class="btn kakao" href="{K}">{ICON_KAKAO}카카오톡 문의</a></div></div>'

# (파일, 제목, 요약, 분류, 태그, 사진, 공개일) — 하루에 한 편씩 공개.
# 케라마 칼럼은 이 파일 아래쪽에 직접 쓰여 있고, 나머지 칼럼은 tools/columns/*.py 에 한 편씩 있습니다.
# 각 칼럼 파일의 date(공개일)가 오늘(일본 시간) 이후면 아직 공개하지 않습니다(목록·사이트맵·RSS에서도 빠짐).
import glob, datetime as _dt
TODAY_JST=_dt.datetime.now(_dt.timezone(_dt.timedelta(hours=9))).date().isoformat()
COLFILES=[]
for _f in sorted(glob.glob(S+'columns/*.py')):
    _g={}
    exec(open(_f).read(),_g)
    COLFILES.append(_g['COL'])
NEWCOLS=[c for c in COLFILES if c['date']<=TODAY_JST]
COLS=[('column-kerama.html','케라마 제도 다이빙 가이드','처음 가는 분이 알아야 할 위치, 레벨, 하루 일정, 요금','지역 가이드',['케라마 다이빙','오키나와 펀다이빙','바다거북'],'kerama1',UPDATED)]
COLS+=[(c['slug']+'.html',c['short'],c['summary'],c['cat'],c['tags'],c['thumb'],c['date']) for c in NEWCOLS]
COLS.sort(key=lambda c:c[6],reverse=True)  # 최신 글이 위로
for c in NEWCOLS:
    PAGES[c['slug']+'.html']=('/'+c['slug'],c['short'],'column.html')
from collections import Counter
LIVE=[c for c in COLS if c[0]!='#']  # 본문이 완성된 글만 목록·사이트맵·RSS에 올림
cats=Counter(c[3] for c in LIVE); tags=Counter(t for c in LIVE for t in c[4])
def crow(h,t,d,cat,tg,ph,n):
    live=h!='#'
    tl=''.join(f'<span>#{x}</span>' for x in tg)
    inner=f'<img src="{ph if ph.startswith("img/") else "img/spots/"+sp(ph)}" alt="{t} 칼럼 대표 사진" width="612" height="409" loading="lazy"><div><span class="kw">{cat}</span><h2>{t}</h2><p>{d}</p><p class="tags">{tl}</p></div>'
    return f'<li class="crow"><a href="{h}">{inner}</a></li>'
rows=''.join(crow(*c) for c in LIVE)
side=('<aside class="cside" aria-label="글 분류와 태그"><h2>분류</h2><ul class="clist"><li><a href="column.html" aria-current="page">전체 <span>'+str(len(LIVE))+'</span></a></li>'
 +''.join(f'<li><a href="column.html">{k} <span>{v}</span></a></li>' for k,v in cats.items())
 +'</ul><h2>태그</h2><p class="tags">'+''.join(f'<a href="column.html">#{k}</a>' for k in tags)+'</p></aside>')
hub=f'''<div class="pt"><div class="wrap"><h1>오키나와 다이빙 칼럼</h1><p>현지에서 직접 안내하며 확인한 내용만 정리합니다. 지역, 요금, 준비 과정을 자세히 다룹니다.</p></div></div>
<section class="band"><div class="wrap chub"><ul class="crows">{rows}</ul>{side}</div></section>'''
save('column.html',page('오키나와 다이빙 칼럼 - 플레어다이브','오키나와 다이빙 지역, 요금, 자격증, 준비물에 관한 칼럼. PADI IDC Staff Instructor 유병길 강사가 직접 정리합니다.',hub,'칼럼'))

# ---------- 케라마 칼럼
KFAQ=[
 ('케라마 다이빙은 초보자도 참가할 수 있습니까?','오픈워터 다이버 이상이면 참가할 수 있습니다. 케라마 제도에는 초보자에게 맞는 잔잔한 포인트부터 상급자용 드리프트·지형 포인트까지 있어, 그날 일행의 레벨에 맞춰 포인트를 고릅니다.'),
 ('혼자서도 예약할 수 있습니까?','케라마 제도는 2명 기준이지만 혼자서도 참가할 수 있습니다. 1인 참가 시 싱글차지 5,000엔(하루당)이 추가되며, 같은 날 다른 예약자가 합류하면 받지 않습니다.'),
 ('바다거북을 꼭 볼 수 있습니까?','케라마 제도는 바다거북을 볼 확률이 높은 지역이며, 리퀘스트가 있으면 가능성이 높은 포인트를 우선 고릅니다. 다만 야생동물이므로 100% 보장할 수는 없습니다.'),
 ('보트에서 샤워와 환복이 가능합니까?','케라마 다이빙 보트에는 화장실, 민물 샤워, 탈의 공간, 개인 짐 보관 장소, 식수가 있고, 겨울에는 컵라면용 뜨거운 물도 준비되어 있습니다. 사용한 물이 바다로 흘러가므로 샴푸류는 쓸 수 없습니다. 개인 짐의 분실·도난은 책임질 수 없으니 귀중품은 각자 잘 챙겨 주십시오.'),
 ('멀미가 걱정됩니다.','나하 항구에서 케라마까지 보트로 약 1시간 이동합니다. 멀미가 걱정되시면 멀미약을 미리 준비해 주십시오. 다이빙 샵은 의약품을 판매할 수 없습니다.'),
 ('겨울에도 케라마 다이빙이 가능합니까?','연중 다이빙이 가능합니다. 수온과 기온이 낮아지는 겨울에는 방풍 자켓(보트코트)을 원하시는 분께 무료로 빌려 드립니다(수량 한정, 미리 연락). 5mm 웻슈트는 유료 렌탈입니다.'),
]
kfaq_html=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in KFAQ)
kprice=[p for p in PRICES if p[0]=='케라마 제도'][0]
art=f'''<nav class="crumb wrap" aria-label="현재 위치"><a href="index.html">홈</a> › <a href="column.html">칼럼</a> › <span>케라마 제도 다이빙 가이드</span></nav>
<article class="art wrap">
<header>
  <p class="kw"><a href="column.html">지역 가이드</a> · 케라마 다이빙</p>
  <h1>케라마 제도 다이빙 가이드: 처음 가는 분이 알아야 할 것</h1>
  <p class="lead">케라마 제도는 오키나와에서 초보자부터 상급자까지 가장 폭넓게 추천하는 다이빙 지역입니다. 위치와 이동, 참가 레벨, 하루 일정, 요금과 준비물을 순서대로 정리했습니다.</p>
  {AUTHOR}
</header>

<section class="sumbox" aria-label="핵심 정보">
  <h2>한눈에 보기</h2>
  <dl>
    <dt>위치</dt><dd>오키나와 본섬 서쪽 약 40km 해상, 해상국립공원</dd>
    <dt>이동</dt><dd>나하 항구에서 보트로 약 1시간</dd>
    <dt>다이빙 방식</dt><dd>보트 다이빙 3회</dd>
    <dt>참가 레벨</dt><dd>{kprice[6]}</dd>
    <dt>요금</dt><dd>1인 {kprice[3]} (나하 숙소 픽업·드롭 포함), 2명 기준, 1명은 싱글차지 ¥5,000</dd>
    <dt>볼 수 있는 것</dt><dd>산호초 지대, 흰동가리, 바다거북</dd>
    <dt>시즌</dt><dd>연중 다이빙 가능</dd>
  </dl>
</section>

<nav class="toc" aria-label="목차"><b>목차</b><ol>
  <li><a href="#where">케라마 제도는 어떤 곳인가</a></li>
  <li><a href="#level">누가 참가할 수 있는가</a></li>
  <li><a href="#day">하루 일정</a></li>
  <li><a href="#price">요금과 포함사항</a></li>
  <li><a href="#prep">준비물과 주의할 점</a></li>
  <li><a href="#faq">자주 묻는 질문</a></li>
</ol></nav>

<h2 id="where">케라마 제도는 어떤 곳인가</h2>
<p>케라마 제도는 오키나와 본섬에서 서쪽으로 약 40km 떨어진 해상에 흩어진 섬들로 이루어진 해상국립공원입니다. 나하 항구에서 보트로 약 1시간 거리입니다.</p>
<p>초보자에게 맞는 잔잔한 포인트부터 상급자가 찾는 드리프트·지형 포인트까지 수백 곳의 다이빙 포인트가 있습니다. 시야가 맑은 날이 많고, 산호초 지대에서 흰동가리와 바다거북을 높은 확률로 만날 수 있습니다.</p>
<p>같은 케라마라도 보트마다 들르는 포인트와 성격이 다릅니다. 손님의 레벨과 리퀘스트를 보고 그날 이용할 보트를 고릅니다.</p>
<figure class="afig"><img src="img/spots/okinawa-kerama-islands-diving-1.jpg" alt="케라마 제도 산호초 수중 사진" width="612" height="409" loading="lazy"><figcaption>케라마 제도에서 촬영</figcaption></figure>

<h2 id="level">누가 참가할 수 있는가</h2>
<p>오픈워터 다이버 이상이면 참가할 수 있습니다. 포인트는 날씨와 함께 보트를 이용하는 다이버의 레벨에 맞춰 정합니다.</p>
<ul>
  <li>라이센스를 막 취득한 분: 수심이 얕고 잔잔한 포인트 위주로 안내합니다.</li>
  <li>오랜만에 다이빙하는 분: 예약 양식에 마지막 다이빙 시기와 로그 수를 적어 주시면 그에 맞춰 준비합니다.</li>
  <li>경험이 많은 분: 지형·드리프트 포인트 등 리퀘스트를 알려 주십시오.</li>
</ul>
<p>라이센스가 없는 분은 <a href="tour-padi.html">PADI 오픈워터 과정</a>(2일, 전 과정 비치 진행)을 먼저 안내해 드립니다.</p>

<h2 id="day">하루 일정</h2>
<p>나하 국제거리 주변 숙소 픽업 기준입니다. 보트에서 3회 다이빙 후 돌아오며, 중도 하선은 할 수 없습니다.</p>
<p class="note">대략적인 일정이며, 현지 상황에 따라 일부 변경될 수 있습니다.</p>
<div class="scroll"><table class="ptab"><thead><tr><th>시간</th><th>내용</th></tr></thead><tbody>
<tr><td>07:00</td><td>나하 숙소 픽업</td></tr><tr><td>07:30</td><td>항구 도착, 장비 세팅 및 다이빙 브리핑</td></tr>
<tr><td>08:00</td><td>케라마 제도로 출항</td></tr><tr><td>09:00</td><td>1회 다이빙</td></tr>
<tr><td>10:00</td><td>포인트 이동, 2회 다이빙</td></tr><tr><td>11:00</td><td>보트에서 점심 식사</td></tr>
<tr><td>12:00</td><td>3회 다이빙</td></tr><tr><td>14:30</td><td>항구 도착, 로그 작성</td></tr><tr><td>15:30</td><td>숙소 드롭</td></tr>
</tbody></table></div>
<p>픽업이 이른 편이라 호텔 조식은 어려울 수 있습니다. 전날 편의점에서 아침과 점심을 준비해 두시길 권합니다.</p>

{cta('tour-fun.html','케라마 펀다이빙 자세히')}

<h2 id="price">요금과 포함사항</h2>
<div class="scroll"><table class="ptab"><tbody>
<tr class="hl"><td><b style="color:var(--navy)">케라마 제도 보트 3회</b></td><td class="y">{kprice[3]}</td></tr>
<tr><td>1인 참가 시 싱글차지 (하루당, 합류자 발생 시 없음)</td><td class="y" style="font-size:16px">+¥5,000</td></tr>
<tr><td>프라이빗 가이드 (그룹당 하루)</td><td class="y" style="font-size:16px">+¥10,000</td></tr>
<tr><td>풀렌탈 (2일차부터 ¥3,500)</td><td class="y" style="font-size:16px">¥5,000</td></tr>
</tbody></table></div>
{INCL}
<p>예약금은 1인 20,000엔이며, 잔금은 다이빙을 마친 뒤 신용카드 또는 엔화로 정산합니다. 다른 지역 요금은 <a href="price.html">가격안내</a>에서 비교하실 수 있습니다.</p>

<h2 id="prep">준비물과 주의할 점</h2>
<ul>
  <li>수영복과 수건은 꼭 가지고 오십시오. 필요하면 갈아입을 옷도 챙겨 주십시오.</li>
  <li>보트에 화장실, 민물 샤워, 탈의 공간, 짐 보관 장소, 식수가 있습니다. 샴푸류는 사용할 수 없고, 귀중품은 각자 챙겨 주십시오.</li>
  <li>보트로 약 1시간 이동하므로 멀미가 걱정되시면 멀미약을 미리 준비해 주십시오.</li>
  <li>선크림은 해양 생태계에 해로워 권하지 않습니다.</li>
  <li>수중 사진은 안전에 문제가 없다고 판단되는 경우 무료로 촬영해 드립니다.</li>
</ul>

<h2 id="faq">자주 묻는 질문</h2>
{kfaq_html}
<p style="margin-top:12px"><a href="faq.html" style="color:var(--teal-d);font-weight:500">전체 FAQ 보기</a></p>

{cta('price.html','케라마 투어 요금 보기')}

<section class="rel" aria-label="관련 칼럼과 검색어">
  <h2>함께 읽으면 좋은 글</h2>
  <ul class="rlist"><li><a href="tour-fun.html">케라마 제도 펀다이빙 요금과 예약 조건</a></li><li><a href="tour-fun.html#regions">본섬 지역 다이빙: 만자, 나키진·모토부, 에몬즈, 헤도</a></li><li><a href="price.html">오키나와 다이빙 가격안내</a></li><li><a href="faq.html">자주 묻는 질문</a></li></ul>
  <p class="tags"><span>#케라마 다이빙</span><span>#케라마제도 스쿠버다이빙</span><span>#오키나와 펀다이빙</span><span>#오키나와 바다거북</span><span>#나하 픽업 다이빙</span></p>
</section>
</article>'''
ALD=json.dumps([
 {"@context":"https://schema.org","@type":"Article","headline":"케라마 제도 다이빙 가이드: 처음 가는 분이 알아야 할 것","inLanguage":"ko","datePublished":UPDATED,"dateModified":MODIFIED,
  "author":{"@type":"Person","name":"유병길","jobTitle":"PADI IDC Staff Instructor","identifier":"PADI #261547","url":"https://flaredive.com/about"},
  "publisher":{"@type":"Organization","name":"FLARE DIVE 플레어다이브","url":"https://flaredive.com/"},
  "about":{"@type":"Place","name":"케라마 제도 (Kerama Islands)"},"mainEntityOfPage":"https://flaredive.com/column-kerama","image":"https://flaredive.com/img/spots/okinawa-kerama-islands-diving-1.jpg"},
 {"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in KFAQ]}
],ensure_ascii=False)
save('column-kerama.html',page('케라마 제도 다이빙 가이드 · 레벨, 일정, 요금 - 플레어다이브','케라마 제도 보트 다이빙 안내. 나하에서 보트로 약 1시간, 오픈워터 이상 참가, 보트 3회 25,000엔(나하 숙소 픽업 포함). 하루 일정과 준비물, 자주 묻는 질문.',art,'칼럼','',f'<script type="application/ld+json">{ALD}</script>\n'),og_type='article')

# ---------- tools/columns/*.py 칼럼을 같은 틀로 만듭니다 (케라마 칼럼과 같은 구성)
def render_col(C):
    fn=C['slug']+'.html'
    live_rel=[(h,t) for h,t in C.get('related',[]) if not h.startswith('column-') or h in PAGES]
    au=AUTHOR.replace('최종 수정 '+MODIFIED,'최종 수정 '+C.get('modified',C['date']))
    toc=''.join(f'<li><a href="#{i}">{h}</a></li>' for i,h,_ in C['sections'])+('<li><a href="#faq">자주 묻는 질문</a></li>' if C.get('faq') else '')
    body=''
    for n,(i,h,html) in enumerate(C['sections']):
        body+=f'<h2 id="{i}">{h}</h2>\n{html}\n'
        if n==C.get('cta_after',1): body+=cta(*C['cta'])+'\n'
    faq=''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in C.get('faq',[]))
    tags=''.join(f'<span>#{t}</span>' for t in C.get('keywords',C['tags']))
    rel=''.join(f'<li><a href="{h}">{t}</a></li>' for h,t in live_rel)
    glance=''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in C['glance'])
    art=f'''<nav class="crumb wrap" aria-label="현재 위치"><a href="index.html">홈</a> › <a href="column.html">칼럼</a> › <span>{C['short']}</span></nav>
<article class="art wrap">
<header>
  <p class="kw"><a href="column.html">{C['cat']}</a> · {C['tags'][0]}</p>
  <h1>{C['h1']}</h1>
  <p class="lead">{C['lead']}</p>
  {au}
</header>
<section class="sumbox" aria-label="핵심 정보"><h2>한눈에 보기</h2><dl>{glance}</dl></section>
<nav class="toc" aria-label="목차"><b>목차</b><ol>{toc}</ol></nav>
{body}
{'<h2 id="faq">자주 묻는 질문</h2>'+faq+'<p style="margin-top:12px"><a href="faq.html" style="color:var(--teal-d);font-weight:500">전체 FAQ 보기</a></p>' if faq else ''}
{cta(*C.get('cta2',C['cta']))}
<section class="rel" aria-label="관련 칼럼과 검색어"><h2>함께 읽으면 좋은 글</h2><ul class="rlist">{rel}</ul><p class="tags">{tags}</p></section>
</article>'''
    img=C.get('og') or C['thumb']
    ld=[{"@context":"https://schema.org","@type":"Article","headline":C['h1'],"description":C['desc'],"inLanguage":"ko","datePublished":C['date'],"dateModified":C.get('modified',C['date']),
      "author":{"@type":"Person","name":"유병길","jobTitle":"PADI IDC Staff Instructor","identifier":"PADI #261547","url":"https://flaredive.com/about"},
      "publisher":{"@type":"Organization","name":"FLARE DIVE 플레어다이브","url":"https://flaredive.com/"},
      "mainEntityOfPage":"https://flaredive.com/"+C['slug'],"image":"https://flaredive.com/"+img,"keywords":", ".join(C.get('keywords',C['tags']))}]
    if C.get('faq'):
        ld.append({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub('<[^>]+>','',a)}} for q,a in C['faq']]})
    save(fn,page(C['title'],C['desc'],art,'칼럼','',f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>\n'),og_type='article')
for _c in NEWCOLS: render_col(_c)
