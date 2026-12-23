'use strict';
(() => {
  const button = document.getElementById('toggle-wake-lock');
  const supported = Boolean(navigator.wakeLock && typeof navigator.wakeLock.request === 'function');
  let desired = supported;
  let lock = null;
  let pending = false;
  let failure = false;
  function updateButton() {
    const active = Boolean(lock && !lock.released);
    button.disabled = !supported || pending;
    button.setAttribute('aria-pressed', String(active));
    button.textContent = !supported ? '☼ 화면 유지 미지원' : active ? '☼ 화면 켜짐 유지 중' : failure ? '☼ 화면 유지 다시 켜기' : '☼ 화면 유지 켜기';
    button.title = !supported ? '이 브라우저나 접속 환경은 화면 켜짐 유지를 지원하지 않습니다.' : failure ? '화면 유지가 중단되었습니다. 눌러서 다시 시도하세요.' : active ? '화면 켜짐 유지 끄기' : '화면이 자동으로 꺼지지 않도록 유지';
  }
  async function acquire() {
    if (!supported || !desired || pending || lock || document.visibilityState !== 'visible') return;
    pending = true; updateButton();
    try {
      const acquired = await navigator.wakeLock.request('screen');
      if (!desired || document.visibilityState !== 'visible') { await acquired.release(); return; }
      lock = acquired;
      failure = false;
      acquired.addEventListener('release', () => {
        if (lock === acquired) lock = null;
        if (desired && document.visibilityState === 'visible') failure = true;
        updateButton();
      });
    } catch (_) {
      failure = true;
      desired = false;
    } finally {
      pending = false; updateButton();
    }
  }
  button.addEventListener('click', async () => {
    if (pending || !supported) return;
    if (lock && !lock.released) {
      desired = false; failure = false;
      const previous = lock; lock = null;
      try { await previous.release(); } catch (_) { /* already released */ }
      updateButton();
    } else {
      desired = true; failure = false;
      await acquire();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && desired) acquire();
  });
  updateButton();
  if (desired) acquire();
})();
