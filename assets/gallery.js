(() => {
  const section = document.querySelector('#gallery');
  if (!section) return;

  const items = section.querySelector('#gallery-items');
  const dialog = section.querySelector('#gallery-dialog');
  const title = dialog.querySelector('#gallery-dialog-title');
  const mediaFrame = dialog.querySelector('.gallery-dialog-media');
  const caption = dialog.querySelector('.gallery-dialog-caption');
  const notice = dialog.querySelector('.gallery-dialog-alert');
  const closeButton = dialog.querySelector('.gallery-close');
  const placeholder = [...items.children].map((item) => item.cloneNode(true));
  let activeTrigger;
  let pressedBackdrop;

  const allowedImage = /\.(avif|gif|jpe?g|png|webp)$/iu;
  const allowedVideo = /\.(mp4|webm)$/iu;
  const assetPath = /^(?:\.\/)?assets\/(?:img|media|uploads)\/(?:[\p{L}\p{N}_-][\p{L}\p{N}_.-]*\/)*[\p{L}\p{N}_-][\p{L}\p{N}_.-]*$/u;

  function localMedia(value, extension) {
    if (typeof value !== 'string') return '';
    if (!assetPath.test(value) || !extension.test(value)) return '';
    return './' + value.replace(/^\.\//u, '');
  }

  function textOf(value, maxLength) {
    return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
  }

  function readEntry(value) {
    if (!value || !['photo', 'video'].includes(value.kind)) return null;
    const isVideo = value.kind === 'video';
    const src = localMedia(value.src, isVideo ? allowedVideo : allowedImage);
    if (!src) return null;
    const entryTitle = textOf(value.title, 120) || (isVideo ? 'Видео детейлинга' : 'Фото детейлинга');
    return {
      isVideo,
      src,
      title: entryTitle,
      caption: textOf(value.caption, 600),
      alt: textOf(value.alt, 160) || entryTitle,
      poster: isVideo ? localMedia(value.poster, allowedImage) : ''
    };
  }

  function open(entry, trigger) {
    activeTrigger = trigger;
    title.textContent = entry.title;
    caption.textContent = entry.caption;
    caption.hidden = !entry.caption;
    notice.hidden = true;

    const media = document.createElement(entry.isVideo ? 'video' : 'img');
    media.addEventListener('error', () => {
      if (!media.isConnected) return;
      notice.textContent = 'Не удалось загрузить файл.';
      notice.hidden = false;
    }, { once: true });
    if (entry.isVideo) {
      media.controls = true;
      media.preload = 'none';
      media.playsInline = true;
      media.setAttribute('aria-label', entry.title);
      if (entry.poster) media.poster = entry.poster;
      media.textContent = 'Браузер не поддерживает встроенное видео.';
    } else {
      media.alt = entry.alt;
    }

    media.src = entry.src;
    mediaFrame.replaceChildren(media);
    dialog.showModal();
  }

  function card(entry) {
    const item = document.createElement('li');
    const card = document.createElement(typeof dialog.showModal === 'function' ? 'button' : 'a');
    const visual = document.createElement('span');
    const copy = document.createElement('span');
    const format = document.createElement('span');
    const heading = document.createElement('span');

    item.className = 'gallery-item';
    card.className = 'gallery-card';
    visual.className = 'gallery-visual';
    visual.setAttribute('aria-hidden', 'true');
    const thumbnail = entry.isVideo ? entry.poster : entry.src;
    if (thumbnail) {
      const image = document.createElement('img');
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => {
        image.remove();
        visual.classList.add(entry.isVideo ? 'gallery-visual--motion' : 'gallery-visual--paint');
      }, { once: true });
      image.src = thumbnail;
      visual.append(image);
    } else {
      visual.classList.add('gallery-visual--motion');
    }

    const mediaLabel = entry.isVideo ? 'Видео' : 'Фото';
    copy.className = 'gallery-card-copy';
    format.className = 'gallery-format';
    format.textContent = mediaLabel;
    heading.className = 'gallery-card-title';
    heading.textContent = entry.title;
    copy.append(format, heading);
    if (entry.caption) {
      const cardCaption = document.createElement('span');
      cardCaption.className = 'gallery-card-caption';
      cardCaption.textContent = entry.caption;
      copy.append(cardCaption);
    }

    if (card.tagName === 'BUTTON') {
      card.type = 'button';
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', 'Открыть ' + mediaLabel.toLowerCase() + ' «' + entry.title + '»');
      card.addEventListener('click', () => open(entry, card));
    } else {
      card.href = entry.src;
    }
    card.append(visual, copy);
    item.append(card);
    return item;
  }

  function render(content) {
    const entries = Array.isArray(content) ? content.map(readEntry).filter(Boolean) : [];
    const elements = entries.length ? entries.map(card) : placeholder.map((item) => item.cloneNode(true));
    items.replaceChildren(...elements);
  }

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', (event) => {
    pressedBackdrop = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
    pressedBackdrop = false;
  });
  dialog.addEventListener('close', () => {
    mediaFrame.querySelector('video')?.pause();
    mediaFrame.replaceChildren();
    const focusTarget = activeTrigger?.isConnected ? activeTrigger : section.querySelector('#gallery-title');
    focusTarget.focus({ preventScroll: true });
    activeTrigger = undefined;
  });

  window.DetailingGallery = { render };
  document.addEventListener('detailing:content', (event) => {
    if (Array.isArray(event.detail?.gallery)) render(event.detail.gallery);
  });
})();
