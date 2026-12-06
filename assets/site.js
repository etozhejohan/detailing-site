(() => {
  const slider = document.querySelector('#paint-slider');
  const media = document.querySelector('#paint-comparison');

  const before = media.querySelector('.comparison-label-before');
  const after = media.querySelector('.comparison-label-after');

  function updateComparison() {
    before.hidden = slider.valueAsNumber < 17;
    after.hidden = slider.valueAsNumber > 83;
    media.style.setProperty('--split', slider.value + '%');
    slider.setAttribute('aria-valuetext', 'Зона до обработки занимает ' + slider.value + ' % кадра');
  }

  function moveDivider(event) {
    const bounds = media.getBoundingClientRect();
    slider.value = Math.round(((event.clientX - bounds.left) / bounds.width) * 100);
    updateComparison();
  }

  media.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    media.setPointerCapture(event.pointerId);
    moveDivider(event);
  });

  media.addEventListener('pointermove', (event) => {
    if (media.hasPointerCapture(event.pointerId)) moveDivider(event);
  });

  slider.addEventListener('input', updateComparison);
  updateComparison();
  document.querySelector('.comparison').classList.add('comparison-ready');
})();
