# 검색·공유용 설정과 도우미 (build.py가 import 합니다)
#
# ★ flaredive.com으로 정식 이전하는 날 할 일: LAUNCH = True 로 바꾸고 `python3 tools/build.py` 실행 후 올리기.
#   - 모든 페이지의 noindex(검색 금지 표시)가 빠집니다.
#   - robots.txt가 검색엔진·AI·카카오톡 미리보기 봇을 허용하고 sitemap 주소를 알립니다.
#   - *.workers.dev 주소로 들어온 손님은 flaredive.com 같은 경로로 301 이동합니다.
#   - 아래 VERIFY에 구글·네이버 소유 확인 값을 넣으면 <head>에 들어갑니다.
import json, os, re, html as _h, datetime

LAUNCH = True
SITE = 'https://flaredive.com'
TODAY = datetime.date.today().isoformat()
VERIFY = {  # 서치 콘솔 / 네이버 서치어드바이저에서 받은 content 값
    'google-site-verification': '-zGAcBxmHo6jdyU0pKYFaCWBPv-fCqHW8xlkQUL0caA',  # 기존 flaredive.com에서 그대로 가져옴
    'naver-site-verification': '4b4caf548dabca5539f4f2819e4627597373be57',
}
KAKAO = 'https://pf.kakao.com/_zFlZd/chat'
KAKAO_NAME = 'FLARE Dive n Travel'  # 카카오톡 채널 검색 이름
LINE_URL = 'https://page.line.me/203zwhso'
LINE_ID = '@203zwhso'
EMAIL = 'booking@flaredive.com'
# Google Analytics 4 측정 ID (예: 'G-ABC123XYZ'). 비워 두면 분석 코드를 넣지 않습니다.
GA4_ID = 'G-LNM2TRGQQ9'  # 기존 flaredive.com과 같은 속성
CLARITY_ID = ''  # Microsoft Clarity 프로젝트 ID(clarity.microsoft.com → 설정 → 설치). 넣으면 화면 클릭 지도·익명 방문 녹화가 켜짐
META_PIXEL_ID = '2247650138823977'  # 메타 이벤트 관리자의 픽셀(데이터 세트) ID 숫자. 넣으면 메타 광고 성과 측정이 켜짐
NO_TRACK_PAGES = ('booking-form.html', 'waiver-form.html')  # 이름·건강 정보를 입력하는 양식에는 Clarity·메타 코드를 넣지 않음
# Travelpayouts 사이트 확인 코드(Drive). 계정 소유 확인용으로 모든 페이지에 있어야 합니다. 자동 광고 기능은 Travelpayouts 계정 화면에서 끕니다.
# 비워 두면 넣지 않습니다. 파트너 번호 619730.
TP_DRIVE = ''  # 12/19 유님: 투어 사진을 누르면 Klook 제휴 페이지로 넘어가는 Drive 자동 광고를 원치 않아 뺌. 다시 넣을 때는 계정에서 자동 광고를 끈 뒤 'https://tp-em.com/NjE5NzMw.js?t=619730'
OG_IMAGE = '/img/og.jpg'  # 1200×630 JPG (카카오톡·페이스북 미리보기)
SAME_AS = ['https://www.instagram.com/flare_dive_travel/', 'https://www.youtube.com/channel/UCfcu0dgi0GXDbDYLTdf3WcA',
           'https://blog.naver.com/flaredive', 'https://pf.kakao.com/_zFlZd', LINE_URL]
DIVE_MAG = 'https://divemagazine.com/underwater-photography/featured-photographer/byunggil-you'

# 파일 → (공개 주소, 이동 경로 이름, 상위 파일). 주소는 .html 없이 씁니다(Cloudflare가 about.html을 /about 으로 보여 줌).
PAGES = {
    'index.html': ('/', '홈', None),
    'about.html': ('/about', '강사 소개', 'index.html'),
    'tour.html': ('/tour', '다이빙 투어', 'index.html'),
    'tour-fun.html': ('/tour-fun', '펀다이빙', 'tour.html'),
    'tour-padi.html': ('/tour-padi', 'PADI 라이센스 강습', 'tour.html'),
    'tour-free.html': ('/tour-free', '프리다이빙', 'tour.html'),
    'tour-team.html': ('/tour-team', '팀 투어', 'tour.html'),
    'price.html': ('/price', '가격안내', 'index.html'),
    'booking.html': ('/booking', '예약하기', 'index.html'),
    'refund.html': ('/refund', '환불 정책', 'booking.html'),
    'health.html': ('/health', '다이버 건강 체크리스트', 'booking.html'),
    'booking-form.html': ('/booking-form', '예약 양식', 'booking.html'),
    'faq.html': ('/faq', '자주 묻는 질문', 'index.html'),
    'column.html': ('/column', '칼럼', 'index.html'),
    'column-kerama.html': ('/column-kerama', '케라마 제도 다이빙 가이드', 'column.html'),
    'legal.html': ('/legal', '사업자 정보·개인정보 처리방침', 'index.html'),
    'waiver-form.html': ('/waiver-form', '면책서류 작성', 'index.html'),
    '404.html': ('/404', '페이지를 찾을 수 없음', 'index.html'),
}
NOINDEX_ALWAYS = {'waiver-form.html', '404.html', 'booking-form.html'}


def url(fn):
    return SITE + PAGES[fn][0]


def crumbs(fn):
    out = []
    while fn:
        out.append(fn)
        fn = PAGES[fn][2]
    return out[::-1]


def breadcrumb_ld(fn):
    cs = crumbs(fn)
    if len(cs) < 2:
        return None
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": PAGES[f][1], "item": url(f)} for i, f in enumerate(cs)]}


PERSON = {
    "@type": "Person", "@id": SITE + "/about#yoo", "name": "유병길", "alternateName": "YOU BYUNGGIL",
    "jobTitle": "PADI IDC Staff Instructor", "url": SITE + "/about", "image": SITE + "/img/okinawa-dive-instructor-you-byunggil.jpg",
    "worksFor": {"@id": SITE + "/#business"},
    "hasCredential": [
        {"@type": "EducationalOccupationalCredential", "name": "PADI IDC Staff Instructor", "identifier": "PADI #261547",
         "recognizedBy": {"@type": "Organization", "name": "PADI", "url": "https://www.padi.com/"}},
        {"@type": "EducationalOccupationalCredential", "name": "일본 잠수사 (潜水士) 국가자격",
         "credentialCategory": "license", "recognizedBy": {"@type": "Organization", "name": "일본 후생노동성"}}],
    "knowsAbout": ["Scuba Diving", "Kerama Islands Diving", "Okinawa Diving", "USS Emmons Wreck Diving", "Underwater Photography", "PADI Diver Training"],
    "knowsLanguage": ["ko", "ja"],
    "subjectOf": {"@type": "Article", "name": "Featured photographer: Byunggil You", "url": DIVE_MAG, "publisher": {"@type": "Organization", "name": "Dive Magazine"}},
}
BUSINESS = {
    "@type": "SportsActivityLocation", "@id": SITE + "/#business",
    "name": "플레어다이브 FLARE DIVE", "alternateName": ["FLARE Dive&Travel", "플레어다이브 오키나와"],
    "description": "오키나와 케라마 제도 보트 펀다이빙과 PADI 라이센스 강습. 한국인 강사 유병길과 함께하는 팀이 안내하며 나하 국제거리 주변 숙소 픽업·드롭을 제공합니다.",
    "url": SITE + "/", "logo": SITE + "/img/logo.jpg", "image": SITE + OG_IMAGE, "email": EMAIL,
    "priceRange": "¥23,000~¥78,000", "currenciesAccepted": "JPY", "paymentAccepted": "Cash, Credit Card",
    "knowsLanguage": ["ko", "ja"],
    "areaServed": [{"@type": "City", "name": "Naha"}, {"@type": "Place", "name": "Kerama Islands"}, {"@type": "AdministrativeArea", "name": "Okinawa"}],
    "founder": {"@id": SITE + "/about#yoo"}, "employee": {"@id": SITE + "/about#yoo"},
    "sameAs": SAME_AS,
    # 주소·전화·영업시간·좌표는 유님 확인 후 BUSINESS_EXTRA에 넣습니다 (구글 비즈니스 프로필과 글자 하나까지 같게).
}
BUSINESS_EXTRA = {  # 12/16 유님: 방문 매장 없음, 구글 지도는 서비스 지역 나하로 등록
    "telephone": "+81-80-2220-6583",
    "openingHours": "Mo-Su 08:00-20:00",
    "address": {"@type": "PostalAddress", "addressLocality": "Urasoe", "addressRegion": "Okinawa", "addressCountry": "JP"},
    "paymentAccepted": "Cash, Credit Card, Bank Transfer",
}


def offer_ld(name, price, desc='', fn='price.html', unit=None):
    o = {"@type": "Offer", "price": str(price), "priceCurrency": "JPY", "availability": "https://schema.org/InStock", "url": url(fn)}
    s = {"@context": "https://schema.org", "@type": "Service", "name": name, "serviceType": "Scuba diving",
         "provider": {"@id": SITE + "/#business"}, "areaServed": "Okinawa, Japan", "offers": o}
    if desc:
        s["description"] = desc
    return s


def ld_tag(objs):
    objs = [o for o in objs if o]
    if not objs:
        return ''
    return '<script type="application/ld+json">' + json.dumps(objs if len(objs) > 1 else objs[0], ensure_ascii=False) + '</script>\n'


def head(fn, title, desc, og_image=None, og_type='website'):
    """<title> 아래에 들어갈 canonical, Open Graph, 소유 확인, robots 태그."""
    u = url(fn)
    img = SITE + (og_image or OG_IMAGE)
    e = lambda s: _h.escape(s, quote=True)
    t = [f'<link rel="canonical" href="{u}">']
    if not LAUNCH:
        t.insert(0, '<meta name="robots" content="noindex, nofollow"><!-- 정식 공개 전: tools/seo.py LAUNCH=True 로 바꾸면 사라집니다 -->')
    elif fn in NOINDEX_ALWAYS:
        t.insert(0, '<meta name="robots" content="noindex">')
    for k, v in VERIFY.items():
        if v:
            t.append(f'<meta name="{k}" content="{e(v)}">')
    t += [f'<meta property="og:type" content="{og_type}">', '<meta property="og:site_name" content="플레어다이브 오키나와">',
          f'<meta property="og:title" content="{e(title)}">', f'<meta property="og:description" content="{e(desc)}">',
          f'<meta property="og:url" content="{u}">', '<meta property="og:locale" content="ko_KR">',
          f'<meta property="og:image" content="{img}">', '<meta property="og:image:width" content="1200">', '<meta property="og:image:height" content="630">',
          '<meta property="og:image:alt" content="오키나와 바닷속 동굴을 지나는 다이버">',
          '<meta name="twitter:card" content="summary_large_image">',
          '<link rel="alternate" type="application/rss+xml" title="플레어다이브 칼럼" href="/rss.xml">',
          '<link rel="icon" href="/favicon.ico" sizes="48x48">', '<link rel="icon" href="/img/icons/favicon-32.png" type="image/png" sizes="32x32">',
          '<link rel="apple-touch-icon" href="/apple-touch-icon.png">', '<link rel="manifest" href="/manifest.webmanifest">',
          '<meta name="theme-color" content="#54C4D0">']
    if fn == '404.html':
        t = [x for x in t if not x.startswith('<link rel="canonical"') and 'og:url' not in x]
    if GA4_ID:
        t.append(f'<script async src="https://www.googletagmanager.com/gtag/js?id={GA4_ID}"></script>'
                 # 예약 관리 앱에 로그인한 기기(유님)의 방문은 통계에서 뺍니다 (admin.js·stats.js 가 fd.me 를 남김)
                 f"<script>try{{if(localStorage.getItem('fd.me'))window['ga-disable-{GA4_ID}']=true}}catch(e){{}}window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('js',new Date());gtag('config','{GA4_ID}');</script>")
    if CLARITY_ID and fn not in NO_TRACK_PAGES:
        t.append('<script>(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","'+CLARITY_ID+'");</script>')
    if META_PIXEL_ID and fn not in NO_TRACK_PAGES:
        t.append("<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('set','autoConfig',false,'"+META_PIXEL_ID+"');fbq('init','"+META_PIXEL_ID+"');fbq('track','PageView');</script>")
    if TP_DRIVE and fn not in ('booking-form.html', 'waiver-form.html'):  # 개인정보·건강 정보를 입력하는 양식에는 외부 코드를 넣지 않음
        t.append('<script data-noptimize="1" data-cfasync="false" data-no-defer="1">(function(){var s=document.createElement("script");s.async=1;s.src="'+TP_DRIVE+'";document.head.appendChild(s);})();</script>')
    return '\n'.join(t) + '\n'


ICON_KAKAO = '<svg class="kico" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3C6.48 3 2 6.58 2 11c0 2.85 1.86 5.35 4.66 6.77-.15.53-.97 3.4-1 3.63 0 0-.02.17.09.24.11.06.24.01.24.01.32-.04 3.7-2.43 4.28-2.84.56.08 1.14.12 1.73.12 5.52 0 10-3.58 10-8S17.52 3 12 3z"/></svg>'


def contact_ids():
    """카카오톡·LINE 앱이 안 열릴 때(인스타그램·네이버 앱 안 브라우저) 직접 검색할 수 있게 ID를 글자로 보여 줌."""
    row = lambda k, v: f'<li><span class="k">{k}</span> <span class="v">{v}</span> <button type="button" class="cp" data-copy="{v}">복사</button></li>'
    return ('<ul class="ids" aria-label="연락처 직접 검색">' + row('카카오톡 채널', KAKAO_NAME) + row('LINE ID', LINE_ID) + row('이메일', EMAIL) + '</ul>')


COPYJS = '''<script>
document.addEventListener('click',e=>{const b=e.target.closest('button.cp');if(!b)return;const v=b.dataset.copy;
const ok=()=>{const t=b.textContent;b.textContent='복사됨';setTimeout(()=>b.textContent=t,1500)};
if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(v).then(ok,()=>prompt('복사해 주십시오',v));else prompt('복사해 주십시오',v);});
</script>'''


def finish(fn, html):
    """완성된 html 다듬기: 내부 링크를 정식 주소로, 라벨·값 사이 공백, 외부 새 창 링크 보안."""
    def rel(m):
        name, frag = m.group(1), m.group(2) or ''
        f = name + '.html'
        if f not in PAGES:
            return m.group(0)
        return f'href="{PAGES[f][0]}{frag}"'
    html = re.sub(r'href="([a-z0-9-]+)\.html(#[^"]*)?"', rel, html)
    # 글자만 뽑을 때 "다이빙보트 3회"처럼 붙지 않도록
    html = re.sub(r'</b>(?=[^\s<])', '</b> ', html)
    html = re.sub(r'</b><(span|a )', r'</b> <\1', html)
    # 새 창 외부 링크
    html = re.sub(r'target="_blank" rel="noopener"', 'target="_blank" rel="noopener noreferrer"', html)
    # 사진·스크립트·스타일 주소를 / 로 시작하게 (없는 주소의 404 페이지에서도 깨지지 않도록)
    html = re.sub(r'(src|href|data-src)="(?![a-z]+:|/|#)((?:img/|[\w-]+\.(?:css|js|json|png|jpg|pdf)\b)[^"]*)"', r'\1="/\2"', html)
    html = html.replace('`img/spots/${f}`', '`/img/spots/${f}`')
    return html


# ---------------- 사이트 루트 파일 (Workers가 직접 응답: worker/site-files.js)
AI_BOTS = ['Googlebot', 'Googlebot-Image', 'Yeti', 'Bingbot', 'Applebot', 'Daumoa', 'Google-Extended', 'OAI-SearchBot', 'ChatGPT-User',
           'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'kakaotalk-scrap', 'facebookexternalhit', 'Facebot', 'Twitterbot', 'Linespider']


def robots():
    lines = ['# FLARE DIVE robots.txt']
    for b in AI_BOTS:
        lines += [f'User-agent: {b}', 'Allow: /', 'Disallow: /api/', 'Disallow: /qr-waiver/', 'Disallow: /admin/', '']
    lines += ['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Disallow: /qr-waiver/', 'Disallow: /admin/', '', f'Sitemap: {SITE}/sitemap.xml', '']
    return '\n'.join(lines)


def sitemap(mods):
    items = ''.join(f'<url><loc>{url(f) if f in PAGES else f}</loc><lastmod>{d}</lastmod></url>' for f, d in mods)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{items}</urlset>\n'


def rss(items):
    """items: [(file, title, desc, date)]"""
    def rfc(d):
        return datetime.datetime.strptime(d, '%Y-%m-%d').strftime('%a, %d %b %Y 09:00:00 +0900')
    e = lambda s: _h.escape(s, quote=False)
    body = ''.join(f'<item><title>{e(t)}</title><link>{url(f)}</link><guid isPermaLink="true">{url(f)}</guid><description>{e(d)}</description><pubDate>{rfc(dt)}</pubDate></item>' for f, t, d, dt in items)
    last = rfc(max(dt for *_, dt in items)) if items else rfc(TODAY)
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>플레어다이브 오키나와 다이빙 칼럼</title>'
            f'<link>{SITE}/column</link><description>오키나와 다이빙 지역, 요금, 강습, 준비물 안내. 유병길 강사(PADI #261547)가 직접 정리합니다.</description>'
            f'<language>ko</language><lastBuildDate>{last}</lastBuildDate>{body}</channel></rss>\n')


# 옛 flaredive.com(WordPress·Shopify) 주소 → 새 주소 (flaredive-audit/redirects.csv 기준)
REDIRECTS = {
    '/okinawa-fun-diving': '/tour-fun', '/padi-diver-course': '/tour-padi', '/padi-specialty-diver': '/tour-padi',
    '/freediving-snorkeling': '/tour-free', '/sea-lion-tour-2026detail': '/tour-team', '/contact': '/booking',
    '/cancellation-policy': '/refund', '/medical-check-for-scuba': '/health', '/scuba-health-check': '/health',
    '/booking/health-check': '/health', '/booking/cancellation-policy': '/refund',
    '/오시는-길': '/booking', '/숙소-주변-안내': '/booking', '/숙소-소개': '/booking', '/recruit': '/about',
    '/pages/about': '/about', '/pages/contact': '/booking', '/pages/faq': '/faq', '/pages/price': '/price',
    '/pages/cancellation-policy': '/refund', '/pages/medical-check-for-scuba': '/health',
    '/products/padi-openwater-diver': '/tour-padi', '/products/padi-advanced-openwater-diver': '/tour-padi',
    '/products/padi-specialty-diver': '/tour-padi', '/okinawa-whale-snorkeling': '/', '/shop': '/',
    '/feed': '/rss.xml', '/img_202210032006410-mp4': '/', '/10346k-다이버-메디컬-양식-diver-medical-1': '/health',
    '/sitemap_index.xml': '/sitemap.xml', '/page-sitemap.xml': '/sitemap.xml', '/sitemap-1.xml': '/sitemap.xml',
    '/image-sitemap-1.xml': '/sitemap.xml', '/video-sitemap-1.xml': '/sitemap.xml', '/news-sitemap.xml': '/sitemap.xml',
    '/post-sitemap.xml': '/sitemap.xml', '/product-sitemap.xml': '/sitemap.xml', '/wp-sitemap.xml': '/sitemap.xml',
    '/scuba/fun-diving': '/tour-fun', '/scuba/padi-courses': '/tour-padi', '/team-tour': '/tour-team',
}
# 앞부분이 같으면 이동 (긴 것부터 검사)
PREFIX = [('/en/products/', '/en/tour-fun'), ('/en/collections/', '/en/tour-fun'), ('/ja/products/', '/ja/tour-fun'), ('/ja/collections/', '/ja/tour-fun'),
          ('/products/', '/tour-fun'), ('/collections/', '/tour-fun'), ('/category/', '/'), ('/wp-admin', '/'), ('/wp-json', '/'),
          ('/m_okinawa-', '/'), ('/wp-content/uploads/', '/')]
# 옛 영어 주소 → 새 영어 페이지(/en/…)로 영구 이동(301). (12/19 영어판 공개)
REDIRECTS.update({
    '/okinawa-fun-diving-en': '/en/tour-fun', '/price-en': '/en/price', '/contact-en': '/en/booking', '/faq-en': '/en/faq',
    '/cancellation-policy-en': '/en/refund', '/medical-check-for-scuba-en': '/en/health', '/padi-diving-certification-en': '/en/tour-padi',
    '/padi-diver-course-en': '/en/tour-padi', '/padi-specialty-diver-en': '/en/tour-padi', '/freediving-snorkeling-en': '/en/tour-free',
    '/en/shop': '/en/', '/en/products/padi-openwater-diver': '/en/tour-padi', '/en/products/padi-advanced-openwater-diver': '/en/tour-padi',
    '/en/scuba/fun-diving': '/en/tour-fun', '/en/scuba/padi-courses': '/en/tour-padi', '/en/team-tour': '/en/tour-team',
    '/en/booking/cancellation-policy': '/en/refund', '/en/booking/health-check': '/en/health',
    '/accommodation': '/en/booking', '/accommodation-2': '/en/booking', '/accomodation': '/en/booking',
    '/en/pages/about': '/en/about', '/en/pages/contact': '/en/booking', '/en/pages/faq': '/en/faq', '/en/pages/price': '/en/price',
})
# 옛 일본어 주소 → 새 일본어 페이지(/ja/…)로 영구 이동(301). (12/19 일본어판)
REDIRECTS.update({
    '/ja/home': '/ja/', '/ja/shop': '/ja/', '/okinawa-fun-diving-jp': '/ja/tour-fun', '/contact-jp': '/ja/booking', '/faq-jp': '/ja/faq',
    '/cancellation-policy-jp': '/ja/refund', '/medical-check-for-scuba-jp': '/ja/health', '/padi-diver-course-jp': '/ja/tour-padi',
    '/padi-specialty-diver-jp': '/ja/tour-padi', '/okinawa-discover-diving-jp': '/ja/',
})
LANG_TEMP = {}
# 예약 양식 바로가기(폼을 바꾸면 여기 한 줄만 수정)
FORMS = {'/booking/form': '/booking-form', '/en/booking/form': '/en/booking-form', '/ja/booking/form': '/ja/booking-form',
         # AI 상담 예약 바로가기: 예약하기 페이지에서 상담 창이 예약 대화로 열림(chat.js)
         '/ai-booking': '/booking?chat=book', '/en/ai-booking': '/en/booking?chat=book', '/ja/ai-booking': '/ja/booking?chat=book'}


MANIFEST = json.dumps({'name': '플레어다이브 오키나와', 'short_name': '플레어다이브', 'lang': 'ko', 'start_url': '/', 'display': 'browser',
                       'background_color': '#ffffff', 'theme_color': '#54C4D0',
                       'icons': [{'src': '/img/icons/icon-192.png', 'sizes': '192x192', 'type': 'image/png'},
                                 {'src': '/img/icons/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}]}, ensure_ascii=False)


def worker_module(mods, rss_items, llms_txt):
    data = {
        'LIVE': LAUNCH, 'HOST': SITE.split('//')[1], 'ROBOTS': robots(), 'SITEMAP': sitemap(mods), 'RSS': rss(rss_items), 'LLMS': llms_txt,
        'MANIFEST': MANIFEST, 'REDIRECTS': REDIRECTS, 'PREFIX': PREFIX, 'LANG_TEMP': LANG_TEMP, 'FORMS': FORMS,
    }
    return ('// 자동 생성 파일입니다. 직접 고치지 말고 tools/seo.py 를 고친 뒤 python3 tools/build.py 를 실행하십시오.\n'
            + ''.join(f'export const {k} = {json.dumps(v, ensure_ascii=False)};\n' for k, v in data.items()))
