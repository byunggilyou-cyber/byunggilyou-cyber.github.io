# 환불 정책 + 다이버 건강 체크리스트 (build.py 끝에서 exec)
Q=lambda t='확인 필요':f' <span class="q">{t}</span>'
import os as _os
PDF_LOCAL='img/padi-diver-medical-ko.pdf'  # 이 파일을 넣으면 새 사이트 파일로 연결됩니다
PDF_PADI='https://pro-cms.padi.com/sites/default/files/documents/training-hub/10346K_Diver_Medical_Participant_Questionnaire_2022-02-01.pdf'  # PADI 공식 한국어판(10346K, 2022-02-01, 3쪽)
PDF=PDF_LOCAL if _os.path.exists(OUT+PDF_LOCAL) else PDF_PADI
def ptop(h1,lead): return f'<div class="pt"><div class="wrap" style="max-width:860px"><h1>{h1}</h1><p>{lead}</p></div></div>'
def tail(): return f'''<div class="acta" style="margin-top:28px"><p><b>궁금한 점은 카카오톡으로 문의해 주십시오.</b></p><div class="cta-row" style="margin-top:12px">{kbtn('카카오톡 문의하기')}<a class="btn sub" href="booking.html">예약 안내</a></div></div>'''

rf=ptop('환불 정책','예약 전에 꼭 확인해 주십시오. 예약금은 모든 투어와 강습 공통으로 1인 ¥20,000이며(4인 이상 팀은 1인 50,000원, 한국 계좌), 펀다이빙, 프리다이빙, 강습, 팀 투어 모두 같은 기준을 적용합니다.')+f'''
<section class="band" style="padding-top:8px"><div class="wrap pol" style="max-width:860px">
  <div class="card"><h2>전액 환불</h2>
    <ul><li>투어일 8일 전까지 취소하시는 경우, 예약금을 전액 환불합니다.</li><li>기상 악화나 해상 상태 악화로 투어가 취소되는 경우, 예약금을 전액 환불합니다.</li></ul>
    <p><b>PADI 강습의 교재 대금은 예외입니다.</b> PADI 오픈워터·어드밴스드 과정은 예약금 대신 1인 ¥20,000의 교재 대금(PADI eLearning)을 받습니다. 결제가 확인되면 교재를 등록해 드리며, 교재 특성상 등록한 뒤에는 기상 악화를 포함한 어떤 경우에도 환불되지 않습니다. 등록한 교재는 다른 PADI 샵이나 강사와 강습할 때도 그대로 사용할 수 있습니다.</p></div>
  <div class="card" id="sea"><h2>안전을 위한 진행 판단과 당일 취소</h2>
    <p>투어 진행 여부는 손님의 안전을 최우선으로 판단합니다. 당일 일기 예보와 현장의 실제 바다 상황을 함께 확인하고, 안전하게 진행하기 어렵다고 판단되면 저희가 먼저 투어를 취소하고 예약금을 전액 환불해 드립니다.</p>
    <p style="margin-top:10px">날씨 앱이나 AI의 답변은 넓은 지역의 예보를 바탕으로 하므로 그날 포인트의 실제 바다와 다를 수 있습니다. 예보를 보고 걱정되실 때는 취소를 결정하시기 전에 먼저 문의해 주십시오. 현장 상황과 판단 이유를 설명해 드리겠습니다.</p>
    <p style="margin-top:10px">투어를 진행하기로 한 날에는 보트와 강사가 이미 준비되어 있습니다. 이때 개인 판단으로 당일 취소하시면 투어 요금 100%가 청구되니 양해 부탁드립니다.</p></div>
  <div class="card"><h2>예약금 환불 불가</h2>
    <p>아래의 경우 보내 주신 예약금을 위약금으로 처리합니다.</p>
    <ul>
      <li>투어일 7일 전부터 예약을 취소하는 경우</li>
      <li>픽업 시간이나 정해진 집합 장소·시간에 늦어 참가하지 못한 경우</li>
      <li>다른 손님이나 전체 안전을 위협하는 행동으로 참가가 중지된 경우</li>
      <li>음주나 약물이 의심되어 참가가 중지된 경우</li>
      <li>건강 체크리스트를 제대로 확인하지 않았거나, 해당 사항을 알리지 않아 참가가 중지된 경우</li>
      <li>투어 당일 본인의 컨디션 문제로 다이빙을 포기하는 경우 (기본 요금이 발생합니다)</li>
    </ul></div>
  <div class="card"><h2>투어 요금 전액 청구</h2>
    <ul>
      <li>투어 전날 또는 당일에 취소하는 경우</li>
      <li>투어를 진행하기로 한 날에 개인 판단으로 당일 취소하는 경우</li>
      <li>이유와 관계없이 당일 연락 없이 나타나지 않은 경우 (No Show)</li>
    </ul></div>
  <div class="card"><h2>위약금</h2>
    <table class="ptab"><tbody>
      <tr><td>예약금 환불 불가에 해당하는 경우</td><td class="y">예약금 (1인 ¥20,000)</td></tr>
      <tr><td>전액 청구에 해당하는 경우</td><td class="y">투어 요금 전액</td></tr>
    </tbody></table></div>
  <p class="note">건강 상태와 관련된 내용은 <a href="health.html" style="color:var(--teal-d)">다이버 건강 체크리스트</a>를 확인해 주십시오.</p>
  {tail()}
</div></section>'''
save('refund.html',page('환불 정책 · 예약 취소와 위약금 - 플레어다이브','오키나와 다이빙 예약 취소와 환불 기준. 기상 악화 시 예약금 전액 환불, 취소 시점별 위약금을 안내합니다.',rf,'예약하기'))

H=[('폐, 호흡, 심장, 혈액',['흉부·심장·심장 판막 수술, 스텐트·심박 조율기 등 이식형 의료 기기, 기흉, 만성 폐 질환','최근 12개월 이내 천식, 쌕쌕거림, 심한 알레르기, 건초열, 기도 울혈로 운동에 제한이 있었던 경우','협심증, 운동 시 흉통, 심부전, 침수성 폐부종, 심장마비, 뇌졸중, 심장 질환 약 복용','최근 12개월 이내 반복되는 기침, 기관지염, 폐기종 진단','최근 30일 이내 폐, 호흡, 심장, 혈액과 관련된 증상']),
 ('45세 이상',['현재 흡연 또는 니코틴 흡입','높은 콜레스테롤 수치','고혈압','50세 이전에 심장 질환이나 뇌졸중으로 사망한 가족, 또는 심장 질환 가족력(부정맥, 관상 동맥 질환, 심근병증 포함)']),
 ('체력',['보통 정도의 운동이 어려운 경우 (예: 1.6km를 14분 안에 걷기, 200m를 쉬지 않고 수영하기)','최근 12개월 이내 체력이나 건강 문제로 평소 신체 활동을 하지 못한 경우']),
 ('눈, 귀, 코, 부비동',['최근 6개월 이내 부비동 수술','귀 질환, 귀 수술, 청력 상실, 균형 문제','최근 12개월 이내 반복되는 부비동염','최근 3개월 이내 안과 수술']),
 ('수술',['최근 12개월 이내 수술을 받았거나, 과거 수술과 관련된 문제가 계속되는 경우']),
 ('신경계',['최근 5년 이내 의식 상실을 동반한 머리 부상','계속되는 신경계 부상 또는 질환','최근 12개월 이내 반복되는 편두통, 예방약 복용','최근 5년 이내 실신 또는 의식 상실','간질, 발작, 경련, 예방약 복용']),
 ('정신 건강',['최근 5년 이내 심리적 문제, 공황 발작, 약물·알코올 중독 치료','학습 장애 또는 발달 장애 진단','주요 우울증, 자살 생각, 공황 발작, 조절되지 않는 양극성 장애','지속적인 치료나 특별한 배려가 필요한 정신 건강 상태']),
 ('허리, 대사 질환',['최근 6개월 이내 반복되는 허리 질환으로 일상 활동에 제한','최근 12개월 이내 허리·척추 수술','최근 12개월 이내 약물 또는 식이 조절이 필요한 당뇨병, 임신성 당뇨병','신체 활동을 제한하는 교정되지 않은 탈장','최근 6개월 이내 치료받지 않은 궤양이나 상처 문제, 또는 궤양 수술']),
 ('위장',['의학적 승인을 받지 않은 장루(Ostomy)','최근 7일 이내 탈수로 병원 치료','최근 6개월 이내 위·장 궤양 또는 궤양 수술','잦은 속쓰림, 위산 역류, 역류성 식도염(GERD)','활동성 궤양성 대장염 또는 크론병','최근 12개월 이내 비만 수술']),
 ('처방약',['처방약을 복용 중인 경우 (경구 피임약, 메플로퀸(라리암) 제외)'])]
hl=''.join(f'<details class="hc"><summary><span class="no">{i}</span>{t}</summary><ul>{"".join(f"<li>{x}</li>" for x in xs)}</ul></details>' for i,(t,xs) in enumerate(H,1))
hc=ptop('다이버 건강 체크리스트','다이빙은 건강한 몸과 마음이 필요합니다. 예약 전에 아래 항목을 확인해 주십시오.')+f'''
<section class="band" style="padding-top:8px"><div class="wrap pol" style="max-width:860px">
  <div class="card"><h2>먼저 확인해 주십시오</h2>
    <ul>
      <li>몸이 불편한 날에는 다이빙하지 마십시오.</li>
      <li>감염병이 의심되면 본인과 다른 분을 위해 참가하지 마십시오.</li>
      <li>임신 중이거나 임신을 계획 중이라면 다이빙하지 마십시오.</li>
      <li>이 체크리스트는 스쿠버 다이빙과 프리다이빙 모두에 해당합니다. 본인과 함께 다이빙하는 분의 안전을 위해 정직하게 확인해 주십시오.</li>
    </ul></div>
  <h2 style="margin-top:28px">해당하는 항목이 있는지 확인해 주십시오</h2>
  <p class="note">PADI 다이버 메디컬 질의서(10346K) 기준입니다. 항목을 누르면 자세한 내용이 열립니다.</p>
  <div class="hcl">{hl}</div>
  <div class="card" style="margin-top:24px;border-color:var(--teal)"><h2>의사 소견서가 필요한 경우</h2>
    <p><b>PADI 강습은 만 60세 이상이면 해당 항목이 없어도 의사 소견서를 반드시 지참하셔야 합니다.</b> 강습은 만 65세까지 진행하며, 소견서가 없으면 당일 진행할 수 없습니다.</p>
    <p style="margin-top:10px">펀다이빙과 프리다이빙은 모든 항목에 해당하지 않으면 의사 검진이 필요하지 않습니다. 하나라도 해당하면 다이버 메디컬 양식을 가지고 의사의 검진을 받고, 다이빙 가능 승인을 받아 오셔야 참가할 수 있습니다. 소견서는 한국어·일본어·영어로 받으시고, 그 밖의 언어는 PADI 메디컬 양식에 받아 주십시오. 해당 여부가 애매하다면 예약 전에 카카오톡으로 먼저 상담해 주십시오.</p>
    <p style="margin-top:12px"><a class="btn sub" href="{PDF}" target="_blank" rel="noopener" >다이버 메디컬 양식 (PDF, 한국어)</a></p>
    <p class="note" style="margin-top:8px">의사에게 보여 드릴 때는 영문판이나 일본어판이 편할 수 있습니다. 같은 양식입니다: <a href="img/padi-diver-medical-en.pdf" target="_blank" rel="noopener" style="color:var(--teal-d)">영문판 (English)</a> · <a href="img/padi-diver-medical-ja.pdf" target="_blank" rel="noopener" style="color:var(--teal-d)">일본어판 (日本語)</a></p></div>
  <div class="card" id="emergency" style="margin-top:24px"><h2>다이빙 중 비상 대비</h2>
    <p>케라마 다이빙 보트에는 응급 산소가 실려 있습니다. 감압증이 의심되면 재압 치료가 가능한 남부도쿠슈카이 병원(南部徳洲会病院, 야에세초) 등으로 바로 연계합니다.</p>
    <p style="margin-top:10px">플레어다이브는 PADI 재팬의 강사 배상책임보험, 샵 배상책임보험, 참가자 상해보험에 가입되어 있으나, 보상 조건과 한도가 정해져 있어 모든 치료비를 보장하지 않습니다. 만에 하나 있을 수 있는 사고에 대비해 개인 다이빙 보험(DAN 등) 가입을 강력히 권장합니다.</p></div>
  <p class="note">건강 상태를 알리지 않아 참가가 중지되면 위약금이 발생합니다. <a href="refund.html" style="color:var(--teal-d)">환불 정책</a>을 함께 확인해 주십시오.</p>
  {tail()}
</div></section>'''
save('health.html',page('다이버 건강 체크리스트 · 다이빙 전 메디컬 확인 - 플레어다이브','스쿠버 다이빙과 프리다이빙 전에 확인할 건강 항목. PADI 다이버 메디컬 기준, 의사 검진이 필요한 경우를 안내합니다.',hc,'예약하기'))

# 면책서류 작성 안내 (푸터에서만 연결)
WQ='qr-waiver/'
wf=ptop('면책서류 작성','다이빙 전에 휴대폰으로 면책서류와 건강 질문서를 작성해 주십시오. 한국어, English, 日本語로 작성할 수 있습니다.')+f'''
<section class="band" style="padding-top:8px"><div class="wrap" style="max-width:860px">
  <div class="wfq">
    <div class="wfq-t">
      <p>작성에 5분 정도 걸립니다. 서명까지 마치면 입력하신 이메일로 서명한 서류 사본(PDF)을 보내 드립니다.</p>
      <div class="cta-row"><a class="btn main big" href="{WQ}">면책서류 작성하기</a></div>
      <p class="note" style="margin-top:14px">현장에서는 이 QR 코드를 휴대폰 카메라로 비추면 같은 화면이 열립니다. QR 코드를 누르면 크게 볼 수 있습니다.</p>
    </div>
    <a class="wfq-q" href="img/waiver-qr.png" target="_blank" rel="noopener" title="QR 코드 크게 보기"><img src="img/waiver-qr.png" alt="면책서류 작성 페이지로 연결되는 QR 코드" width="200" height="200"><span>눌러서 크게 보기</span></a>
  </div>
  <p class="note" style="margin-top:20px">작성 전에 <a href="health.html" style="color:var(--teal-d)">다이버 건강 체크리스트</a>를 확인해 주십시오.</p>
  {tail()}
</div></section>'''
save('waiver-form.html',page('면책서류 작성 - 플레어다이브','다이빙 전 면책서류와 건강 질문서를 휴대폰으로 작성하는 페이지입니다.',wf,''))

# 사업자 정보(일본 특정상거래법 표기) + 개인정보 처리방침
# 유님 확인이 필요한 값은 비워 두었습니다. 채우면 그대로 표에 나옵니다.
LEGAL={
 'name':'플레어다이브 FLARE DIVE (FLARE Dive&Travel)',
 'owner':'유병길 (YOU BYUNGGIL)',
 'address':'',   # 사업장 주소 (비우면 '요청 시 공개' 문구)
 'phone':'+81-80-2220-6583 (영업시간 08:00~20:00, 투어 중에는 받지 못할 수 있습니다)',
 'tax':'표시 금액은 소비세 포함입니다.',
 'retention':'예약 정보와 면책서류는 7년간 보관한 뒤 파기합니다.',
}
ASK='요청하시면 지체 없이 알려 드립니다. 이메일이나 카카오톡으로 문의해 주십시오.'
lrows=[('판매업자',LEGAL['name']),('운영 책임자',LEGAL['owner']),('소재지',LEGAL['address'] or ASK),('전화번호',LEGAL['phone'] or ASK),
 ('이메일',f'<a href="mailto:{EMAIL}">{EMAIL}</a>'),('문의',f'<a href="{KAKAO}" target="_blank" rel="noopener">카카오톡 채널 {KAKAO_NAME}</a>, <a href="{LINE_URL}" target="_blank" rel="noopener">LINE {LINE_ID}</a>'),
 ('판매 가격','각 투어 페이지와 <a href="price.html">가격안내</a>에 표시한 금액 (1인 기준, 엔화)'+((' '+LEGAL['tax']) if LEGAL['tax'] else '')),
 ('요금 외 비용','장비 렌탈(선택), 식사·음료, 렌터카로 직접 오시는 경우 일부 항구의 주차료'),
 ('결제 방법과 시기','예약금 1인 ¥20,000: 예약 양식 확인 후 메일로 보내 드리는 Square 결제 링크로 카드 결제. 잔금: 다이빙을 마친 뒤 신용카드 또는 엔화 현금(카드 수수료 없음). 팀 투어는 엔화 현금 또는 한국 계좌 이체만 가능'),
 ('서비스 제공 시기','예약이 확정된 투어일'),
 ('취소·환불','투어일 8일 전까지 취소 시 예약금 전액 환불, 7일 전부터 예약금 환불 불가, 전날·당일 취소와 연락 없는 불참은 투어 요금 전액. 투어 진행 여부는 손님의 안전을 최우선으로 판단하며, 진행하기로 한 날에 개인 판단으로 당일 취소하시면 투어 요금 100% 청구. 기상 악화로 투어가 취소되면 예약금 전액 환불. 자세한 내용은 <a href="refund.html">환불 정책</a>')]
lg=ptop('사업자 정보·개인정보 처리방침','플레어다이브의 사업자 정보와 손님 개인정보를 다루는 방법입니다.')+f'''
<section class="band" style="padding-top:8px"><div class="wrap pol" style="max-width:860px">
  <div class="card"><h2>사업자 정보 (特定商取引法に基づく表記)</h2>
  <table class="ptab"><tbody>{''.join(f'<tr><th scope="row" style="width:30%">{a}</th><td>{b}</td></tr>' for a,b in lrows)}</tbody></table></div>
  <div class="card"><h2>개인정보 처리방침</h2>
  <h3>받는 정보</h3>
  <ul><li>예약 양식: 대표자 이름, 인원, 코스, 날짜, 참가자별 이름·성별·자격 단체·레벨·로그 수·마지막 다이빙 시기, 렌탈 사이즈(키, 몸무게, 신발), 요청 사항, 숙소, 이메일, 전화번호</li>
  <li>PADI 강습 예약: 참가자 전원의 생년월일과 이메일</li>
  <li>면책서류와 건강 질문서: 이름, 생년월일, 연락처, 비상 연락처, 건강 질문 답변, 서명</li>
  <li>카카오톡·LINE·이메일 상담 내용, 홈페이지 AI 상담 대화 내용</li></ul>
  <h3>쓰는 곳</h3>
  <ul><li>예약 확인, 일정 안내, 픽업, 장비 준비</li><li>안전한 다이빙 진행과 비상시 연락</li><li>PADI 교재(eLearning) 등록과 강습 수료 시 라이센스 발급 신청</li><li>예약금 결제와 환불 처리</li></ul>
  <h3>함께 쓰는 서비스</h3>
  <p>정보 보관과 처리를 위해 Google(예약 양식, 면책서류 보관), Square(예약금 결제), Cloudflare(홈페이지 운영), Anthropic(홈페이지 AI 상담){', Google Analytics(방문 통계: 어느 페이지를 보고 어떤 버튼을 눌렀는지, 이름 등 개인을 알아볼 수 있는 정보는 받지 않음)' if seo.GA4_ID else ''}{', Microsoft Clarity(화면 이용 분석: 어디를 누르고 어디까지 내려 보았는지 익명으로 기록하며, 입력하신 글자와 상담 대화 내용은 가려서 기록하지 않음. 예약 양식과 면책서류 페이지에는 쓰지 않음)' if seo.CLARITY_ID else ''}{', Meta(페이스북·인스타그램 광고 성과 측정: 광고를 보고 방문했는지와 문의 버튼을 눌렀는지를 쿠키로 확인하며, 이름·연락처·건강 정보는 보내지 않음. 예약 양식과 면책서류 페이지에는 쓰지 않음)' if seo.META_PIXEL_ID else ''}{', Travelpayouts(숙소 예약 사이트 제휴 링크의 수수료 집계: 제휴 링크를 누른 기록을 쿠키로 확인하며, 이름 등 개인을 알아볼 수 있는 정보는 보내지 않음)' if seo.TP_DRIVE else ''} 서비스를 이용합니다. 카드 번호는 Square가 직접 처리하며 플레어다이브는 받지 않습니다.</p>
  <h3>제3자 제공</h3>
  <p>법령에 따른 경우와 PADI 교재 등록·라이센스 발급처럼 손님이 신청한 서비스에 꼭 필요한 경우를 빼고는 제3자에게 제공하지 않습니다.</p>
  <h3>보관과 파기</h3>
  <p>{LEGAL['retention'] or '이용 목적을 이룬 뒤에는 지체 없이 파기합니다. 법령이 보관을 요구하는 정보는 그 기간 동안 보관합니다.'}</p>
  <h3>열람·정정·삭제 요청</h3>
  <p>본인의 정보를 보거나 고치거나 지우고 싶으시면 <a href="mailto:{EMAIL}">{EMAIL}</a>로 연락해 주십시오.</p>
  <p class="note">최종 수정 2026-12-26</p></div>
  {tail()}
</div></section>'''
save('legal.html',page('사업자 정보·개인정보 처리방침 - 플레어다이브','플레어다이브(FLARE DIVE)의 사업자 정보, 결제와 환불 기준, 개인정보 처리방침을 안내합니다.',lg,''))
