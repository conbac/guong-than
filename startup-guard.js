(() => {
  const start = document.getElementById('start');
  const intro = document.getElementById('intro');
  if (!start || !intro) return;

  let status = document.getElementById('startupStatus');
  if (!status) {
    status = document.createElement('p');
    status.id = 'startupStatus';
    status.setAttribute('role', 'status');
    status.style.cssText = 'display:none;max-width:330px;margin:4px auto 0;padding:9px 12px;border:1px solid rgba(255,190,100,.55);border-radius:10px;background:rgba(0,0,0,.35);color:#ffe4a3;font:13px/1.45 Arial,sans-serif;overflow-wrap:anywhere';
    start.insertAdjacentElement('afterend', status);
  }

  const show = message => {
    status.textContent = message;
    status.style.display = 'block';
  };

  window.addEventListener('error', event => {
    const detail = event.message || (event.filename ? 'Lỗi tải script: ' + event.filename : 'Lỗi JavaScript không xác định');
    show('Chẩn đoán MIRRORA: ' + detail);
  });
  window.addEventListener('unhandledrejection', event => {
    const reason = event.reason;
    show('Chẩn đoán MIRRORA: ' + (reason && reason.message ? reason.message : String(reason || 'Promise bị từ chối')));
  });

  // Capture phase: ghi nhận thao tác độc lập với module JavaScript.
  start.addEventListener('click', () => {
    show('Đã nhận thao tác chạm. Đang kiểm tra lõi khởi động…');
    window.setTimeout(() => {
      if (intro.classList.contains('active')) {
        show('Nút cảm ứng hoạt động, nhưng lõi khởi động chưa chuyển sang màn hình gương. Hãy chụp màn hình dòng chẩn đoán này.');
      }
    }, 1500);
  }, true);

  window.__MIRRORA_STARTUP_GUARD__ = 'loaded';
})();