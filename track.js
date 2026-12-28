/* 예약으로 이어지는 행동을 Google Analytics 4 이벤트로 보냅니다.
   GA4 측정 ID가 없으면(tools/seo.py GA4_ID 비어 있음) gtag가 없어서 아무것도 보내지 않습니다. */
(function () {
  // 메타 픽셀에는 개인정보 없이 이벤트 이름만 보냅니다(픽셀이 켜진 경우에만).
  var META = { click_kakao_inquiry: 'Contact', click_line_inquiry: 'Contact', click_whatsapp_inquiry: 'Contact', chat_handoff: 'Contact',
    open_booking_form: 'InitiateCheckout', chat_booking_submit: 'Lead', booking_submit: 'Lead', chat_open: 'ViewContent' };
  function send(name, params) {
    if (typeof window.fbq === 'function' && META[name]) window.fbq('track', META[name], { content_name: name });
    if (typeof window.gtag !== 'function') return;
    var p = params || {};
    p.page_path = location.pathname;
    window.gtag('event', name, p);
  }
  window.fdTrack = send;
  function where(el) {
    if (el.closest('header')) return 'header';
    if (el.closest('.mbar')) return 'bottom_bar';
    if (el.closest('footer')) return 'footer';
    return 'body';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (a) {
      var h = a.getAttribute('href') || '';
      if (a.closest('.lsw')) return; // 언어 바꾸기는 예약 양식 열기로 세지 않음
      if (h.indexOf('pf.kakao.com') >= 0) send('click_kakao_inquiry', { position: where(a) });
      else if (a.classList.contains('hbk')) send('click_hotel_affiliate', { partner: a.getAttribute('data-p') || '', hotel: (a.closest('li') && a.closest('li').firstChild.textContent) || '' });
      else if (h.indexOf('line.me') >= 0) send('click_line_inquiry', { position: where(a) });
      else if (h.indexOf('wa.me') >= 0 || h.indexOf('whatsapp') >= 0) send('click_whatsapp_inquiry', { position: where(a) });
      else if (h.indexOf('booking-form') >= 0) send('open_booking_form', { position: where(a), from_chat: a.closest('.fc-panel') ? 'yes' : 'no' });
      else if (h.indexOf('10346K') >= 0 || h.indexOf('padi-diver-medical') >= 0) send('download_medical_pdf');
      else if (h.indexOf('/waiver-form') === 0 || h.indexOf('/qr-waiver') === 0) send('click_waiver_form');
      return;
    }
    var calc = e.target.closest && e.target.closest('#c-copy,#c-send');
    if (calc) { send('calculator_inquiry', { method: calc.id === 'c-send' ? 'kakao' : 'copy' }); return; }
    var cal = e.target.closest && e.target.closest('.avail');
    if (cal && e.target.closest('button')) send('interact_availability_calendar');
  }, true);
  // 요금 계산기를 처음 만졌을 때 한 번
  var calcUsed = false;
  document.addEventListener('change', function (e) {
    if (!calcUsed && e.target.closest && e.target.closest('#calc, .calc')) { calcUsed = true; send('use_calculator'); }
  }, true);
  // 예약 양식: 어느 단계까지 적었는지 단계마다 한 번씩만. 적은 내용은 보내지 않습니다.
  var bf = document.getElementById('bf');
  if (bf) {
    var STEPS = ['form_1_contact', 'form_2_tour', 'form_3_people', 'form_4_hotel', 'form_5_agree'], done = {};
    var once = function (name) { if (!done[name]) { done[name] = 1; send(name); } };
    var sets = [].slice.call(bf.querySelectorAll('fieldset'));
    var step = function (e) {
      var name = STEPS[sets.indexOf(e.target.closest('fieldset'))];
      if (name) once(name);
    };
    bf.addEventListener('input', step);
    bf.addEventListener('change', step);
    // 접수 버튼을 눌렀지만 빠진 항목이 있어 멈춘 경우 (양식의 점검이 끝난 뒤 확인)
    document.addEventListener('submit', function (e) {
      var err = document.getElementById('bf-err');
      if (e.target === bf && err && !err.hidden) once('form_blocked');
    });
  }
})();
