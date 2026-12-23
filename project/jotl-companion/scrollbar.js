'use strict';
// The document retains native scrolling; this indicator overlays its scrollbar.
(() => {
  const rail = document.createElement('div');
  rail.className = 'page-scroll-indicator';
  rail.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'page-scroll-thumb';
  rail.append(thumb);
  document.body.append(rail);
  document.documentElement.classList.add('scroll-indicator-ready');

  let hideTimer = null;
  let frame = null;
  let dragging = false;
  let dragStartY = 0;
  let dragStartScroll = 0;
  let scrollRange = 0;
  let thumbTravel = 0;
  function update() {
    frame = null;
    const root = document.scrollingElement || document.documentElement;
    const height = window.innerHeight;
    scrollRange = Math.max(0, root.scrollHeight - root.clientHeight);
    rail.hidden = scrollRange === 0;
    if (!scrollRange) return;
    const thumbHeight = Math.min(height, Math.max(36, height * root.clientHeight / root.scrollHeight));
    thumbTravel = Math.max(0, height - thumbHeight);
    thumb.style.height = thumbHeight + 'px';
    thumb.style.transform = 'translateY(' + (thumbTravel * Math.max(0, Math.min(scrollRange, root.scrollTop)) / scrollRange) + 'px)';
  }
  function scheduleUpdate() {
    if (frame === null) frame = requestAnimationFrame(update);
  }
  function show() {
    scheduleUpdate();
    rail.classList.add('is-visible');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!dragging) rail.classList.remove('is-visible'); }, 1000);
  }
  window.addEventListener('scroll', show, {passive:true});
  window.addEventListener('resize', scheduleUpdate, {passive:true});
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
  }
  rail.addEventListener('pointerdown', event => {
    if (!scrollRange || event.button !== 0) return;
    dragging = true;
    dragStartY = event.clientY;
    dragStartScroll = (document.scrollingElement || document.documentElement).scrollTop;
    rail.setPointerCapture(event.pointerId);
    show();
    event.preventDefault();
  });
  rail.addEventListener('pointermove', event => {
    if (!dragging || !thumbTravel) return;
    window.scrollTo({top:dragStartScroll + (event.clientY - dragStartY) * scrollRange / thumbTravel, behavior:'instant'});
  });
  function stopDrag() {
    if (!dragging) return;
    dragging = false;
    show();
  }
  rail.addEventListener('pointerup', stopDrag);
  rail.addEventListener('pointercancel', stopDrag);
  rail.addEventListener('lostpointercapture', stopDrag);
  scheduleUpdate();
})();
