(() => {
  const toggles = [...document.querySelectorAll('[data-festive-toggle]')];
  if (!toggles.length) return;

  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.className = 'festive-snow';
  canvas.setAttribute('aria-hidden', 'true');
  const paint = canvas.getContext('2d');

  const lights = document.createElement('div');
  lights.className = 'festive-garland';
  lights.setAttribute('aria-hidden', 'true');

  let enabled = false;
  let frame = 0;
  let lastTime = 0;
  let width = 0;
  let height = 0;
  let flakes = [];

  function resizeSnow() {
    if (!paint || !enabled) return;
    width = root.clientWidth;
    height = window.innerHeight;
    const density = Math.min(window.devicePixelRatio || 1, 1.6);
    canvas.width = Math.ceil(width * density);
    canvas.height = Math.ceil(height * density);
    paint.setTransform(density, 0, 0, density, 0, 0);

    const count = Math.max(28, Math.min(115, Math.round(width * height / 14500)));
    flakes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: .75 + Math.random() ** 2 * 1.9,
      speed: 20 + Math.random() * 33,
      phase: Math.random() * Math.PI * 2,
      alpha: .26 + Math.random() * .52
    }));
    drawSnow(0, 0);
  }

  function drawSnow(seconds, time) {
    paint.clearRect(0, 0, width, height);
    paint.fillStyle = '#e8f4ff';

    for (const flake of flakes) {
      flake.y += flake.speed * seconds;
      flake.x += Math.sin(flake.phase + time / 2600) * seconds * 11;
      if (flake.y > height + 5) {
        flake.y = -5;
        flake.x = Math.random() * width;
      }
      if (flake.x < -5) flake.x = width + 5;
      if (flake.x > width + 5) flake.x = -5;

      paint.globalAlpha = flake.alpha;
      paint.beginPath();
      paint.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      paint.fill();
    }
    paint.globalAlpha = 1;
  }

  function tick(time) {
    if (time - lastTime >= 29) {
      const elapsed = lastTime ? Math.min((time - lastTime) / 1000, .05) : 0;
      drawSnow(elapsed, time);
      lastTime = time;
    }
    frame = window.requestAnimationFrame(tick);
  }

  function syncMotion() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    root.classList.toggle('is-festive-paused', document.hidden);

    if (enabled && paint && !motion.matches && !document.hidden) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  function setFestive(state) {
    enabled = state;
    root.classList.toggle('is-festive', enabled);
    toggles.forEach((toggle) => toggle.setAttribute('aria-pressed', String(enabled)));

    if (enabled) {
      document.body.append(lights);
      if (paint) {
        document.body.append(canvas);
        resizeSnow();
      }
    } else {
      lights.remove();
      canvas.remove();
      flakes = [];
      canvas.width = 0;
      canvas.height = 0;
    }

    syncMotion();
  }

  window.addEventListener('resize', resizeSnow, { passive: true });
  document.addEventListener('visibilitychange', syncMotion);
  motion.addEventListener('change', syncMotion);
  toggles.forEach((toggle) => {
    toggle.addEventListener('click', () => setFestive(!enabled));
    toggle.hidden = false;
  });
})();
