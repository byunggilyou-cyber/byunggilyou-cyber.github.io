/* 예약으로 이어지는 행동을 Google Analytics 4 이벤트로 보냅니다.
   GA4 측정 ID가 없으면(tools/seo.py GA4_ID 비어 있음) gtag가 없어서 아무것도 보내지 않습니다. */
(function () {
  function send(name, params) {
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
      else if (h.indexOf('10346K') >= 0 || h.indexOf('padi-diver-medical') >= 0) send('download_medical_pdf');
      else if (h.indexOf('/waiver-form') === 0 || h.indexOf('/qr-waiver') === 0) send('click_waiver_form');
      return;
    }
    var cal = e.target.closest && e.target.closest('.avail');
    if (cal && e.target.closest('button')) send('interact_availability_calendar');
  }, true);
})();
