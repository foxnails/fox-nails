'use strict';

(() => {
  const dataElement = document.getElementById('page-data');
  let pageData = {};
  try {
    pageData = JSON.parse(dataElement ? dataElement.textContent : '{}');
  } catch (error) {
    pageData = {};
  }

  const works = Array.isArray(pageData.works) ? pageData.works : [];
  const reviews = Array.isArray(pageData.reviews) ? pageData.reviews : [];
  const labels = pageData.labels || {};
  const bookingConfig = pageData.booking || {};
  const worksIndex = new Map(works.map((item) => [item.slug, item]));
  const reviewsIndex = new Map(reviews.map((item) => [item.slug, item]));

  /* ---------------- Тема ---------------- */

  const THEME_KEY = 'fox-nails-theme';
  const themeMedia = window.matchMedia('(prefers-color-scheme: dark)');
  const themeIcon = document.getElementById('themeIcon');

  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') document.documentElement.setAttribute('data-theme', saved);
  } catch (error) {
    /* приватный режим — тема просто не запоминается */
  }

  function activeTheme() {
    const forced = document.documentElement.getAttribute('data-theme');
    if (forced) return forced;
    return themeMedia.matches ? 'dark' : 'light';
  }

  function paintThemeIcon() {
    if (!themeIcon) return;
    themeIcon.innerHTML =
      activeTheme() === 'dark'
        ? '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }

  document.getElementById('themeToggle')?.addEventListener('click', () => {
    const next = activeTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      /* игнорируем */
    }
    paintThemeIcon();
  });

  themeMedia.addEventListener('change', () => {
    if (!document.documentElement.hasAttribute('data-theme')) paintThemeIcon();
  });
  paintThemeIcon();

  /* ---------------- Защита от «залипшего» hover на телефонах ---------------- */

  let lastTouchTime = 0;
  window.addEventListener(
    'touchstart',
    () => {
      lastTouchTime = Date.now();
      document.documentElement.classList.add('is-touch');
    },
    { passive: true },
  );
  window.addEventListener(
    'mousemove',
    () => {
      if (Date.now() - lastTouchTime > 700) document.documentElement.classList.remove('is-touch');
    },
    { passive: true },
  );

  /* ---------------- Падающие листья ---------------- */

  (function initNaturalLeaves() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const container = document.getElementById('fallingLeaves');
    if (!container) return;

    const shapes = [
      'M16 2 L19 10 L27 8 L22 15 L29 19 L21 21 L22 26 L17 24 L16 31 L15 24 L10 26 L11 21 L3 19 L10 15 L5 8 L13 10 Z',
      'M16 2 C19 4, 20 7, 19 9 C22 8, 25 10, 23 14 C25 16, 25 20, 21 21 C22 24, 19 26, 17 26 L16 31 L15 26 C13 26, 10 24, 11 21 C7 20, 7 16, 9 14 C7 10, 10 8, 13 9 C12 7, 13 4, 16 2 Z',
      'M16 2 C22 8, 25 15, 22 22 C19 25, 17 26, 16 26 L16 31 L15 26 C14 26, 12 25, 10 22 C7 15, 10 8, 16 2 Z',
    ];
    const palette = ['#D46F2F', '#B0481D', '#E39D46', '#962A17', '#C97B36', '#E0B26B', '#B85525'];
    const count = window.innerWidth < 640 ? 5 : 7;
    const leaves = [];

    function resetLeaf(leaf, initial) {
      const width = window.innerWidth;
      const height = window.innerHeight;
      leaf.baseX = Math.random() * width;
      leaf.y = initial ? -60 - Math.random() * (height * 0.9) : -50 - Math.random() * 80;
      leaf.speedY = 0.55 + Math.random() * 0.55;
      leaf.swayAmp = Math.min(32, width * 0.06) + Math.random() * 20;
      leaf.swayFreq = 0.008 + Math.random() * 0.009;
      leaf.phase = Math.random() * Math.PI * 2;
      leaf.rot = Math.random() * 360;
      leaf.rotSpeed = (Math.random() - 0.5) * 0.9;
    }

    for (let index = 0; index < count; index += 1) {
      const element = document.createElement('div');
      element.className = 'leaf';
      const size = 17 + (index % 3) * 4;
      element.style.width = `${size}px`;
      element.style.height = `${size}px`;
      element.style.opacity = (0.72 + (index % 3) * 0.08).toFixed(2);
      element.innerHTML = `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true"><path fill="${palette[index % palette.length]}" d="${shapes[index % shapes.length]}"/></svg>`;
      container.appendChild(element);
      const state = { el: element };
      resetLeaf(state, true);
      leaves.push(state);
    }

    let lastTime = performance.now();
    function animate(now) {
      const delta = Math.min((now - lastTime) / 16.67, 2.5);
      lastTime = now;
      const height = window.innerHeight;

      for (const leaf of leaves) {
        leaf.y += leaf.speedY * delta;
        leaf.phase += leaf.swayFreq * delta;
        leaf.rot += leaf.rotSpeed * delta;
        const x = leaf.baseX + Math.sin(leaf.phase) * leaf.swayAmp;
        const tilt = Math.sin(leaf.phase * 1.4) * 28;
        leaf.el.style.transform = `translate3d(${x.toFixed(1)}px, ${leaf.y.toFixed(1)}px, 0) rotate(${leaf.rot.toFixed(1)}deg) rotateY(${tilt.toFixed(1)}deg)`;
        if (leaf.y > height + 60) resetLeaf(leaf, false);
      }
      window.requestAnimationFrame(animate);
    }
    window.requestAnimationFrame(animate);
  })();

  /* ---------------- Бегущие строки ---------------- */

  function duplicateTracks() {
    document.querySelectorAll('.marquee-track').forEach((track) => {
      const originals = Array.from(track.children);
      if (!originals.length) return;

      let copies = 1;
      while (track.getBoundingClientRect().width < window.innerWidth * 1.5 && copies < 8) {
        originals.forEach((node) => track.appendChild(node.cloneNode(true)));
        copies += 1;
      }
      // Для бесшовной прокрутки (сдвиг на 50%) нужно чётное число копий.
      if (copies % 2 !== 0) originals.forEach((node) => track.appendChild(node.cloneNode(true)));
    });
  }

  duplicateTracks();

  (function initMobileConveyorSwipe() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rows = [
      { el: document.getElementById('worksRow1'), dir: -1, speed: 0.48, pos: 0, touching: false, resumeTimer: null },
      { el: document.getElementById('reviewsRow1'), dir: 1, speed: 0.42, pos: 0, touching: false, resumeTimer: null },
    ].filter((row) => row.el);

    if (!rows.length) return;

    rows.forEach((row) => {
      window.setTimeout(() => {
        if (window.innerWidth < 768) {
          row.pos = row.el.scrollWidth / 2;
          row.el.scrollLeft = row.pos;
        }
      }, 60);

      row.el.addEventListener(
        'touchstart',
        () => {
          row.touching = true;
          window.clearTimeout(row.resumeTimer);
        },
        { passive: true },
      );

      row.el.addEventListener(
        'touchend',
        () => {
          row.pos = row.el.scrollLeft;
          row.resumeTimer = window.setTimeout(() => {
            row.touching = false;
            row.pos = row.el.scrollLeft;
          }, 1100);
        },
        { passive: true },
      );

      row.el.addEventListener(
        'touchcancel',
        () => {
          row.touching = false;
          row.pos = row.el.scrollLeft;
        },
        { passive: true },
      );
    });

    function tick() {
      if (window.innerWidth < 768) {
        rows.forEach((row) => {
          if (row.touching) return;
          const half = row.el.scrollWidth / 2;
          if (half <= 0) return;
          row.pos += row.dir * row.speed;
          if (row.pos >= half) row.pos -= half;
          if (row.pos <= 0) row.pos += half;
          row.el.scrollLeft = row.pos;
        });
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  })();

  /* ---------------- Слои (список и детали) ---------------- */

  const listOverlay = document.getElementById('listOverlay');
  const listOverlayTitle = document.getElementById('listOverlayTitle');
  const listOverlayBody = document.getElementById('listOverlayBody');
  const modalBackdrop = document.getElementById('infoModal');
  const modalBody = document.getElementById('modalBody');

  function syncBodyLock() {
    const layers = [listOverlay, modalBackdrop, document.getElementById('editorGate')];
    document.body.style.overflow = layers.some((layer) => layer && layer.classList.contains('open')) ? 'hidden' : '';
  }

  function clearFocusOnTriggers() {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  }

  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeAvatar(item) {
    const node = makeElement('span', `review-avatar ${item.avatarClass || ''}`.trim(), item.initials || '');
    node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function makeGallery(images, alt) {
    if (!Array.isArray(images) || !images.length) return null;
    const wrapper = makeElement('div', 'modal-gallery');
    images.forEach((source) => {
      const img = document.createElement('img');
      img.src = source;
      img.alt = alt || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      wrapper.appendChild(img);
    });
    return wrapper;
  }

  function workRow(item) {
    const row = makeElement('button', 'rect-row-item');
    row.type = 'button';
    row.dataset.workSlug = item.slug;

    const main = makeElement('div');
    main.appendChild(makeElement('div', 'rect-row-title', item.title));
    if (item.description) main.appendChild(makeElement('div', 'rect-row-text', item.description));
    row.appendChild(main);
    if (item.date) row.appendChild(makeElement('div', 'rect-row-date', item.date));
    return row;
  }

  function reviewRow(item) {
    const row = makeElement('button', 'rect-row-item');
    row.type = 'button';
    row.dataset.reviewSlug = item.slug;

    const main = makeElement('div', 'review-row');
    main.appendChild(makeAvatar(item));
    const info = makeElement('div');
    info.appendChild(makeElement('div', 'rect-row-title', item.name));
    if (item.text) info.appendChild(makeElement('div', 'rect-row-text', item.text));
    main.appendChild(info);
    row.appendChild(main);
    if (item.date) row.appendChild(makeElement('div', 'rect-row-date', item.date));
    return row;
  }

  function openListOverlay(kind) {
    if (!listOverlay || !listOverlayBody) return;
    const items = kind === 'works' ? works : reviews;

    listOverlayTitle.textContent =
      kind === 'works' ? labels.worksTitle || 'Наши работы' : labels.reviewsTitle || 'Отзывы клиентов';
    listOverlayBody.replaceChildren();

    if (!items.length) {
      listOverlayBody.appendChild(
        makeElement('p', 'empty-note', kind === 'works' ? labels.worksEmpty || '' : labels.reviewsEmpty || ''),
      );
    } else {
      items.forEach((item) => listOverlayBody.appendChild(kind === 'works' ? workRow(item) : reviewRow(item)));
    }

    listOverlayBody.scrollTop = 0;
    listOverlay.classList.add('open');
    syncBodyLock();
  }

  function closeListOverlay() {
    if (!listOverlay) return;
    listOverlay.classList.remove('open');
    syncBodyLock();
    clearFocusOnTriggers();
  }

  function openModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.add('open');
    syncBodyLock();
  }

  function closeModal() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    syncBodyLock();
    clearFocusOnTriggers();
  }

  function openWorkModal(item) {
    if (!modalBody) return;
    modalBody.replaceChildren();

    if (item.date) modalBody.appendChild(makeElement('span', 'modal-badge', item.date));
    modalBody.appendChild(makeElement('h3', 'modal-title', item.title));

    const gallery = makeGallery(item.images, item.title);
    if (gallery) modalBody.appendChild(gallery);
    if (item.description) modalBody.appendChild(makeElement('p', 'modal-text', item.description));

    const actions = makeElement('div', 'modal-actions');
    const closeButton = makeElement('button', 'btn btn-dark', labels.close || 'Закрыть');
    closeButton.type = 'button';
    closeButton.addEventListener('click', closeModal);
    actions.appendChild(closeButton);
    modalBody.appendChild(actions);

    openModal();
  }

  function openReviewModal(item) {
    if (!modalBody) return;
    modalBody.replaceChildren();

    const head = makeElement('div', 'review-modal-head');
    head.appendChild(makeAvatar(item));
    const info = makeElement('div');
    info.appendChild(makeElement('div', 'review-author review-modal-name', item.name));
    if (item.date) info.appendChild(makeElement('div', 'review-date', item.date));
    head.appendChild(info);
    modalBody.appendChild(head);

    const gallery = makeGallery(item.images, item.name);
    if (gallery) modalBody.appendChild(gallery);
    if (item.text) modalBody.appendChild(makeElement('p', 'modal-text review-text', item.text));

    const actions = makeElement('div', 'modal-actions');
    const closeButton = makeElement('button', 'btn btn-dark', labels.close || 'Закрыть');
    closeButton.type = 'button';
    closeButton.addEventListener('click', closeModal);
    actions.appendChild(closeButton);
    modalBody.appendChild(actions);

    openModal();
  }

  document.querySelectorAll('[data-list]').forEach((trigger) => {
    const kind = trigger.dataset.list;
    trigger.addEventListener('click', () => openListOverlay(kind));
    trigger.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openListOverlay(kind);
      }
    });
  });

  document.addEventListener('click', (event) => {
    const workTarget = event.target.closest('[data-work-slug]');
    if (workTarget) {
      const item = worksIndex.get(workTarget.dataset.workSlug);
      if (item) {
        openWorkModal(item);
        return;
      }
    }

    const reviewTarget = event.target.closest('[data-review-slug]');
    if (reviewTarget) {
      const item = reviewsIndex.get(reviewTarget.dataset.reviewSlug);
      if (item) {
        openReviewModal(item);
        return;
      }
    }

    const serviceTarget = event.target.closest('[data-service]');
    if (serviceTarget) {
      selectService(serviceTarget.dataset.service);
      return;
    }

    const timeTarget = event.target.closest('[data-time]');
    if (timeTarget) selectTime(timeTarget);
  });

  [listOverlay, modalBackdrop].forEach((layer) => {
    if (!layer) return;
    layer.addEventListener('click', (event) => {
      if (event.target !== layer) return;
      if (layer === listOverlay) closeListOverlay();
      else closeModal();
    });
  });

  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.close === 'modal') closeModal();
      else closeListOverlay();
    });
  });

  /* ---------------- Скрытый вход в редактор: пять кликов по логотипу ---------------- */

  const editorGate = document.getElementById('editorGate');
  const gateForm = document.getElementById('gateForm');
  const gatePassword = document.getElementById('gatePassword');
  const gateError = document.getElementById('gateError');
  let gateClicks = 0;
  let gateTimer = 0;

  function closeGate() {
    if (!editorGate) return;
    editorGate.classList.remove('open');
    if (gateError) gateError.classList.remove('is-visible');
    if (gatePassword) gatePassword.value = '';
    syncBodyLock();
  }

  function openGate() {
    if (!editorGate) return;
    editorGate.classList.add('open');
    syncBodyLock();
    window.setTimeout(() => gatePassword?.focus(), 60);
  }

  const brandLink = document.querySelector('.brand');
  if (brandLink) {
    brandLink.addEventListener('click', (event) => {
      gateClicks += 1;
      window.clearTimeout(gateTimer);
      gateTimer = window.setTimeout(() => {
        gateClicks = 0;
      }, 2500);
      if (gateClicks < 5) return;
      gateClicks = 0;
      event.preventDefault();
      openGate();
    });
  }

  if (editorGate) {
    editorGate.addEventListener('click', (event) => {
      if (event.target === editorGate) closeGate();
    });
    editorGate.querySelectorAll('[data-gate="close"]').forEach((button) => {
      button.addEventListener('click', closeGate);
    });
  }

  if (gateForm) {
    gateForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const password = gatePassword ? gatePassword.value : '';
      if (!password) return;

      const submit = gateForm.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;

      try {
        const response = await fetch('/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ password }),
        });
        if (response.ok) {
          window.location.href = '/admin';
          return;
        }
        if (gateError) {
          gateError.textContent = 'Неверный пароль';
          gateError.classList.add('is-visible');
        }
      } catch {
        if (gateError) {
          gateError.textContent = 'Нет связи с сервером';
          gateError.classList.add('is-visible');
        }
      }

      if (submit) submit.disabled = false;
      gatePassword?.select();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (editorGate?.classList.contains('open')) closeGate();
    else if (modalBackdrop?.classList.contains('open')) closeModal();
    else if (listOverlay?.classList.contains('open')) closeListOverlay();
  });

  function attachSwipeClose(sheetElement, scrollContainer, closeFunction) {
    if (!sheetElement) return;
    let startY = 0;
    let deltaY = 0;
    let dragging = false;

    sheetElement.addEventListener(
      'touchstart',
      (event) => {
        if (window.innerWidth >= 768) return;
        const atTop = !scrollContainer || scrollContainer.scrollTop <= 0;
        if (!atTop) return;
        startY = event.touches[0].clientY;
        deltaY = 0;
        dragging = true;
      },
      { passive: true },
    );

    sheetElement.addEventListener(
      'touchmove',
      (event) => {
        if (!dragging) return;
        deltaY = event.touches[0].clientY - startY;
        if (deltaY > 0) {
          sheetElement.style.transition = 'none';
          sheetElement.style.transform = `translateY(${Math.min(deltaY, 260)}px)`;
        } else {
          dragging = false;
        }
      },
      { passive: true },
    );

    sheetElement.addEventListener('touchend', () => {
      if (!dragging) return;
      dragging = false;
      sheetElement.style.transition = '';
      sheetElement.style.transform = '';
      if (deltaY > 90) closeFunction();
    });
  }

  attachSwipeClose(document.getElementById('listSheet'), listOverlayBody, closeListOverlay);
  attachSwipeClose(document.getElementById('detailSheet'), document.getElementById('detailSheet'), closeModal);

  /* ---------------- Запись ---------------- */

  let selectedTime = bookingConfig.defaultTime || '';
  const bookingForm = document.getElementById('bookingForm');
  const submitButton = document.getElementById('bookingSubmit');
  const successBox = document.getElementById('formSuccess');
  const errorBox = document.getElementById('formError');

  function selectService(serviceId) {
    const select = document.getElementById('clientService');
    if (select && serviceId) {
      const exists = Array.from(select.options).some((option) => option.value === serviceId);
      if (exists) select.value = serviceId;
    }
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  }

  function selectTime(chip) {
    selectedTime = chip.dataset.time || selectedTime;
    document.querySelectorAll('.time-chip').forEach((item) => {
      item.classList.toggle('selected', item === chip);
    });
  }

  function showFormMessage(kind, text) {
    if (!successBox || !errorBox) return;
    successBox.classList.remove('is-visible');
    errorBox.classList.remove('is-visible');
    successBox.textContent = '';
    errorBox.textContent = '';

    if (!text) return;
    const box = kind === 'error' ? errorBox : successBox;
    box.textContent = text;
    box.classList.add('is-visible');
  }

  function fillTemplate(template, values) {
    return String(template || '').replace(/\{(\w+)\}/g, (match, key) =>
      Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match,
    );
  }

  bookingForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!submitButton) return;

    const formData = new FormData(bookingForm);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      phone: String(formData.get('phone') || '').trim(),
      service: String(formData.get('service') || ''),
      time: selectedTime,
      comment: String(formData.get('comment') || '').trim(),
      website: String(formData.get('website') || ''),
    };

    if (!payload.name || !payload.phone) {
      showFormMessage('error', bookingConfig.error || 'Заполните имя и телефон.');
      return;
    }

    const select = document.getElementById('clientService');
    const serviceLabel = (select?.selectedOptions?.[0]?.textContent || payload.service).split('—')[0].trim();
    const initialLabel = submitButton.textContent;

    submitButton.disabled = true;
    submitButton.textContent = bookingConfig.sending || 'Отправляем…';
    showFormMessage('none', '');

    try {
      const response = await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));

      if (response.ok && result.ok) {
        const successText = fillTemplate(bookingConfig.success, {
          name: payload.name,
          service: serviceLabel,
          time: selectedTime,
          phone: payload.phone,
        });
        showFormMessage('success', successText || 'Заявка отправлена.');
        bookingForm.reset();
        const firstChip = document.querySelector('.time-chip');
        if (firstChip) selectTime(firstChip);
        else selectedTime = bookingConfig.defaultTime || '';
      } else {
        showFormMessage('error', result.error || bookingConfig.error || 'Не удалось отправить заявку.');
      }
    } catch (error) {
      showFormMessage('error', bookingConfig.error || 'Не удалось отправить заявку.');
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = initialLabel;
    }
  });

  /* ---------------- Телефон ---------------- */

  document.getElementById('copyPhoneBtn')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const phone = pageData.master?.phone || '';
    try {
      await navigator.clipboard.writeText(phone);
    } catch (error) {
      /* например, нет разрешения на clipboard */
    }
    button.textContent = labels.copied || 'Скопировано';
    window.setTimeout(() => {
      button.textContent = labels.copy || 'Скопировать';
    }, 2000);
  });

  /* ---------------- Появление секций и подсветка меню ---------------- */

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

  const navLinks = document.querySelectorAll('.island-item, .desktop-nav a');
  const sectionIds = ['works', 'price', 'reviews', 'places', 'master'];
  const sectionElements = sectionIds.map((id) => document.getElementById(id));

  function setActiveNav(id) {
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.section === id);
    });
  }

  let spyTicking = false;
  function updateActiveSection() {
    spyTicking = false;
    const scrollY = window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    const windowHeight = window.innerHeight;

    if (scrollY + windowHeight >= documentHeight - 40) {
      setActiveNav('master');
      return;
    }

    const probeY = scrollY + windowHeight * 0.36;
    let currentId = '';
    for (const element of sectionElements) {
      if (element && element.offsetTop <= probeY) currentId = element.id;
    }
    setActiveNav(currentId);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (spyTicking) return;
      spyTicking = true;
      window.requestAnimationFrame(updateActiveSection);
    },
    { passive: true },
  );
  window.addEventListener('resize', updateActiveSection);

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (link.dataset.section) setActiveNav(link.dataset.section);
    });
  });

  updateActiveSection();
})();
