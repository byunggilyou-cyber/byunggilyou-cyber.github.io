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
})();
