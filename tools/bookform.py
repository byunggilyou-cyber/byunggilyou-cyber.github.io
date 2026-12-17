# 새 예약 양식 (/booking-form). build.py 가 pages_main.py 다음에 실행합니다.
# 제출은 /api/booking (worker/index.js) → 샵 구글 Apps Script "FLARE 예약 접수" → '예약 목록' 시트.
# AI 상담·공석 달력·요금 계산기에서 ?course=&date=&days=&n=&src= 로 값을 채워 엽니다.
BF_HOTELS=[n for n,u in HOTELS]
bf_css='''<style>
.bf{max-width:760px}.bf fieldset{border:1px solid var(--line);border-radius:12px;padding:18px 18px 8px;margin:0 0 18px;background:#fff}
.bf legend{font-weight:700;color:var(--navy);padding:0 6px;font-size:17px}
.bf label.f{display:block;font-weight:500;margin:10px 0 4px;font-size:15px}.bf .req::after{content:" *";color:#c0392b}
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
.bf .sum b{font-size:20px;color:var(--navy)}.bf .sum small{display:block;color:#666;font-size:13px}
.bf button.go{font:inherit;font-weight:700;font-size:16px;border:0;border-radius:10px;padding:14px 24px;background:var(--navy);color:#fff;cursor:pointer}.bf button.go[disabled]{opacity:.5;cursor:wait}
.bf .hint{font-size:13.5px;color:#666;margin:2px 0 6px}
.bf-done{border:2px solid var(--teal);border-radius:12px;padding:20px;background:#f1fbfc}.bf-done .id{font-size:24px;font-weight:700;color:var(--navy);letter-spacing:.5px}
@media(max-width:560px){.bf .row3{grid-template-columns:1fr 1fr}.bf .row2{grid-template-columns:1fr}}
</style>'''
bf_body=f'''<div class="pt"><div class="wrap"><h1>예약 양식</h1><p>대부분 고르기만 하시면 됩니다. 2분 정도 걸립니다. 제출하면 예약번호가 바로 나오고, 확인이 끝나면 예약금(1인 ¥20,000) 결제 링크가 메일로 갑니다.</p></div></div>
<section class="band" style="padding-top:8px"><div class="wrap bf">
<form id="bf" novalidate>
<fieldset><legend>1. 투어</legend>
  <div class="cards" id="bf-course"></div>
  <div class="row3">
    <div><label class="f req" for="bf-date">시작일</label><input type="date" id="bf-date" required></div>
    <div id="bf-daysw"><label class="f" for="bf-days">일수</label><select id="bf-days">{''.join(f'<option value="{i}">{i}일</option>' for i in range(1,8))}</select></div>
    <div><label class="f" for="bf-n">인원</label><select id="bf-n">{''.join(f'<option value="{i}">{i}명</option>' for i in range(1,9))}</select></div>
  </div>
  <div id="bf-avail"></div>
  <p class="hint">투어 전날과 당일 예약은 받지 않습니다. 4명 이상 팀 할인은 <a href="{KAKAO}">카카오톡</a>으로 문의해 주십시오.</p>
</fieldset>
<fieldset><legend>2. 대표자</legend>
  <div class="row2">
    <div><label class="f req" for="bf-name">이름 (한글)</label><input type="text" id="bf-name" autocomplete="name" maxlength="30" required></div>
    <div><label class="f req" for="bf-phone">전화번호</label><input type="tel" id="bf-phone" autocomplete="tel" maxlength="30" placeholder="010-0000-0000" required></div>
  </div>
  <label class="f req" for="bf-email">이메일</label><input type="email" id="bf-email" autocomplete="email" maxlength="80" required>
  <p class="hint">결제 링크와 확정 안내를 이 이메일로 보냅니다. 카드 명의가 영문이어도 예약번호로 확인합니다.</p>
</fieldset>
<fieldset><legend>3. 참가자</legend><div id="bf-people"></div></fieldset>
<fieldset><legend>4. 숙소</legend>
  <select id="bf-hotel"><option value="">숙소를 골라 주십시오</option>{''.join(f'<option>{h}</option>' for h in BF_HOTELS)}<option value="other">그 밖의 국제거리 주변 숙소 / 다른 지역 숙소</option><option value="later">아직 미정 (나중에 입력)</option></select>
  <div id="bf-hotelo" hidden><label class="f" for="bf-hotelt">숙소 이름</label><input type="text" id="bf-hotelt" maxlength="80">
    <label style="display:flex;gap:8px;margin:8px 0;font-size:14.5px"><input type="checkbox" id="bf-self"> 국제거리 주변이 아니면 픽업 없이 집합 장소로 직접 가겠습니다 (케라마: 나하 미에구스쿠 항구)</label></div>
  <p class="hint">픽업은 나하 국제거리 주변 숙소만 가능합니다. 미정이면 접수 다음 날부터 입력을 요청하는 메일을 보내 드립니다.</p>
</fieldset>
<fieldset><legend>5. 확인</legend>
  <label style="display:flex;gap:8px;font-size:14.5px;margin:6px 0"><input type="checkbox" id="bf-health"> <span><a href="health.html" target="_blank">건강 체크리스트</a>에 해당하는 항목이 있는 참가자가 있습니다</span></label>
  <label class="f" for="bf-note">요청 사항 (선택)</label><textarea id="bf-note" rows="2" maxlength="500"></textarea>
  <label class="f" for="bf-ref">플레어다이브를 알게 된 경로 (선택)</label><select id="bf-ref"><option value="">선택 안 함</option><option>구글 검색</option><option>네이버 검색</option><option>블로그</option><option>인스타그램</option><option>지인 추천</option><option>AI 검색·챗봇</option><option>재방문</option></select>
  <label style="display:flex;gap:8px;font-size:14.5px;margin:12px 0 6px"><input type="checkbox" id="bf-agree"> <span><a href="refund.html" target="_blank">환불 정책</a>과 <a href="legal.html" target="_blank">개인정보 처리방침</a>에 동의합니다 *</span></label>
</fieldset>
<div class="sum"><div><small id="bf-sumt">예상 요금</small><b id="bf-total">–</b><small id="bf-dep"></small></div><button class="go" type="submit" id="bf-go">예약 접수하기</button></div>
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
const yen=v=>'¥'+v.toLocaleString('ko-KR');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LV={kerama:[['ow','오픈워터'],['aow','어드밴스드 이상'],['none','자격 없음']],ow:[['none','자격 없음'],['ow','이미 오픈워터 있음']],aow:[['ow','오픈워터'],['aow','어드밴스드 이상'],['none','자격 없음']],free:[['free','프리다이빙 라이센스 있음'],['none','없음']],special:[['aow','어드밴스드 이상'],['ow','오픈워터'],['none','자격 없음']]};
$('bf-course').innerHTML=C.map(c=>`<label><input type="radio" name="course" value="${c.id}"><span><b>${c.n}</b>${c.d}</span></label>`).join('');
const minD=new Date(Date.now()+9*36e5);minD.setUTCDate(minD.getUTCDate()+2);$('bf-date').min=minD.toISOString().slice(0,10);
const pick=(n,v)=>{const el=document.querySelector(`input[name="${n}"][value="${v}"]`);if(el)el.checked=true;};
pick('course',q.get('course')||'kerama');
if(/^\\d{4}-\\d{2}-\\d{2}$/.test(q.get('date')||''))$('bf-date').value=q.get('date');
if(q.get('days'))$('bf-days').value=Math.min(7,Math.max(1,+q.get('days')||1));
if(q.get('n'))$('bf-n').value=Math.min(8,Math.max(1,+q.get('n')||1));
const SRC=({ai:'AI 상담',cal:'공석 달력',calc:'요금 계산기'})[q.get('src')]||'직접';
const course=()=>C.find(c=>c.id===(document.querySelector('input[name=course]:checked')||{}).value)||C[0];
const keep={};
const person=i=>{const k=keep[i]||{},c=course(),lv=LV[c.id],scuba=c.id!=='ow'&&c.id!=='free';
 const ch=(name,opts,val)=>`<div class="chips">${opts.map(([v,t])=>`<label><input type="radio" name="${name}${i}" value="${v}"${val===v?' checked':''}><span>${t}</span></label>`).join('')}</div>`;
 return `<div class="pp-card" data-i="${i}"><h4>${i+1}번째 참가자</h4>
 <div class="row2"><div><label class="f req" for="p-name${i}">이름</label><input type="text" id="p-name${i}" maxlength="30" value="${esc(k.name||'')}"></div>
 <div><label class="f">성별</label>${ch('sex',[['m','남'],['f','여']],k.sex)}</div></div>
 <label class="f">만 60세 이상</label>${ch('age',[['n','아니오'],['y','예']],k.age||'n')}
 <label class="f">자격</label>${ch('level',lv,k.level||lv[0][0])}
 ${c.id!=='ow'&&c.id!=='free'?`<label class="f">자격 단체</label>${ch('org',[['padi','PADI'],['ssi','SSI'],['naui','NAUI'],['cmas','CMAS'],['etc','기타']],k.org)}`:''}
 ${scuba?`<div class="row2"><div><label class="f">다이빙 횟수</label>${ch('logs',[['0','0~9회'],['10','10~29회'],['30','30~49회'],['50','50회 이상']],k.logs)}</div>
 <div><label class="f">마지막 다이빙</label>${ch('last',[['1y','1년 이내'],['2','1~2년 전'],['2y','2년 이상 전']],k.last)}</div></div>
 <label class="f" for="p-lp${i}">마지막 다이빙 장소 (선택)</label><input type="text" id="p-lp${i}" maxlength="40" placeholder="예: 세부, 제주" value="${esc(k.lastPlace||'')}">`:''}
 ${c.id==='free'?'':`<label class="f">장비 렌탈</label>${ch('rent',[['yes','풀렌탈'],['part','일부 장비만'],['no','필요 없음'],['later','사이즈는 나중에 입력'],['unsure','잘 모르겠음']],k.rent||(c.id==='ow'||c.id==='aow'?'yes':''))}
 <div class="pt-items" ${k.rent==='part'?'':'hidden'}><label class="f" for="p-it${i}">필요한 장비</label><input type="text" id="p-it${i}" maxlength="80" placeholder="예: BC, 호흡기" value="${esc(k.items||'')}"></div>
 <div class="row3 sz" ${k.rent==='yes'||(!k.rent&&(c.id==='ow'||c.id==='aow'))?'':'hidden'}><div><label class="f" for="p-h${i}">키 (cm)</label><input type="number" id="p-h${i}" inputmode="numeric" min="100" max="220" value="${k.h||''}"></div><div><label class="f" for="p-w${i}">몸무게 (kg)</label><input type="number" id="p-w${i}" inputmode="numeric" min="20" max="200" value="${k.w||''}"></div><div><label class="f" for="p-s${i}">신발 (mm)</label><input type="number" id="p-s${i}" inputmode="numeric" min="150" max="330" step="5" value="${k.s||''}"></div></div>`}
 <div class="pw"></div></div>`;};
const val=(n,i)=>(document.querySelector(`input[name="${n}${i}"]:checked`)||{}).value||'';
const read=i=>({name:($('p-name'+i)||{}).value||'',sex:val('sex',i),age60:val('age',i)==='y',age:val('age',i),org:val('org',i),lastPlace:($('p-lp'+i)||{}).value||'',items:($('p-it'+i)||{}).value||'',level:val('level',i),logs:val('logs',i),last:val('last',i),rent:val('rent',i),h:($('p-h'+i)||{}).value||'',w:($('p-w'+i)||{}).value||'',s:($('p-s'+i)||{}).value||''});
const save=()=>document.querySelectorAll('.pp-card').forEach(el=>{keep[+el.dataset.i]=read(+el.dataset.i);});
const people=()=>{save();const n=+$('bf-n').value;if(!keep[0]||!keep[0].name)keep[0]={...(keep[0]||{}),name:$('bf-name').value};$('bf-people').innerHTML=Array.from({length:n},(_,i)=>person(i)).join('');check();};
// 입력 즉시 점검: 막는 것(bad)과 강사 확인으로 넘어가는 것(warn)
const pwarn=i=>{const p=read(i),c=course(),w=[];
 if(c.id==='kerama'&&p.level==='none')w.push(['bad','케라마 펀다이빙은 오픈워터 이상 자격이 필요합니다. 처음이시면 PADI 오픈워터를 골라 주십시오.']);
 if(c.id==='aow'&&p.level==='none')w.push(['bad','어드밴스드 과정은 오픈워터 자격이 필요합니다.']);
 if(c.id==='free'&&p.level==='none')w.push(['bad','프리다이빙 투어는 프리다이빙 라이센스가 있는 분만 참가할 수 있습니다.']);
 if(c.id==='special'&&p.level!=='aow')w.push(['warn','본섬 특별 투어는 지역에 따라 어드밴스드 이상이 필요합니다. 강사가 확인합니다.']);
 if(c.id==='ow'&&p.level==='ow')w.push(['warn','이미 오픈워터가 있으시면 어드밴스드나 펀다이빙이 맞을 수 있습니다. 강사가 확인합니다.']);
 if(p.last==='2y')w.push(['warn','2년 이상 쉬셨다면 리프레시(+¥5,000)를 함께 상담합니다.']);
 if(p.rent==='unsure')w.push(['warn','렌탈이 필요한지 강사가 확인한 뒤 결제 링크를 보냅니다.']);
 if(p.age60)w.push(['warn','만 60세 이상은 의사 소견서가 필요합니다. 강사가 확인합니다.']);
 if((p.rent==='yes'||p.rent==='part')&&p.h&&p.w&&p.s&&(+p.w>110||+p.h<140||+p.h>195||+p.s<220||+p.s>300))w.push(['warn','준비된 렌탈 사이즈 밖일 수 있습니다(웻슈트는 110kg까지). 강사가 확인합니다.']);
 return w;};
let av={};
fetch('/api/avail').then(r=>r.ok?r.json():null).then(d=>{(d&&d.days||[]).forEach(x=>av[x.date]=x);check();}).catch(()=>{});
const add=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const check=()=>{const c=course(),n=+$('bf-n').value,days=c.fix||+$('bf-days').value;
 $('bf-daysw').style.visibility=c.fix?'hidden':'';
 let blocks=[],warns=[];
 document.querySelectorAll('.pp-card').forEach(el=>{const i=+el.dataset.i,w=pwarn(i);el.querySelector('.pw').innerHTML=w.map(([k,t])=>`<p class="msg ${k=='bad'?'bad':'warn'}">${t}</p>`).join('');w.forEach(([k,t])=>(k==='bad'?blocks:warns).push(t));
  const rv=val('rent',i),sz=el.querySelector('.sz'),it=el.querySelector('.pt-items');if(sz)sz.hidden=!(rv==='yes'||rv==='part');if(it)it.hidden=rv!=='part';});
 if(n<c.min)blocks.push(`${c.n}은 ${c.min}명부터 진행합니다.`);
 const date=$('bf-date').value;let am='';
 if(date){if(date<$('bf-date').min)blocks.push('투어 전날과 당일 예약은 받지 않습니다.');
  else if(Object.keys(av).length){const st=[];for(let k=0;k<days;k++){const x=av[add(date,k)],key=c.id==='free'?'free':c.fix?(k?'course':'courseStart'):'fun';st.push(x?x[key]:'ask');}
   if(st.includes('closed')){blocks.push('고른 날짜에 마감인 날이 있습니다. 다른 날짜를 골라 주십시오.');am='<p class="msg bad">마감인 날이 있습니다.</p>';}
   else if(st.some(s=>s==='ask'||!s))am='<p class="msg warn">공석 확인이 필요한 날이 있습니다. 접수하시면 강사가 확인한 뒤 결제 링크를 보냅니다.</p>';
   else am='<p class="msg ok">고른 날짜에 공석이 있습니다.</p>';}}
 $('bf-avail').innerHTML=am;
 const h=$('bf-hotel').value;$('bf-hotelo').hidden=h!=='other';
 if(c.id==='special'){$('bf-total').textContent='상담 후 안내';}
 else{let t=c.p*n*(c.fix?1:days);if(n===1&&c.single)t+=c.single*(c.fix?1:days);$('bf-total').textContent=yen(t);}
 $('bf-sumt').textContent=c.id==='special'?'요금':'예상 요금 (렌탈 별도)';
 $('bf-dep').textContent=`예약금 ${yen(20000*n)} (${n}명 × ¥20,000)`;
 return {blocks,warns};};
document.querySelectorAll('input[name=course]').forEach(r=>r.addEventListener('change',()=>{save();people();}));
$('bf-n').addEventListener('change',people);
$('bf').addEventListener('input',e=>{if(e.target.id==='bf-name'&&$('p-name0')&&(!$('p-name0').value||$('p-name0').dataset.auto)){$('p-name0').value=e.target.value;$('p-name0').dataset.auto=1;}check();});
$('bf').addEventListener('change',check);
people();
$('bf').addEventListener('submit',async e=>{e.preventDefault();save();const c=course(),n=+$('bf-n').value,{blocks}=check(),err=[];
 if(!$('bf-date').value)err.push('시작일');if(!$('bf-name').value.trim())err.push('대표자 이름');if(!$('bf-phone').value.trim())err.push('전화번호');
 if(!/^\\S+@\\S+\\.\\S+$/.test($('bf-email').value))err.push('이메일');
 for(let i=0;i<n;i++){const p=keep[i]||{};if(!p.name||!p.name.trim())err.push(`${i+1}번째 참가자 이름`);if(c.id!=='free'&&!p.rent)err.push(`${i+1}번째 참가자 렌탈`);if((p.rent==='yes'||p.rent==='part')&&!(p.h&&p.w&&p.s))err.push(`${i+1}번째 참가자 렌탈 사이즈`);if(p.rent==='part'&&!p.items.trim())err.push(`${i+1}번째 참가자 필요한 장비`);}
 if(!$('bf-hotel').value)err.push('숙소');if(!$('bf-agree').checked)err.push('환불 정책 동의');
 const box=$('bf-err');
 if(blocks.length||err.length){box.innerHTML=(err.length?`다음 항목을 확인해 주십시오: ${err.join(', ')}<br>`:'')+blocks.join('<br>');box.hidden=false;box.scrollIntoView({block:'center',behavior:'smooth'});return;}
 box.hidden=true;$('bf-go').disabled=true;$('bf-go').textContent='접수 중…';
 const h=$('bf-hotel').value;
 const booking={course:c.id,date:$('bf-date').value,days:c.fix||+$('bf-days').value,n,name:$('bf-name').value.trim(),phone:$('bf-phone').value.trim(),email:$('bf-email').value.trim(),
  people:Array.from({length:n},(_,i)=>keep[i]),hotel:h==='other'||h==='later'?h:h,hotelOther:$('bf-hotelt').value.trim(),selfMeet:$('bf-self').checked,
  health:$('bf-health').checked,note:$('bf-note').value.trim(),ref:$('bf-ref').value,agree:true,src:SRC};
 let r;try{r=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'submit',booking})}).then(x=>x.json());}catch(x){r={ok:false,error:'network'};}
 $('bf-go').disabled=false;$('bf-go').textContent='예약 접수하기';
 if(!r.ok){box.innerHTML=r.error==='not_ready'?'온라인 예약 접수를 준비하고 있습니다. 지금은 <a href="'''+KAKAO+'''">카카오톡</a>으로 날짜·인원·코스를 알려 주십시오.':r.error==='busy'?'잠시 후 다시 시도해 주십시오.':(r.error&&r.error.length>12?esc(r.error):'접수하지 못했습니다. 잠시 후 다시 시도하시거나 카카오톡으로 문의해 주십시오.');box.hidden=false;return;}
 window.fdTrack&&fdTrack('booking_submit',{course:c.id,status:r.status,src:SRC});
 $('bf').hidden=true;const d=$('bf-done');d.hidden=false;
 d.innerHTML=`<p>예약을 접수했습니다. 예약번호를 메모해 두십시오.</p><p class="id">${esc(r.id)}</p>`+(r.payUrl?`<p style="margin-top:12px">점검을 통과해 예약금 결제 링크를 메일로도 보냈습니다. 결제하시면 예약이 확정됩니다.</p><p style="margin-top:12px"><a class="btn" style="background:var(--navy);color:#fff" href="${esc(r.payUrl)}" rel="noopener">예약금 결제하기</a></p>`:`<p style="margin-top:12px">강사가 내용을 확인한 뒤 예약금 결제 링크를 메일로 보내 드립니다. 투어 중에는 답변이 오후 늦게 갈 수 있습니다.</p>`);
 d.scrollIntoView({block:'start',behavior:'smooth'});});
if(/^FD-/.test(q.get('id')||'')){$('lk-id').value=q.get('id');setTimeout(()=>$('lookup').scrollIntoView(),300);}
const HOP='<option value="">숙소를 골라 주십시오</option>'+'''+json.dumps(''.join(f'<option>{h}</option>' for h in BF_HOTELS),ensure_ascii=False)+'''+'<option value="other">그 밖의 숙소</option>';
const upForm=m=>{if(!m||(!m.rent.length&&!m.hotel))return '';
 return `<form id="up" style="margin-top:14px"><h3 style="font-size:17px">아직 받지 못한 내용</h3>`+m.rent.map(x=>`<div class="pp-card" data-i="${x.i}"><h4>${esc(x.name)} 렌탈</h4><div class="chips">${[['yes','풀렌탈'],['part','일부 장비만'],['no','필요 없음']].map(([v,t])=>`<label><input type="radio" name="ur${x.i}" value="${v}"><span>${t}</span></label>`).join('')}</div>
 <input type="text" class="u-it" maxlength="80" placeholder="일부 장비면 필요한 장비 (예: BC, 호흡기)"><div class="row3" style="margin-top:8px"><input type="number" class="u-h" placeholder="키 cm"><input type="number" class="u-w" placeholder="몸무게 kg"><input type="number" class="u-s" placeholder="신발 mm"></div></div>`).join('')
 +(m.hotel?`<label class="f">숙소</label><select id="u-hotel">${HOP}</select><input type="text" id="u-ho" maxlength="80" placeholder="그 밖의 숙소면 이름" style="margin-top:8px"><label style="display:flex;gap:8px;margin:8px 0;font-size:14.5px"><input type="checkbox" id="u-self"> 국제거리 주변이 아니면 집합 장소로 직접 가겠습니다</label>`:'')
 +`<button class="go" type="submit" style="margin-top:10px">저장하기</button><div id="up-msg"></div></form>`;};
document.addEventListener('submit',async e=>{if(e.target.id!=='up')return;e.preventDefault();
 const people=[...document.querySelectorAll('#up .pp-card')].map(el=>({i:+el.dataset.i,rent:(el.querySelector('input[type=radio]:checked')||{}).value||'',items:el.querySelector('.u-it').value,h:el.querySelector('.u-h').value,w:el.querySelector('.u-w').value,s:el.querySelector('.u-s').value}));
 const update={people,hotel:$('u-hotel')?$('u-hotel').value:'',hotelOther:$('u-ho')?$('u-ho').value:'',selfMeet:$('u-self')?$('u-self').checked:false};
 let r;try{r=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'update',id:$('lk-id').value.trim(),email:$('lk-em').value.trim(),update})}).then(x=>x.json());}catch(x){r={ok:false};}
 $('up-msg').innerHTML=r.ok?(r.missing&&(r.missing.rent.length||r.missing.hotel)?'<p class="msg warn">저장했습니다. 아직 빈 항목이 있습니다.</p>':'<p class="msg ok">저장했습니다. 감사합니다.</p>'):'<p class="msg bad">저장하지 못했습니다. 다시 시도해 주십시오.</p>';});
$('lk').addEventListener('submit',async e=>{e.preventDefault();const o=$('lk-out');o.innerHTML='<p class="hint">확인 중…</p>';
 let r;try{r=await fetch('/api/booking',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({action:'lookup',id:$('lk-id').value.trim(),email:$('lk-em').value.trim()})}).then(x=>x.json());}catch(x){r={ok:false};}
 o.innerHTML=r.ok?`<div class="bf-done" style="margin-top:12px"><p class="id" style="font-size:18px">${esc(r.id)} · ${esc(r.status)}</p><p>${esc(r.course)} · ${esc(r.date)} 시작 · ${esc(r.n)}명 · 예약금 ${yen(+r.deposit)}</p>${r.payUrl?`<p style="margin-top:10px"><a class="btn" style="background:var(--navy);color:#fff" href="${esc(r.payUrl)}" rel="noopener">예약금 결제하기</a></p>`:''}${upForm(r.missing)}</div>`
  :`<p class="msg bad" style="margin-top:10px">${r.error==='not_ready'?'예약 확인 기능을 준비하고 있습니다.':'예약번호와 이메일이 일치하는 예약을 찾지 못했습니다.'}</p>`;});
}
</script>'''
save('booking-form.html',page('오키나와 다이빙 예약 양식 · 2분 접수 - 플레어다이브','플레어다이브 예약 양식. 코스·날짜·인원과 참가자 정보를 고르면 예약번호가 바로 나오고, 확인 후 예약금 결제 링크를 메일로 보내 드립니다.',bf_css+bf_body,'예약하기',bf_js))
