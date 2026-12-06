(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointerLight = window.matchMedia('(hover: hover) and (pointer: fine)');

  if ('IntersectionObserver' in window) {
    const entrance = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        entrance.unobserve(target);
        if (!reducedMotion.matches) target.classList.add('motion-arrived');
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('main section[id]:not(.hero)').forEach((section) => entrance.observe(section));
  }

  root.classList.add('motion-ready');

  document.querySelectorAll('.hero .button-primary, .contact .button-primary').forEach((button) => {
    let frame = null;

    button.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
      if (!pointerLight.matches || reducedMotion.matches || pointerType === 'touch') return;
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = null;
        const bounds = button.getBoundingClientRect();
        button.style.setProperty('--beam-x', (clientX - bounds.left) + 'px');
        button.style.setProperty('--beam-y', (clientY - bounds.top) + 'px');
        button.classList.add('motion-lit');
      });
    });

    button.addEventListener('pointerleave', () => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = null;
      button.classList.remove('motion-lit');
    });
  });
})();
