# 새 예약 양식 (/booking-form). build.py 가 pages_main.py 다음에 실행합니다.
# 제출은 /api/booking (worker/index.js) → 샵 구글 Apps Script "FLARE 예약 접수" → '예약 목록' 시트.
# AI 상담·공석 달력·요금 계산기에서 ?course=&date=&days=&n=&src= 로 값을 채워 엽니다.
BF_HOTELS=[h[0] for h in HOTELS]
bf_css='''<style>
.bf{max-width:760px}.bf fieldset{border:1px solid var(--line);border-radius:12px;padding:18px 18px 8px;margin:0 0 18px;background:#fff}
.bf legend{font-weight:700;color:var(--navy);padding:0 6px;font-size:17px}
.bf label.f{display:block;font-weight:500;margin:10px 0 4px;font-size:15px}.bf .req::after{content:" *";color:#c0392b}
.bf .bad{border-color:#c0392b!important;box-shadow:0 0 0 2px rgba(192,57,43,.15)}
.bf input[type=text],.bf input[type=email],.bf input[type=tel],.bf input[type=date],.bf input[type=number],.bf select,.bf textarea{width:100%;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #cfd8dc;border-radius:8px;background:#fff}
.bf .row2{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}.bf .row3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0 10px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}.chips label{position:relative}
.chips input{position:absolute;opacity:0;pointer-events:none}.chips span{display:inline-block;border:1px solid #cfd8dc;border-radius:999px;padding:8px 14px;font-size:14.5px;cursor:pointer;background:#fff}
.chips input:checked+span{background:var(--navy);border-color:var(--navy);color:#fff}.chips input:focus-visible+span{outline:2px solid var(--teal)}
.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;margin:6px 0 10px}.cards label{position:relative}
.cards input{position:absolute;opacity:0}.cards span{display:block;border:1px solid #cfd8dc;border-radius:10px;padding:10px 12px;cursor:pointer;font-size:14px;line-height:1.5;height:100%}
.cards span b{display:block;font-size:15.5px;color:var(--navy)}.cards input:checked+span{border:2px solid var(--teal);background:#f1fbfc}
.pp-card{border:1px dashed #cfd8dc;border-radius:10px;padding:12px 14px;margin:10px 0}.pp-card h4{margin:0 0 4px;font-size:15px;color:var(--navy)}
.bf .msg{font-size:14px;margin:6px 0 4px;padding:8px 12px;border-radius:8px}.bf .msg.ok{background:#e9f7ef;color:#1e6b3a}.bf .msg.warn{background:#fff6e0;color:#7a5200}.bf .msg.bad{background:#fdecea;color:#8e2b20}
.bf .sum{position:sticky;bottom:0;background:#fff;border-top:2px solid var(--navy);padding:12px 4px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;z-index:5}
.bf .sum b{display:block;font-size:20px;color:var(--navy)}.bf .sum small{display:block;color:#666;font-size:13px}
.bf button.go{font:inherit;font-weight:700;font-size:16px;border:0;border-radius:10px;padding:14px 24px;background:var(--navy);color:#fff;cursor:pointer}.bf button.go[disabled]{opacity:.5;cursor:wait}
.bf .medbox{background:#f7fafb;border-radius:8px;padding:8px 10px;margin:4px 0}.bf .medbox .chips span{font-size:13.5px;padding:6px 11px;border-radius:8px}.chips input[type=checkbox]:checked+span{background:var(--teal-d,#2a8f9a);border-color:var(--teal-d,#2a8f9a);color:#fff}
.bf .hint{font-size:13.5px;color:#666;margin:2px 0 6px}
.bf-done{border:2px solid var(--teal);border-radius:12px;padding:20px;background:#f1fbfc}.bf-done .id{font-size:24px;font-weight:700;color:var(--navy);letter-spacing:.5px}
@media(max-width:560px){.bf .row3{grid-template-columns:1fr 1fr}.bf .row3 .shoe{grid-column:1/-1}.bf .row3 select{padding-left:6px;padding-right:2px}.bf .row2{grid-template-columns:1fr}}
/* 양식을 적는 동안에는 떠 있는 상담 버튼을 숨김. 문의는 아래 '직접 문의하기' 상자 */
.mbar,.fc-launch{display:none!important}
.nx{list-style:none;counter-reset:n;margin:12px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 28px;font-size:16px;color:#333}
.nx li{counter-increment:n;display:flex;align-items:center;gap:8px;margin:0}
.nx li::before{content:counter(n);width:22px;height:22px;border-radius:50%;background:#54C4D0;color:var(--navy);font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;flex:none}
@media(max-width:760px){body{padding-bottom:0}.nx{flex-direction:column}
.bf .sum{flex-wrap:nowrap;padding:10px 4px calc(10px + env(safe-area-inset-bottom))}.bf .sum #bf-brk,.bf .sum #bf-sumt{display:none}.bf .sum>div{flex:1 1 auto}.bf .sum b{font-size:18px}.bf .sum small{font-size:12px}.bf button.go{padding:12px 16px;white-space:nowrap;flex:none}}
</style>'''
bf_body=f'''<div class="pt"><div class="wrap"><h1>예약 양식</h1><ol class="nx"><li>제출하면 예약번호가 바로 나옵니다.</li><li>확인 후 결제 안내를 메일로 보냅니다.</li><li>24시간 안에 결제하면 예약이 확정됩니다.</li></ol></div></div>
<section class="band" style="padding-top:8px"><div class="wrap bf">
<form id="bf" novalidate>
<fieldset><legend>1. 대표자</legend>
  <div class="row2">
    <div><label class="f req" for="bf-name">이름 (한글)</label><input type="text" id="bf-name" autocomplete="name" maxlength="30" required></div>
    <div><label class="f req" for="bf-phone">전화번호</label><input type="tel" id="bf-phone" autocomplete="tel" maxlength="30" placeholder="010-0000-0000" required></div>
  </div>
  <label class="f req" for="bf-email">이메일</label><input type="email" id="bf-email" autocomplete="email" maxlength="80" required>
  <p class="hint">결제 링크와 확정 안내를 이 이메일로 보냅니다. 카드 명의가 영문이어도 예약번호로 확인합니다.</p>
</fieldset>
<fieldset><legend>2. 투어</legend>
  <div class="cards" id="bf-course"></div>
  <div class="row3">
    <div><label class="f req" for="bf-date">시작일</label><input type="date" id="bf-date" required></div>
    <div id="bf-daysw"><label class="f" for="bf-days">일수</label><select id="bf-days">{''.join(f'<option value="{i}">{i}일</option>' for i in range(1,8))}</select></div>
    <div><label class="f" for="bf-n">인원</label><select id="bf-n">{''.join(f'<option value="{i}">{i}명</option>' for i in range(1,9))}</select></div>
  </div>
  <div id="bf-avail"></div>
  <div id="bf-pairw" hidden style="background:#e9f7f9;border-radius:8px;padding:10px 12px;margin:8px 0;font-size:14.5px"><label style="display:flex;gap:8px"><input type="checkbox" id="bf-pair" checked style="flex:none;width:18px;height:18px;margin-top:3px"> <span>같은 날짜에 함께할 1명을 더 모집해도 좋습니다. 짝이 정해지면 싱글차지 ¥10,000을 받지 않습니다. 홈페이지와 인스타그램에는 날짜만 올리며, 이름이나 연락처는 올리지 않습니다.</span></label></div>
  <p class="hint">투어 전날과 당일 예약은 받지 않습니다. 4명 이상 팀 할인은 <a href="{KAKAO}">카카오톡</a>으로 문의해 주십시오.</p>
</fieldset>
<fieldset><legend>3. 참가자</legend><p class="hint">참가자마다 건강 사전확인, 자격, 장비를 골라 주십시오. * 표시는 모두 필수입니다.</p><div id="bf-people"></div></fieldset>
<fieldset><legend class="req">4. 숙소</legend>
  <select id="bf-hotel" aria-label="숙소"><option value="">숙소를 골라 주십시오</option>{''.join(f'<option>{h}</option>' for h in BF_HOTELS)}<option value="other">그 밖의 국제거리 주변 숙소 / 다른 지역 숙소</option><option value="later">아직 미정 (나중에 입력)</option></select>
  <div id="bf-hotelo" hidden><label class="f" for="bf-hotelt">숙소 이름</label><input type="text" id="bf-hotelt" maxlength="80">
    <label style="display:flex;gap:8px;margin:8px 0;font-size:14.5px"><input type="checkbox" id="bf-self"> 국제거리 주변이 아니면 픽업 없이 집합 장소로 직접 가겠습니다 (케라마: 나하 미에구스쿠 항구)</label></div>
  <p class="hint">픽업은 나하 국제거리 주변 숙소만 가능합니다. 미정이면 접수 다음 날부터 매일 입력을 요청하는 메일을 보내 드립니다.</p>
</fieldset>
<fieldset><legend>5. 문의·요청 사항</legend>
  <label class="f" for="bf-note">문의 및 요청 사항 (선택)</label><textarea id="bf-note" rows="3" maxlength="500" placeholder="예: 사진 촬영 희망, 귀가 잘 안 뚫림, 일정 문의"></textarea>
  <label class="f" for="bf-ref">플레어다이브를 알게 된 경로 (선택)</label><select id="bf-ref"><option value="">선택 안 함</option><option>구글 검색</option><option>네이버 검색</option><option>블로그</option><option>인스타그램</option><option>지인 추천</option><option>AI 검색·챗봇</option><option>재방문</option></select>
  <p class="note" style="margin:12px 0 0">투어 진행 여부는 손님의 안전을 최우선으로 판단합니다. 당일 일기 예보와 현장의 실제 바다 상황을 함께 확인하고, 안전하게 진행하기 어렵다고 판단되면 저희가 먼저 투어를 취소하고 예약금을 전액 환불해 드립니다. 투어를 진행하기로 한 날에는 보트와 강사가 이미 준비되어 있습니다. 이때 개인 판단으로 당일 취소하시면 투어 요금 100%가 청구되니 양해 부탁드립니다.</p>
  <label style="display:flex;gap:8px;font-size:14.5px;margin:12px 0 6px"><input type="checkbox" id="bf-agree"> <span><a href="refund.html" target="_blank">환불 정책</a>과 <a href="legal.html" target="_blank">개인정보 처리방침</a>에 동의합니다 *</span></label>
  <div id="bf-padiw" hidden style="background:#fff6e0;border-radius:8px;padding:10px 12px;margin:8px 0 6px;font-size:14.5px"><p style="margin:0 0 6px">PADI 강습은 예약금 대신 1인 ¥20,000의 <b>교재 대금</b>(PADI eLearning)을 받습니다. 결제가 확인되면 교재를 등록해 드리며, 교재 특성상 <b>등록한 뒤에는 환불되지 않습니다.</b> 등록한 교재는 다른 PADI 샵이나 강사와 강습할 때도 그대로 사용할 수 있습니다.</p><label style="display:flex;gap:8px"><input type="checkbox" id="bf-padi"> <span>교재 대금은 교재 등록 후 환불되지 않는다는 것을 확인했습니다 *</span></label></div>
</fieldset>
<p class="hint" id="bf-brkn" style="margin:10px 0 0"></p>
<div class="sum"><div style="display:block;flex:1 1 200px;min-width:0"><small id="bf-sumt">예상 요금</small><b id="bf-total">–</b><small id="bf-brk"></small><small id="bf-dep"></small></div><button class="go" type="submit" id="bf-go">예약 접수하기</button></div>
<div class="vh" aria-hidden="true"><label>비워 두십시오<input type="text" id="bf-hp" tabindex="-1" autocomplete="off"></label></div>
<div id="bf-err" class="msg bad" hidden role="alert"></div>
</form>
<div id="bf-done" class="bf-done" hidden aria-live="polite"></div>
<h2 style="margin-top:40px;font-size:20px" id="lookup">예약 확인</h2>
<p class="hint">예약번호와 예약할 때 쓴 이메일이 둘 다 맞아야 볼 수 있습니다.</p>
<form id="lk" class="row3" style="align-items:end"><div><label class="f" for="lk-id">예약번호</label><input type="text" id="lk-id" placeholder="FD-000000-XXXX" maxlength="20"></div><div><label class="f" for="lk-em">이메일</label><input type="email" id="lk-em" maxlength="80"></div><div><button class="go" type="submit" style="width:100%;padding:11px">확인</button></div></form>
<div id="lk-out"></div>
</div></section>'''
BF_COURSES=[('kerama','케라마 펀다이빙','보트 3회 · ¥25,000/일 · 오픈워터 이상',25000,0,1,5000),
 ('ow','PADI 오픈워터','2일 · ¥65,000 · 처음 배우는 분',65000,2,1,10000),
 ('aow','PADI 어드밴스드','2일 · ¥78,000 · 오픈워터 보유자',78000,2,1,0),
 ('free','프리다이빙 보트 종일','¥23,000/일 · 라이센스 보유자 · 4명부터',23000,0,4,0),
 ('special','본섬 특별 투어','만자·나키진·에몬즈·헤도 · 2일 이상·재방문 · 상담 후 요금 안내',0,0,2,0)]
bf_js='''<script>
{
const C='''+json.dumps([dict(id=a,n=b,d=c,p=p,fix=f,min=m,single=s) for a,b,c,p,f,m,s in BF_COURSES],ensure_ascii=False)+''';
const $=s=>document.getElementById(s),q=new URLSearchParams(location.search);
const SEL='선택',OTH='목록에 없음 (직접 입력)',UNDER='미만 (직접 입력)',OVER='초과 (직접 입력)';
const yen=v=>'¥'+v.toLocaleString('ko-KR');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LV={kerama:[['ow','오픈워터'],['aow','어드밴스드 이상'],['none','자격 없음']],ow:[['none','자격 없음'],['ow','이미 오픈워터 있음']],aow:[['ow','오픈워터'],['aow','어드밴스드 이상'],['none','자격 없음']],free:[['free','프리다이빙 라이센스 있음'],['none','없음']],special:[['aow','어드밴스드 이상'],['ow','오픈워터'],['none','자격 없음']]};
$('bf-course').innerHTML=C.map(c=>`<label><input type="radio" name="course" value="${c.id}"><span><b>${c.n}</b>${c.d}</span></label>`).join('');
const minD=new Date(Date.now()+9*36e5);minD.setUTCDate(minD.getUTCDate()+2);$('bf-date').min=minD.toISOString().slice(0,10);
// Height/weight/shoe pickers. Lists cover common sizes only; the "lo"/"hi" ends open a number box so nobody is locked out.
// The empty option sits next to common values so the list opens there.
const HR=[145,190],WR=[40,100],HB=[100,220],WB=[20,200];
const pickOpt=([a,b],mid,val,u,txt)=>{const op=(v,t)=>`<option value="${v}"${String(val||'')===String(v)?' selected':''}>${t}</option>`;let o=op('lo',`${a}${u} ${UNDER}`);for(let x=a;b>=x;x++){if(x===mid)o+=op('',SEL);o+=op(x,txt(x));}return o+op('hi',`${b}${u} ${OVER}`);};
const hOpt=v=>pickOpt(HR,166,v,'cm',x=>{const t=Math.round(x/2.54);return `${x}cm · ${Math.floor(t/12)}′${t%12}″`;});
const wOpt=v=>pickOpt(WR,62,v,'kg',x=>`${x}kg · ${Math.round(x*2.20462)}lb`);
const far=v=>v==='lo'||v==='hi';
// value of a list, or of its number box when "lo"/"hi" is picked ('' if not a possible size)
const sizeOf=(sel,box,[a,b])=>{const v=sel?sel.value:'';if(!far(v))return v;const x=Math.round(+box.value);return x>=a&&b>=x?String(x):'';};
// Shop boot chart: keep in sync with BOOT_US in booking-apps-script/Code.gs
// The shop also stocks 22cm and US 13 (30cm). They are rare, so guests type them under "other" and Code.gs matches them.
const BOOT=[[6,24.5],[7,25],[8,26],[9,27],[10,27.5],[11,28.5],[12,29.5]];
// Small boots the shop stocks by cm only; US/EU/UK from the Scubapro boot chart (24cm shows EU only: US 6 is the 24.5cm boot)
const SMALL=[['23cm','US 5 · EU 36 · UK 4'],['24cm','EU 37~38']];
const sOpt=v=>`<option value="">${SEL}</option>`+SMALL.map(([s,t])=>`<option value="${s}"${v===s?' selected':''}>${s} · ${t}</option>`).join('')+BOOT.map(([u,c])=>{const s=`US ${u} · EU ${u+33}`;return `<option value="${s}"${v===s?' selected':''}>${c}cm · ${s} · UK ${u-1}</option>`;}).join('')+`<option value="other"${v==='other'?' selected':''}>${OTH}</option>`;
const pick=(n,v)=>{const el=document.querySelector(`input[name="${n}"][value="${v}"]`);if(el)el.checked=true;};
pick('course',q.get('course')||'kerama');
if(/^\\d{4}-\\d{2}-\\d{2}$/.test(q.get('date')||''))$('bf-date').value=q.get('date');
if(q.get('days'))$('bf-days').value=Math.min(7,Math.max(1,+q.get('days')||1));
if(q.get('n'))$('bf-n').value=Math.min(8,Math.max(1,+q.get('n')||1));
const SRC=({ai:'AI 상담',cal:'공석 달력',calc:'요금 계산기'})[q.get('src')]||'직접';
const course=()=>C.find(c=>c.id===(document.querySelector('input[name=course]:checked')||{}).value)||C[0];
const keep={};
const SK='fd-bf',FK=['bf-date','bf-days','bf-n','bf-name','bf-phone','bf-email','bf-hotel','bf-hotelt','bf-note','bf-ref'];
try{const sv=JSON.parse(sessionStorage.getItem(SK)||'null');if(sv&&!q.get('course')&&!q.get('date')){pick('course',sv.course);FK.forEach(k=>{if($(k)&&sv.f&&sv.f[k]!=null)$(k).value=sv.f[k];});if($('bf-self'))$('bf-self').checked=!!sv.self;Object.assign(keep,sv.keep||{});}}catch(x){}
const persist=()=>{try{save();const f={};FK.forEach(k=>{if($(k))f[k]=$(k).value;});sessionStorage.setItem(SK,JSON.stringify({course:course().id,f,self:!!($('bf-self')&&$('bf-self').checked),keep}));}catch(x){}};
const MED=[['heart','심장·폐·호흡 질환, 천식, 흉통'],['diabetes','당뇨 (약·식이 조절)'],['surgery','최근 12개월 수술, 눈·귀·부비동 질환이나 수술'],['neuro','의식 상실·실신·간질·발작·머리 부상·편두통'],['mental','정신 건강·중독 치료, 공황, 학습·발달 장애'],['back','허리·척추 질환, 탈장, 궤양, 위장 질환(역류·장염·탈수 등)'],['meds','처방약 복용 (피임약 제외)'],['fitness','200m 수영·1.6km 걷기가 어렵거나, 최근 12개월 건강 문제로 운동을 못 함'],['pregnant','임신 중']];
const MED45=[['smoke','흡연'],['chol','고콜레스테롤'],['bp','고혈압'],['family','50세 이전 심장 질환 가족력']];
const GEAR=[['mask','마스크'],['snorkel','스노클'],['fins','오리발'],['boots','부츠'],['suit','웻슈트'],['bcd','BCD'],['reg','호흡기'],['comp','다이브 컴퓨터'],['light','수중 라이트']];
const person=i=>{const k=keep[i]||{},c=course(),lv=LV[c.id],scuba=c.id!=='ow'&&c.id!=='free',n=+$('bf-n').value;
 const ch=(name,opts,val,req)=>`<div class="chips">${opts.map(([v,t])=>`<label><input type="radio" name="${name}${i}" value="${v}"${val===v?' checked':''}><span>${t}</span></label>`).join('')}</div>`;
 const cb=(name,opts,vals)=>`<div class="chips">${opts.map(([v,t])=>`<label><input type="checkbox" name="${name}${i}" value="${v}"${(vals||[]).includes(v)?' checked':''}><span>${t}</span></label>`).join('')}</div>`;
 const age=k.age||'',med=k.med||[],mode=k.mode||'rent',gear=k.gear||GEAR.map(g=>g[0]);
 return `<div class="pp-card" data-i="${i}"><h4>${i+1}번째 참가자</h4>
 <div class="row2"><div><label class="f req" for="p-name${i}">이름</label><input type="text" id="p-name${i}" maxlength="30" value="${esc(k.name||'')}"></div>
 <div><label class="f req">성별</label>${ch('sex',[['m','남'],['f','여']],k.sex)}</div></div>
 ${isPadi(c)?`<div class="row2"><div><label class="f req" for="p-b${i}">생년월일 (숫자 8자리)</label><input type="text" id="p-b${i}" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="19900521" value="${esc(k.birthRaw||'')}"></div>
 <div><label class="f req" for="p-e${i}">이메일</label><input type="email" id="p-e${i}" autocomplete="off" maxlength="80" value="${esc(k.email||'')}"${i===0&&(k.email||'')===$('bf-email').value.trim()?' data-auto="1"':''}></div></div>
 <p class="hint">PADI 교재(eLearning)를 참가자마다 따로 등록하므로, 전원의 생년월일과 각자 쓰는 이메일이 필요합니다.</p>`
 :`<label class="f req">나이</label>${ch('age',[['u45','만 45세 미만'],['45','만 45~59세'],['60','만 60세 이상']],age)}`}
 <label class="f req">건강 사전확인</label><p class="hint" style="margin:0 0 4px"><b>안전을 위해 반드시 확인해 주십시오.</b> 해당하는 항목을 모두 고르십시오. 없으면 "해당 없음". (<a href="health.html" target="_blank">자세한 항목</a>)</p>
 <div class="medbox">${cb('med',MED,med)}<div class="m45" ${age==='45'||age==='60'?'':'hidden'}><p class="hint" style="margin:6px 0 2px">만 45세 이상만 해당</p>${cb('med',MED45,med)}</div>${cb('med',[['none','해당 없음']],med)}</div>
 <label class="f req">자격</label>${ch('level',lv,k.level||lv[0][0])}
 ${scuba?`<label class="f">자격 단체</label>${ch('org',[['padi','PADI'],['ssi','SSI'],['naui','NAUI'],['cmas','CMAS'],['etc','기타']],k.org)}
 <div class="row2"><div><label class="f req">다이빙 횟수</label>${ch('logs',[['0','0~9회'],['10','10~29회'],['30','30~49회'],['50','50회 이상']],k.logs)}</div>
 <div><label class="f req">마지막 다이빙</label>${ch('last',[['1y','1년 이내'],['2','1~2년 전'],['2y','2년 이상 전']],k.last)}</div></div>
 <label class="f" for="p-lp${i}">마지막 다이빙 장소 (선택)</label><input type="text" id="p-lp${i}" maxlength="40" placeholder="예: 세부, 제주" value="${esc(k.lastPlace||'')}">`:''}
 ${c.id==='free'?'':`<label class="f req">장비 렌탈</label>${(c.id==='ow'||c.id==='aow')?'<p class="hint" style="margin:0 0 4px">강습 요금에 장비 렌탈이 포함되어 있습니다. 사이즈만 알려 주십시오.</p>':''}
 ${ch('mode',[['rent','렌탈 필요'],['no','렌탈 필요 없음 (전부 가져옴)']].concat(n>1?[['later','장비·사이즈는 나중에 입력']]:[]),mode)}
 <div class="gearw" ${mode==='rent'?'':'hidden'}><p class="hint" style="margin:4px 0 2px">필요한 장비가 모두 체크되어 있습니다. 가져오시는 장비만 체크를 풀어 주십시오.</p>${cb('gear',GEAR,gear)}
 <div class="row3 sz"><div><label class="f req" for="p-h${i}">키 (cm)</label><select id="p-h${i}">${hOpt(k.hp)}</select></div><div><label class="f req" for="p-w${i}">몸무게 (kg)</label><select id="p-w${i}">${wOpt(k.wp)}</select></div><div class="shoe"><label class="f req" for="p-sz${i}">신발 사이즈</label><select id="p-sz${i}">${sOpt(k.sz)}</select></div></div>
 <div class="hx" ${far(k.hp)?'':'hidden'}><label class="f req" for="p-hx${i}">키를 cm로 적어 주십시오</label><input type="number" id="p-hx${i}" inputmode="numeric" min="${HB[0]}" max="${HB[1]}" placeholder="예: 142" value="${esc(k.hx||'')}"></div><div class="wx" ${far(k.wp)?'':'hidden'}><label class="f req" for="p-wx${i}">몸무게를 kg으로 적어 주십시오</label><input type="number" id="p-wx${i}" inputmode="numeric" min="${WB[0]}" max="${WB[1]}" placeholder="예: 105" value="${esc(k.wx||'')}"></div>
 <p class="hint" style="margin:6px 0 0">신발 목록의 US는 남성 기준입니다. 여성 US 사이즈는 숫자가 1~2 크므로 cm나 EU로 골라 주십시오. 반 사이즈나 목록에 없는 사이즈는 맨 아래 [목록에 없음]을 골라 적어 주십시오.</p>
 <div class="so" ${k.sz==='other'?'':'hidden'}><label class="f req" for="p-s${i}">평소 신는 신발 사이즈</label><input type="text" id="p-s${i}" autocomplete="off" maxlength="30" placeholder="예: US 9.5" value="${esc(k.sz==='other'?k.s||'':'')}">
 <p class="hint" style="margin:6px 0 0">신발은 평소 신는 사이즈를 환산하지 말고 단위와 함께 그대로 적어 주십시오. (예: 235mm, US 9.5, EU 38)</p></div></div>
 <p class="hint lt" ${mode==='later'?'':'hidden'}>접수 다음 날부터 매일 입력 요청 메일을 보내 드립니다. 투어 7일 전까지 알려 주십시오.</p>`}
 <div class="pw"></div></div>`;};
const val=(n,i)=>(document.querySelector(`input[name="${n}${i}"]:checked`)||{}).value||'';
const vals=(n,i)=>[...document.querySelectorAll(`input[name="${n}${i}"]:checked`)].map(x=>x.value);
const read=i=>{const mode=val('mode',i),k0=keep[i]||{},bel=$('p-b'+i),birthRaw=bel?bel.value.trim():k0.birthRaw||'',birth=bIso(birthRaw),email=$('p-e'+i)?$('p-e'+i).value.trim():k0.email||'';
 const y=bel&&birth?ageAt(birth,onDay()):null,age=bel?(y===null?'':y>=60?'60':y>=45?'45':'u45'):val('age',i);let med=vals('med',i);if(age!=='45'&&age!=='60')med=med.filter(m=>!MED45.some(x=>x[0]===m));
 return {name:(($('p-name'+i)||{}).value||'').trim(),sex:val('sex',i),birth,birthRaw,email,years:y,age,age60:age==='60',med,org:val('org',i),lastPlace:($('p-lp'+i)||{}).value||'',level:val('level',i),logs:val('logs',i),last:val('last',i),
 mode,rent:course().id==='free'?'no':mode==='rent'?'gear':mode,gear:document.querySelector(`input[name="gear${i}"]`)?vals('gear',i):undefined,h:sizeOf($('p-h'+i),$('p-hx'+i),HB),w:sizeOf($('p-w'+i),$('p-wx'+i),WB),hp:($('p-h'+i)||{}).value||'',wp:($('p-w'+i)||{}).value||'',hx:($('p-hx'+i)||{}).value||'',wx:($('p-wx'+i)||{}).value||'',sz:($('p-sz'+i)||{}).value||'',s:($('p-sz'+i)||{}).value==='other'?$('p-s'+i).value:($('p-sz'+i)||{}).value||''};};
const save=()=>document.querySelectorAll('.pp-card').forEach(el=>{keep[+el.dataset.i]=read(+el.dataset.i);});
const people=()=>{save();const n=+$('bf-n').value;if(!keep[0]||!keep[0].name)keep[0]={...(keep[0]||{}),name:$('bf-name').value};if(isPadi(course())&&!keep[0].email)keep[0]={...keep[0],email:$('bf-email').value.trim()};$('bf-people').innerHTML=Array.from({length:n},(_,i)=>person(i)).join('');check();};
// PADI: eLearning registration needs birth and email; age band comes from birth
const isPadi=c=>c.id==='ow'||c.id==='aow';
const bIso=t=>{const d=String(t||'').replace(/[^0-9]/g,'');if(d.length!==8)return '';const s=d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6),x=new Date(s+'T00:00:00Z');return !isNaN(x)&&x.toISOString().slice(0,10)===s&&d>='19000101'&&new Date(Date.now()+9*36e5).toISOString().slice(0,10)>s?s:'';};
const ageAt=(b,on)=>+on.slice(0,4)-+b.slice(0,4)-(b.slice(5)>on.slice(5)?1:0);
const onDay=()=>$('bf-date').value||new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const EMRE=/^[^\\s@]+@[^\\s@]+\\.[A-Za-z]{2,}$/;
// 입력 즉시 점검: 막는 것(bad)과 강사 확인으로 넘어가는 것(warn)
const pwarn=i=>{const p=read(i),c=course(),w=[];
 if(c.id==='kerama'&&p.level==='none')w.push(['bad','케라마 펀다이빙은 오픈워터 이상 자격이 필요합니다. 처음이시면 PADI 오픈워터를 골라 주십시오.']);
 if(c.id==='aow'&&p.level==='none')w.push(['bad','어드밴스드 과정은 오픈워터 자격이 필요합니다.']);
 if(c.id==='free'&&p.level==='none')w.push(['bad','프리다이빙 투어는 프리다이빙 라이센스가 있는 분만 참가할 수 있습니다.']);
 if(p.med.includes('pregnant'))w.push(['bad','임신 중에는 다이빙할 수 없습니다.']);
 if(p.years!==null&&p.years>65)w.push(['bad','PADI 강습은 만 65세까지 참가할 수 있습니다.']);
 if(p.years!==null&&(c.id==='aow'?12:10)>p.years)w.push(['bad',c.id==='aow'?'PADI 어드밴스드는 만 12세부터 참가할 수 있습니다.':'PADI 오픈워터는 만 10세부터 참가할 수 있습니다.']);
 if(isPadi(c)&&p.email&&[...document.querySelectorAll('.pp-card')].some(el=>i>+el.dataset.i&&read(+el.dataset.i).email.toLowerCase()===p.email.toLowerCase()))w.push(['warn','다른 참가자와 이메일이 같습니다. PADI 교재는 참가자마다 따로 등록하므로 각자 쓰는 이메일을 적어 주십시오.']);
 if(c.id==='special'&&p.level!=='aow')w.push(['warn','본섬 특별 투어는 지역에 따라 어드밴스드 이상이 필요합니다. 강사가 확인합니다.']);
 if(c.id==='ow'&&p.level==='ow')w.push(['warn','이미 오픈워터가 있으시면 어드밴스드나 펀다이빙이 맞을 수 있습니다. 강사가 확인합니다.']);
 if(p.last==='2y')w.push(['warn','2년 이상 쉬셨다면 리프레시(+¥5,000)를 함께 상담합니다.']);
 const doc=p.med.some(m=>m!=='none'&&m!=='pregnant'),doc60=(c.id==='ow'||c.id==='aow')&&p.age==='60';
 if(doc60)w.push(['warn','PADI 강습은 만 60세 이상이면 건강 항목에 해당이 없어도 의사 소견서가 반드시 필요하며, 만 65세까지 참가할 수 있습니다. 소견서가 없으면 당일 진행할 수 없습니다.']);
 if(doc||doc60)w.push(['warn','의사 소견서가 필요합니다. 건강 질문서를 병원에 가져가 다이빙 가능 소견을 받아 당일 지참해 주십시오. 소견서는 한국어·일본어·영어로 받으시고, 그 밖의 언어는 PADI 메디컬 양식에 받아 주십시오. 강사가 확인한 뒤 결제 링크를 보냅니다.']);
 if(p.mode==='rent'&&p.h&&p.w&&p.s&&(+p.w>110||+p.h<140||+p.h>195||(+p.s>=150&&220>+p.s)||+p.s>301))w.push(['warn','준비된 렌탈 사이즈 밖일 수 있습니다(웻슈트는 110kg까지). 강사가 확인합니다.']);
 return w;};
// 필수 항목 (접수 프로그램도 같은 항목을 다시 검사합니다)
// bare number whose unit (mm/cm/EU) cannot be told, e.g. 9
const noUnit=s=>{const t=s.normalize('NFKC').trim().replace(',','.');if(!/^[0-9]+([.][0-9]+)?$/.test(t))return false;const x=+t;return !((x>=150&&350>=x)||(x>=20&&32>=x)||(x>=34&&50>=x));};
const need=(i,c,n)=>{const p=read(i),e=[],pre=`${i+1}번째 참가자 `;
 if(!p.name)e.push(pre+'이름');if(!p.sex)e.push(pre+'성별');
 if(isPadi(c)){if(!p.birth)e.push(pre+'생년월일 (숫자 8자리, 예: 19900521)');if(!EMRE.test(p.email))e.push(pre+'이메일');}else if(!p.age)e.push(pre+'나이');
 if(!p.med.length)e.push(pre+'건강 사전확인');else if(p.med.includes('none')&&p.med.length>1)e.push(pre+'건강 사전확인 ("해당 없음"과 다른 항목을 함께 고름)');
 if(!p.level)e.push(pre+'자격');
 if(c.id!=='ow'&&c.id!=='free'){if(!p.logs)e.push(pre+'다이빙 횟수');if(!p.last)e.push(pre+'마지막 다이빙');}
 if(c.id!=='free'){if(!p.mode)e.push(pre+'장비 렌탈');if(p.mode==='rent'){if(!(p.gear||[]).length)e.push(pre+'필요한 장비 (없으면 "렌탈 필요 없음")');if(!(p.h&&p.w&&p.s.trim()))e.push(pre+'키·몸무게·신발');else if(noUnit(p.s))e.push(pre+'신발 사이즈 단위 (예: US 9, EU 42, 270mm)');}}
 return e;};
let av={},pairs=[];
fetch('/api/pairs').then(r=>r.ok?r.json():null).then(d=>{pairs=(d&&d.pairs||[]).filter(x=>x.lang===document.documentElement.lang).map(x=>x.date);check();}).catch(()=>{});
fetch('/api/avail').then(r=>r.ok?r.json():null).then(d=>{(d&&d.days||[]).forEach(x=>av[x.date]=x);check();}).catch(()=>{});
const add=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const check=()=>{const c=course(),n=+$('bf-n').value,days=c.fix||+$('bf-days').value;
 $('bf-daysw').style.visibility=c.fix?'hidden':'';
 let blocks=[],warns=[];
 document.querySelectorAll('.pp-card').forEach(el=>{const i=+el.dataset.i,w=pwarn(i);el.querySelector('.pw').innerHTML=w.map(([k,t])=>`<p class="msg ${k=='bad'?'bad':'warn'}">${t}</p>`).join('');w.forEach(([k,t])=>(k==='bad'?blocks:warns).push(t));
  const md=val('mode',i),gw=el.querySelector('.gearw'),lt=el.querySelector('.lt'),ag=read(i).age,m45=el.querySelector('.m45');if(gw){gw.hidden=md!=='rent';gw.querySelector('.so').hidden=($('p-sz'+i)||{}).value!=='other';gw.querySelector('.hx').hidden=!far(($('p-h'+i)||{}).value);gw.querySelector('.wx').hidden=!far(($('p-w'+i)||{}).value);}if(lt)lt.hidden=md!=='later';if(m45)m45.hidden=!(ag==='45'||ag==='60');});
 if(n<c.min)blocks.push(c.id==='free'?'프리다이빙은 4명이 모인 일행만 접수합니다. 인원이 모자랄 때 다른 손님과 맞춰 드리는 상담은 받지 않습니다.':`${c.n}은 ${c.min}명부터 진행합니다.`);
 const date=$('bf-date').value;let am='';
 if(date){if(date<$('bf-date').min)blocks.push('투어 전날과 당일 예약은 받지 않습니다.');
  else if(Object.keys(av).length){const st=[];for(let k=0;k<days;k++){const x=av[add(date,k)],key=c.id==='free'?'free':c.fix?(k?'course':'courseStart'):'fun';st.push(x?x[key]:'ask');}
   if(st.includes('closed')){blocks.push('고른 날짜에 마감인 날이 있습니다. 다른 날짜를 골라 주십시오.');am='<p class="msg bad">마감인 날이 있습니다.</p>';}
   else if(st.some(s=>s==='ask'||!s))am='<p class="msg warn">공석 확인이 필요한 날이 있습니다. 접수하시면 강사가 확인한 뒤 결제 링크를 보냅니다.</p>';
   else am='<p class="msg ok">고른 날짜에 공석이 있습니다.</p>';}}
 $('bf-avail').innerHTML=am;
 const h=$('bf-hotel').value;$('bf-hotelo').hidden=h!=='other';
 if(c.id==='special'){$('bf-total').textContent='상담 후 안내';$('bf-brk').textContent='';$('bf-brkn').textContent='';}
 else{const base=c.p*n*(c.fix?1:days),mate=c.id==='ow'&&n===1&&pairs.includes($('bf-date').value),sc=n===1&&c.single&&!mate?c.single*(c.fix?1:days):0,duo=c.id==='ow'&&n>1?5000*n:0;let rent=0,rn=0;
  if(!c.fix&&c.id!=='free')for(let i=0;i<n;i++){const md=val('mode',i);if(md==='rent'||md==='later'){rn++;rent+=5000+3500*(days-1);}}
  $('bf-total').textContent=yen(base-duo+sc+rent);
  $('bf-brk').textContent=[`투어 ${yen(base)}`,sc?`싱글차지 ${yen(sc)}`:'',rent?`렌탈 ${yen(rent)}`:'',c.fix?'렌탈 포함':''].filter(Boolean).join(' + ')+(duo?` − 동반 할인 ${yen(duo)}`:'');
  $('bf-brkn').textContent=[mate?'이 날짜는 1명을 더 모집하고 있어 싱글차지가 없습니다. 먼저 예약한 분이 취소하면 싱글차지가 붙을 수 있으며, 그때는 미리 알려 드립니다.':'',sc?(c.fix?'1명이 수강하면 싱글차지(코스당 ¥10,000)가 붙습니다.':'1명이 참가하면 싱글차지(하루 ¥5,000)가 붙습니다. 같은 날 다른 손님이 합류하면 받지 않습니다.'):'',rent?`렌탈은 ${rn}명 풀렌탈 기준입니다. 가져오시는 장비가 있으면 줄어듭니다.`:''].filter(Boolean).join(' ');}
 $('bf-pairw').hidden=!(c.id==='ow'&&n===1&&!pairs.includes(date));
 $('bf-sumt').textContent=c.id==='special'?'요금':'예상 총액';
 const P=c.id==='ow'||c.id==='aow';$('bf-padiw').hidden=!P;
 $('bf-dep').textContent=`${P?'교재 대금 (등록 후 환불 불가)':'예약금'} ${yen(20000*n)} (${n}명 × ¥20,000)`;
 return {blocks,warns};};
document.querySelectorAll('input[name=course]').forEach(r=>r.addEventListener('change',()=>{save();people();}));
$('bf-n').addEventListener('change',people);
$('bf').addEventListener('input',e=>{if(e.target.id==='bf-name'&&$('p-name0')&&(!$('p-name0').value||$('p-name0').dataset.auto)){$('p-name0').value=e.target.value;$('p-name0').dataset.auto=1;}
 if(e.target.id==='bf-email'&&$('p-e0')&&(!$('p-e0').value||$('p-e0').dataset.auto)){$('p-e0').value=e.target.value;$('p-e0').dataset.auto=1;}
 if(e.target.id==='p-e0')delete e.target.dataset.auto;
 if(/^p-b\\d/.test(e.target.id)&&!/^delete/.test(e.inputType||'')){const d=e.target.value.replace(/[^0-9]/g,'').slice(0,8);if(d.length===8)e.target.value=d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6);}check();persist();});
$('bf').addEventListener('change',e=>{const t=e.target;if(t.name&&t.name.startsWith('med')&&t.checked){const i=t.name.slice(3);document.querySelectorAll(`input[name="med${i}"]`).forEach(x=>{if(t.value==='none'?x.value!=='none':x.value==='none')x.checked=false;});}
 if(t.name&&t.name.startsWith('age'))save();check();persist();});
people();
$('bf').addEventListener('submit',async e=>{e.preventDefault();save();const c=course(),n=+$('bf-n').value,{blocks}=check(),err=[];
 if(!$('bf-date').value)err.push('시작일');if(!$('bf-name').value.trim())err.push('대표자 이름');const ph=$('bf-phone').value.replace(/[^0-9]/g,'');if(ph.length<9||ph.length>15||/^(\\d)\\1+$/.test(ph.slice(-8)))err.push('전화번호 (숫자 9자리 이상, 실제 연락 가능한 번호)');
 const em=$('bf-email').value.trim();if(!em)err.push('이메일');else if(!/^[^\\s@]+@[^\\s@]+\\.[A-Za-z]{2,}$/.test(em))err.push('이메일 주소 형식 (예: name@example.com)');
 if($('bf-hp')&&$('bf-hp').value)return;
 [['bf-date',!$('bf-date').value],['bf-name',!$('bf-name').value.trim()],['bf-phone',err.some(x=>x.startsWith('전화번호'))],['bf-email',err.some(x=>x.startsWith('이메일'))],['bf-hotel',!$('bf-hotel').value]].forEach(([k,b])=>{if($(k))$(k).classList.toggle('bad',b);});
 for(let i=0;i<n;i++)err.push(...need(i,c,n));
 if($('bf-hotel').value==='other'&&!$('bf-hotelt').value.trim())err.push('숙소 이름');
 if(!$('bf-hotel').value)err.push('숙소');if(!$('bf-agree').checked)err.push('환불 정책 동의');const P=c.id==='ow'||c.id==='aow';if(P&&!$('bf-padi').checked)err.push('교재 대금 환불 불가 확인');
 const box=$('bf-err');
 if(blocks.length||err.length){box.innerHTML=(err.length?`다음 항목을 확인해 주십시오: ${err.join(', ')}<br>`:'')+blocks.join('<br>');box.hidden=false;const fb=document.querySelector('.bf .bad');(fb||box).scrollIntoView({block:'center',behavior:'smooth'});return;}
 box.hidden=true;$('bf-go').disabled=true;$('bf-go').textContent='접수 중…';
 const h=$('bf-hotel').value;
 const booking={course:c.id,date:$('bf-date').value,days:c.fix||+$('bf-days').value,n,name:$('bf-name').value.trim(),phone:$('bf-phone').value.trim(),email:$('bf-email').value.trim(),
  people:Array.from({length:n},(_,i)=>{const {birth,birthRaw,email,years,sz,hp,wp,hx,wx,...p}=read(i);return P?{...p,birth,email}:p;}),hotel:h==='other'||h==='later'?h:h,hotelOther:$('bf-hotelt').value.trim(),selfMeet:$('bf-self').checked,
  note:$('bf-note').value.trim(),ref:$('bf-ref').value,agree:true,padiAgree:P&&$('bf-padi').checked,pair:c.id==='ow'&&n===1&&$('bf-pair').checked,src:SRC,lang:document.documentElement.lang};
 let r;try{r=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'submit',booking})}).then(x=>x.json());}catch(x){r={ok:false,error:'network'};}
 $('bf-go').disabled=false;$('bf-go').textContent='예약 접수하기';
 if(!r.ok){box.innerHTML=r.error==='not_ready'?'온라인 예약 접수를 준비하고 있습니다. 지금은 <a href="'''+KAKAO+'''">카카오톡</a>으로 날짜·인원·코스를 알려 주십시오.':r.error==='busy'?'잠시 후 다시 시도해 주십시오.':(r.error&&r.error.length>12?esc(r.error):'접수하지 못했습니다. 잠시 후 다시 시도하시거나 카카오톡으로 문의해 주십시오.');box.hidden=false;return;}
 window.fdTrack&&fdTrack('booking_submit',{course:c.id,status:r.status,src:SRC});
 $('bf').hidden=true;const d=$('bf-done');d.hidden=false;
try{sessionStorage.removeItem(SK);}catch(x){}
 const NEXT=`<div style="margin-top:16px;text-align:left;font-size:14.5px;line-height:1.7"><b>다음 단계</b><ol style="padding-left:20px;margin:6px 0 0"><li>${r.team?'예약금 입금':P?'교재 대금 결제':'예약금 결제'}는 안내 메일을 받은 때부터 24시간 안에 해 주십시오. 지나면 가예약이 자동으로 취소됩니다.</li><li>${r.team?'입금':'결제'}이 확인되면 확정 메일과 준비 안내를 보내 드립니다.</li><li>픽업: 나하 국제거리 주변 숙소는 오전 7시 무렵 숙소 앞에서 만납니다. 그 밖의 숙소는 집합 항구로 직접 오십니다. 정확한 시간과 장소는 확정 메일에서 안내합니다.</li><li>투어 전에 <a href="health.html">건강 체크리스트</a>와 <a href="waiver-form">면책서류 작성</a>을 확인해 주십시오.</li></ol></div>`;
 d.innerHTML=`<p>예약을 접수했습니다. 예약번호를 메모해 두십시오.</p><p class="id">${esc(r.id)}</p>`+(r.team?`<p style="margin-top:12px">4인 이상 팀은 예약금(1인 50,000원)을 한국 계좌로 받습니다. ${r.status==='입금 대기'?'입금 안내를 메일로 보냈습니다. 24시간 안에 입금해 주시면 확인 후 예약이 확정됩니다.':'강사가 내용을 확인한 뒤 입금 안내를 메일로 보내 드립니다.'} 투어 요금은 다이빙 후 엔화로 결제하시고, 예약금은 투어가 끝나면 돌려 드립니다.</p>`:r.payUrl?`<p style="margin-top:12px">점검을 통과해 ${P?'교재 대금':'예약금'} 결제 링크를 메일로도 보냈습니다. 결제하시면 예약이 확정됩니다.</p><p style="margin-top:12px"><a class="btn" style="background:var(--navy);color:#fff" href="${esc(r.payUrl)}" rel="noopener">${P?'교재 대금':'예약금'} 결제하기</a></p>`:`<p style="margin-top:12px">강사가 내용을 확인한 뒤 ${P?'교재 대금':'예약금'} 결제 링크를 메일로 보내 드립니다. 투어 중에는 답변이 오후 늦게 갈 수 있습니다.</p>`)+NEXT;
 d.scrollIntoView({block:'start',behavior:'smooth'});});
if(/^FD-/.test(q.get('id')||'')){$('lk-id').value=q.get('id');setTimeout(()=>$('lookup').scrollIntoView(),300);}
const HOP='<option value="">숙소를 골라 주십시오</option>'+'''+json.dumps(''.join(f'<option>{h}</option>' for h in BF_HOTELS),ensure_ascii=False)+'''+'<option value="other">그 밖의 숙소</option>';
const upForm=m=>{if(!m||(!m.rent.length&&!m.hotel))return '';
 return `<form id="up" style="margin-top:14px"><h3 style="font-size:17px">아직 받지 못한 내용</h3>`+m.rent.map(x=>`<div class="pp-card" data-i="${x.i}"><h4>${esc(x.name)} 렌탈</h4><div class="chips">${[['yes','풀렌탈'],['part','일부 장비만'],['no','필요 없음']].map(([v,t])=>`<label><input type="radio" name="ur${x.i}" value="${v}"><span>${t}</span></label>`).join('')}</div>
 <input type="text" class="u-it" maxlength="80" placeholder="일부 장비면 필요한 장비 (예: BC, 호흡기)"><div class="row3" style="margin-top:8px"><div><label class="f">키 (cm)</label><select class="u-h">${hOpt()}</select></div><div><label class="f">몸무게 (kg)</label><select class="u-w">${wOpt()}</select></div><div class="shoe"><label class="f">신발 사이즈</label><select class="u-s">${sOpt()}</select></div></div><input type="number" class="u-hx" hidden inputmode="numeric" placeholder="키 cm (예: 142)" style="margin-top:8px"><input type="number" class="u-wx" hidden inputmode="numeric" placeholder="몸무게 kg (예: 105)" style="margin-top:8px"><input type="text" class="u-so" hidden maxlength="30" placeholder="평소 신는 신발 사이즈 (예: US 9.5)" style="margin-top:8px"></div>`).join('')
 +(m.hotel?`<label class="f">숙소</label><select id="u-hotel">${HOP}</select><input type="text" id="u-ho" maxlength="80" placeholder="그 밖의 숙소면 이름" style="margin-top:8px"><label style="display:flex;gap:8px;margin:8px 0;font-size:14.5px"><input type="checkbox" id="u-self"> 국제거리 주변이 아니면 집합 장소로 직접 가겠습니다</label>`:'')
 +`<button class="go" type="submit" style="margin-top:10px">저장하기</button><div id="up-msg"></div></form>`;};
document.addEventListener('change',e=>{const c=e.target.className;if(c==='u-h'||c==='u-w')e.target.closest('.pp-card').querySelector('.'+c+'x').hidden=!far(e.target.value);if(c==='u-s')e.target.closest('.pp-card').querySelector('.u-so').hidden=e.target.value!=='other';});
document.addEventListener('submit',async e=>{if(e.target.id!=='up')return;e.preventDefault();
 const people=[...document.querySelectorAll('#up .pp-card')].map(el=>({i:+el.dataset.i,rent:(el.querySelector('input[type=radio]:checked')||{}).value||'',items:el.querySelector('.u-it').value,h:sizeOf(el.querySelector('.u-h'),el.querySelector('.u-hx'),HB),w:sizeOf(el.querySelector('.u-w'),el.querySelector('.u-wx'),WB),s:el.querySelector('.u-s').value==='other'?el.querySelector('.u-so').value:el.querySelector('.u-s').value}));
 const update={people,hotel:$('u-hotel')?$('u-hotel').value:'',hotelOther:$('u-ho')?$('u-ho').value:'',selfMeet:$('u-self')?$('u-self').checked:false};
 let r;try{r=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'update',id:$('lk-id').value.trim(),email:$('lk-em').value.trim(),update})}).then(x=>x.json());}catch(x){r={ok:false};}
 $('up-msg').innerHTML=r.ok?(r.missing&&(r.missing.rent.length||r.missing.hotel)?'<p class="msg warn">저장했습니다. 아직 빈 항목이 있습니다.</p>':'<p class="msg ok">저장했습니다. 감사합니다.</p>'):'<p class="msg bad">저장하지 못했습니다. 다시 시도해 주십시오.</p>';});
$('lk').addEventListener('submit',async e=>{e.preventDefault();const o=$('lk-out');o.innerHTML='<p class="hint">확인 중…</p>';
 let r;try{r=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'lookup',id:$('lk-id').value.trim(),email:$('lk-em').value.trim()})}).then(x=>x.json());}catch(x){r={ok:false};}
 o.innerHTML=r.ok?`<div class="bf-done" style="margin-top:12px"><p class="id" style="font-size:18px">${esc(r.id)} · ${esc(r.status)}</p><p>${esc(r.course)} · ${esc(r.date)} 시작 · ${esc(r.n)}명 · 예약금 ${esc(r.depositText||yen(+r.deposit))}</p>${r.payUrl?`<p style="margin-top:10px"><a class="btn" style="background:var(--navy);color:#fff" href="${esc(r.payUrl)}" rel="noopener">예약금 결제하기</a></p>`:''}${upForm(r.missing)}</div>`
  :`<p class="msg bad" style="margin-top:10px">${r.error==='not_ready'?'예약 확인 기능을 준비하고 있습니다.':'예약번호와 이메일이 일치하는 예약을 찾지 못했습니다.'}</p>`;});
}
</script>'''
save('booking-form.html',page('오키나와 다이빙 예약 양식 · 온라인 접수 - 플레어다이브','플레어다이브 예약 양식. 코스·날짜·인원과 참가자 정보를 고르면 예약번호가 바로 나오고, 확인 후 예약금 결제 링크를 메일로 보내 드립니다.',bf_css+bf_body,'예약하기',bf_js))
