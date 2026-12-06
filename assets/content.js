(() => {
  'use strict';

  const contentUrl = new URL('../content.json', document.currentScript.src);
  const reviewTarget = document.querySelector('[data-content-reviews]');
  const state = { current: null, ready: null };
  window.DetailingContent = state;

  function string(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function element(tag, className = '', value = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value) node.textContent = value;
    return node;
  }

  function target(name, fallback) {
    const marked = document.querySelectorAll('[data-content="' + name + '"]');
    return marked.length || !fallback ? marked : document.querySelectorAll(fallback);
  }

  const bindings = [
    ['brand.name', '.brand strong'],
    ['brand.subtitle', '.brand small'],
    ['hero.title', '#hero-title'],
    ['hero.description', '.hero-intro'],
    ['hero.primaryLabel', '#hero-primary-label'],
    ['hero.secondaryLabel', '#hero-secondary-label'],
    ['process.heading', '#process-title'],
    ['process.intro', '#process .section-head p'],
    ['faq.heading', '#faq-title'],
    ['contact.heading', '#contact-title'],
    ['contact.description', '#contact-description'],
    ['contact.address', '#contact-address'],
    ['contact.label', '#contact-label'],
    ['siteCopy.heroTag', '.hero-tag'],
    ['siteCopy.heroCaption', '#paint-caption'],
    ['siteCopy.servicesHeading', '#services-title'],
    ['siteCopy.servicesIntro', '#services .section-head p'],
    ['siteCopy.labHeading', '#lab-heading'],
    ['siteCopy.labIntro', '#lab .lab-intro'],
    ['siteCopy.galleryHeading', '#gallery-title'],
    ['siteCopy.galleryIntro', '#gallery .gallery-head p'],
    ['siteCopy.footerNote']
  ];
  const listedServices = ['polish', 'ceramic', 'clean', 'sound'];

  function bindText(content) {
    for (const [field, selector] of bindings) {
      const [group, key] = field.split('.');
      const record = content[group];
      if (!record || typeof record[key] !== 'string') continue;
      const value = string(record[key]);

      for (const node of target(field, selector)) {
        if (field === 'contact.address') { node.hidden = !value; node.closest('[data-policy-studio-address]')?.toggleAttribute('hidden', !value); }
        if (!value) {
          if (field === 'contact.address') node.textContent = '';
          continue;
        }
        const lines = value.split(/\r?\n/);
        if (lines.length === 1) {
          node.textContent = lines[0];
        } else {
          const fragments = [];
          for (const line of lines) {
            if (fragments.length) fragments.push(element('br'));
            fragments.push(document.createTextNode(line));
          }
          node.replaceChildren(...fragments);
        }
      }
    }

    const name = string(content.brand?.name);
    if (name && document.querySelector('#hero-title')) {
      const subtitle = string(content.brand?.subtitle);
      document.title = subtitle ? name + ' | ' + subtitle : name;
      document.querySelector('meta[property="og:title"]')?.setAttribute('content', name);
    }
    const description = string(content.hero?.description);
    if (description && document.querySelector('#hero-title')) {
      document.querySelector('meta[name="description"]')?.setAttribute('content', description);
      document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    }
  }

  function mediaPath(value) {
    const relative = string(value).replace(/^\.\//, '');
    const allowedPath = /^assets\/(?:uploads|media|img)\/(?:[a-z0-9][a-z0-9_-]*\/)*[a-z0-9][a-z0-9_-]*\.(?:avif|gif|jpe?g|png|webp)$/i;
    return allowedPath.test(relative) ? new URL(relative, contentUrl).href : '';
  }

  function renderHero(hero) {
    if (!hero) return;
    const before = document.querySelector('[data-hero-before], #paint-comparison .comparison-before img');
    const after = document.querySelector('[data-hero-after], #paint-comparison > .comparison-image');
    const paths = [mediaPath(hero.beforeImage), mediaPath(hero.afterImage)];
    const images = [before, after];
    for (const [index, image] of images.entries()) {
      if (!image || !paths[index]) continue;
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
      image.src = paths[index];
    }
    const alternative = string(hero.imageAlt);
    if (after && alternative) after.alt = alternative;
  }

  function renderServices(services) {
    const list = document.querySelector('[data-content-list="services"], #services .service-list');
    if (!list || !Array.isArray(services)) return;

    list.replaceChildren(...services.filter((item) => string(item?.title)).map((item) => {
      const service = element('details', 'service');
      const id = string(item.id);
      if (listedServices.includes(id)) service.classList.add('service-' + id);
      const summary = element('summary');
      const dot = element('span', 'service-dot');
      dot.setAttribute('aria-hidden', 'true');
      dot.style.setProperty('--pad', 'var(--accent, #f5cf1e)');
      if (listedServices.includes(id)) dot.style.removeProperty('--pad');
      const toggle = element('span', 'toggle-icon');
      toggle.setAttribute('aria-hidden', 'true');
      summary.append(dot, element('span', 'service-title', string(item.title)),
        element('span', 'service-note', string(item.note)), toggle);

      const body = element('div', 'service-body');
      const features = Array.isArray(item.features) ? item.features.map(string).filter(Boolean) : [];
      if (string(item.description)) body.append(element('p', '', string(item.description)));
      if (features.length) {
        const featureList = element('ul');
        featureList.append(...features.map((feature) => element('li', '', feature)));
        body.append(featureList);
      }
      service.append(summary, body);
      return service;
    }));
  }

  function renderProcess(steps) {
    const list = document.querySelector('[data-content-list="process"], #process .process-grid');
    if (!list || !Array.isArray(steps)) return;
    list.replaceChildren(...steps.filter((step) => string(step?.title)).map((step, index) => {
      const item = element('li');
      const number = element('span', 'process-number', String(index + 1).padStart(2, '0'));
      number.setAttribute('aria-hidden', 'true');
      item.append(number, element('h3', '', string(step.title)), element('p', '', string(step.description)));
      return item;
    }));
  }

  function renderFaq(items) {
    const list = document.querySelector('[data-content-list="faq"], #faq .faq-list');
    if (!list || !Array.isArray(items)) return;
    list.replaceChildren(...items.filter((item) => string(item?.question)).map((item) => {
      const disclosure = element('details');
      const question = element('summary', '', string(item.question));
      const toggle = element('span', 'toggle-icon');
      toggle.setAttribute('aria-hidden', 'true');
      question.append(toggle);
      disclosure.append(question, element('p', '', string(item.answer)));
      return disclosure;
    }));
  }

  function renderContact(contact) {
    const link = document.querySelector('[data-content-contact-link], #contact a.button-primary');
    if (!link || typeof contact?.url !== 'string') return;
    const url = string(contact.url);
    const allowedTelegramLink = /^https:\/\/t\.me\/[A-Za-z0-9_]{5,32}\/?$/;
    if (allowedTelegramLink.test(url)) {
      link.href = url;
      link.rel = 'noreferrer';
    } else {
      link.removeAttribute('href');
      link.hidden = true;
    }
  }

  function renderReviews(reviews, title) {
    if (!reviewTarget || !Array.isArray(reviews)) return;
    const entries = reviews.filter((entry) => string(entry?.name) && string(entry.text));
    reviewTarget.hidden = !entries.length;
    reviewTarget.replaceChildren();
    if (!entries.length) return;

    const section = element('section', 'section shell reviews-section');
    section.id = 'reviews';
    const heading = element('h2', 'section-title', string(title) || 'Отзывы');
    heading.id = 'reviews-title';
    section.setAttribute('aria-labelledby', heading.id);
    const list = element('div', 'reviews-list');
    const locale = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeZone: 'UTC' });

    for (const entry of entries) {
      const figure = element('figure', 'review-card');
      const text = element('blockquote', '', string(entry.text));
      const caption = element('figcaption', '', string(entry.name));
      const date = string(entry.date);
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        const parsed = new Date(date + 'T12:00:00Z');
        if (Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date) {
          const time = element('time', 'review-date', locale.format(parsed));
          time.dateTime = date;
          caption.append(document.createTextNode(' '), time);
        }
      }
      figure.append(text, caption);
      list.append(figure);
    }
    section.append(heading, list);
    reviewTarget.append(section);
  }

  const legalFields = [
    ['name', 'Исполнитель услуг'], ['operatorType', 'Статус исполнителя'], ['inn', 'ИНН'],
    ['ogrn', 'ОГРН или ОГРНИП'], ['registrationDate', 'Дата регистрации'], ['registeredBy', 'Регистрирующий орган'],
    ['address', 'Адрес исполнителя'], ['hours', 'Режим работы'], ['email', 'Почта исполнителя'],
    ['ownerName', 'Владелец сайта'], ['ownerAddress', 'Адрес владельца сайта'],
    ['ownerEmail', 'Почта для обращений']
  ];

  function renderLegal(legal) {
    if (!legal) return;
    const known = legalFields.filter(([key]) => string(legal[key]));
    for (const list of document.querySelectorAll('[data-content-legal]')) {
      list.replaceChildren();
      const fields = list.dataset.contentLegal === 'compact'
        ? known.filter(([key]) => key === 'name' || key === 'inn')
        : known;
      list.hidden = !fields.length;
      for (const [key, label] of fields) {
        const value = string(legal[key]);
        const term = element('dt', '', label);
        const description = element('dd', '', value);
        description.style.whiteSpace = 'pre-line';
        list.append(term, description);
      }
    }
    const completeDisclosure = ['ownerName', 'ownerAddress', 'ownerEmail'].every((key) => string(legal[key]));
    for (const note of document.querySelectorAll('[data-legal-empty]')) {
      note.hidden = completeDisclosure;
    }
    const policyDetails = string(legal.privacyDetails);
    for (const note of document.querySelectorAll('[data-content-privacy-details]')) {
      note.textContent = policyDetails;
      note.hidden = !policyDetails;
      note.style.whiteSpace = 'pre-line';
    }
    const policy = string(legal.privacyUrl).replace(/^\.\//, '');
    if (/^[a-z0-9][a-z0-9-]*\.html$/i.test(policy)) {
      for (const link of document.querySelectorAll('a[data-content-privacy]')) {
        link.href = new URL(policy, contentUrl).href;
      }
    }
  }

  async function loadContent() {
    if (contentUrl.origin !== location.origin || !/^https?:$/.test(contentUrl.protocol)) return null;
    try {
      const response = await fetch(contentUrl, {
        credentials: 'omit',
        redirect: 'error',
        mode: 'same-origin',
        cache: 'no-cache'
      });
      if (!response.ok) return null;
      const text = await response.text();
      if (text.length > 1_000_000) return null;
      const content = JSON.parse(text);
      if (!content || content.version !== 1) return null;
      bindText(content);
      renderHero(content.hero);
      renderServices(content.services);
      renderProcess(content.process?.steps);
      renderFaq(content.faq?.items);
      renderContact(content.contact);
      renderReviews(content.reviews, content.siteCopy?.reviewsHeading);
      renderLegal(content.legal);
      state.current = content;
      document.dispatchEvent(new CustomEvent('detailing:content', { detail: content }));
      return content;
    } catch (error) {
      console.warn('Не удалось загрузить обновлённый контент сайта.', error);
      return null;
    }
  }

  state.ready = loadContent();
})();
