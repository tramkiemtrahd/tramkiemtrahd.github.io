'use strict';
const panel = document.querySelector('[data-probe]');
if (panel) {
  const button = panel.querySelector('button');
  const value = panel.querySelector('[data-reading]');
  const unit = panel.querySelector('[data-unit]');
  const note = panel.querySelector('[data-note]');
  button.disabled = false;
  button.addEventListener('click', async () => {
    button.disabled = true;
    value.textContent = 'Đang đo';
    unit.hidden = true;
    note.textContent = 'Đang tải tệp từ radar trên mạng của bạn.';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const start = performance.now();
      const response = await fetch('/robots.txt', {
        cache: 'no-store', credentials: 'omit', mode: 'same-origin',
        redirect: 'error', signal: controller.signal
      });
      if (!response.ok) throw new Error('Unavailable resource');
      const body = await response.text();
      const elapsedMs = Math.round(performance.now() - start);
      const sitemap = new URL('/sitemap.xml', document.querySelector('link[rel="canonical"]').href);
      const lines = body.trim().split(/\r?\n/);
      if (!lines.includes('User-agent: *') || !lines.includes('Allow: /') || !lines.includes('Sitemap: ' + sitemap.href)) {
        throw new Error('Unexpected response');
      }
      value.textContent = String(elapsedMs);
      unit.hidden = false;
      note.textContent = 'Thời gian tải tệp từ radar bằng kết nối hiện tại.';
    } catch {
      value.textContent = 'Thử lại';
      note.textContent = 'Không nhận được phản hồi hợp lệ từ radar.';
    } finally {
      clearTimeout(timer);
      button.disabled = false;
    }
  });
  document.addEventListener('click', event => {
    if (event.button === 0 && !event.defaultPrevented && !event.ctrlKey && !event.metaKey &&
        !event.shiftKey && !event.altKey && event.target.closest?.('a[data-measure]')) {
      button.click();
    }
  });
}
