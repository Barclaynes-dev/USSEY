(() => {
  const ENABLED = true;
  const MAX_SHIFT_VW = { line1: -5, line2: -1.2, line3: 5, para: 1.2 };
  const LERP = 0.12;

  const keys = ['line1', 'line2', 'line3', 'para'];
  const elements = {};
  for (const key of keys) {
    elements[key] = document.querySelector(`[data-parallax="${key}"]`);
  }

  const allPresent = keys.every((key) => Boolean(elements[key]));
  const hero = document.querySelector('.hero');
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  function clearAll() {
    for (const key of keys) {
      if (elements[key]) {
        elements[key].style.removeProperty('--px');
      }
    }
  }

  if (!ENABLED || !allPresent || !hero) {
    clearAll();
    return;
  }

  let heroHeight = hero.offsetHeight || window.innerHeight;
  let targetProgress = 0;
  let currentProgress = 0;
  let rafId = null;

  function isActive() {
    return ENABLED && window.innerWidth >= 1024 && !motionQuery.matches;
  }

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function applyProgress(progress) {
    for (const key of keys) {
      const shift = progress * MAX_SHIFT_VW[key];
      elements[key].style.setProperty('--px', shift === 0 ? '0px' : `${shift.toFixed(4)}vw`);
    }
  }

  function updateTarget() {
    const distance = heroHeight * 0.8;
    targetProgress = distance > 0 ? clamp(window.scrollY / distance, 0, 1) : 0;
  }

  function tick() {
    if (!isActive()) {
      clearAll();
      rafId = null;
      return;
    }

    const diff = targetProgress - currentProgress;
    if (Math.abs(diff) < 0.0005) {
      currentProgress = targetProgress;
      applyProgress(currentProgress);
      rafId = null;
      return;
    }

    currentProgress += diff * LERP;
    applyProgress(currentProgress);
    rafId = requestAnimationFrame(tick);
  }

  function scheduleTick() {
    if (!isActive()) {
      clearAll();
      return;
    }
    updateTarget();
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleResize() {
    heroHeight = hero.offsetHeight || window.innerHeight;
    if (!isActive()) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      currentProgress = 0;
      clearAll();
      return;
    }
    scheduleTick();
  }

  window.addEventListener('scroll', scheduleTick, { passive: true });
  window.addEventListener('resize', handleResize, { passive: true });
  motionQuery.addEventListener('change', handleResize);

  // Initial state at load
  if (isActive()) {
    updateTarget();
    currentProgress = targetProgress;
    applyProgress(currentProgress);
  } else {
    clearAll();
  }
})();
