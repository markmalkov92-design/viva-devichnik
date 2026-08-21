/* ============================================================
   ДЕВИЧНИК В БЕЛЕКЕ — интерактив
   ────────────────────────────────────────────────────────────
   ▼▼▼  ЕДИНСТВЕННОЕ МЕСТО, ГДЕ НУЖНО ПОМЕНЯТЬ ДАННЫЕ  ▼▼▼
   ============================================================ */
const CONFIG = {
  organizers: {
    viktoria: {
      name:         'Виктория Краснокутская',
      // Телефон в международном формате, только цифры (для WhatsApp и звонка)
      phoneDigits:  '79191233294',
      // Как телефон показывается на сайте
      phonePretty:  '+7 (919) 123-32-94',
      // Ник в Telegram — без символа @
      telegram:     'viktoriya_viva',
      // Полная ссылка на Instagram
      instagramUrl: 'https://www.instagram.com/viktoriya_viva?igsi=YjRwaWpqOXE3anEw',
      // Полная ссылка на Telegram-канал
      channelUrl:   'https://t.me/vivatourpremium',
      // Готовый текст первого сообщения в WhatsApp
      waText:       'Здравствуйте, Виктория! Пишу по девичнику в Белеке 1–5 октября. Расскажите, пожалуйста, подробнее 🌴'
    },
    polina: {
      name:         'Полина Рудотёмкина',
      phoneDigits:  '79522129559',
      phonePretty:  '+7 (952) 212-95-59',
      telegram:     'polinaerik',
      instagramUrl: 'https://www.instagram.com/polinaerik?igsh=MTYzNWNodHhrMTJ3Mw==',
      channelUrl:   'https://t.me/erotraverse_SaintPetersburg',
      waText:       'Здравствуйте, Полина! Пишу по тренировкам Erotraverse на девичнике в Белеке. Расскажите, пожалуйста, подробнее 🌸'
    }
  },
  // Чьи контакты используются в общих кнопках сайта (форма заявки, футер, плавающая панель, шапка)
  primary: 'viktoria',
  // Дата и время вылета для обратного отсчёта (Москва / Стамбул, UTC+3)
  departure: '2026-10-01T02:10:00+03:00'
};
/* ============================================================
   ▲▲▲  ДАЛЬШЕ МЕНЯТЬ НИЧЕГО НЕ НУЖНО  ▲▲▲
   ============================================================ */

(function () {
  'use strict';

  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.prototype.slice.call((c || document).querySelectorAll(s));

  /* ---------- 1. Контактные ссылки ---------- */
  const primaryOrg = CONFIG.organizers[CONFIG.primary];
  const waBase = 'https://wa.me/' + primaryOrg.phoneDigits;

  function linksFor(org) {
    return {
      wa:      'https://wa.me/' + org.phoneDigits + '?text=' + encodeURIComponent(org.waText),
      tg:      'https://t.me/' + org.telegram,
      ig:      org.instagramUrl,
      channel: org.channelUrl,
      tel:     'tel:+' + org.phoneDigits
    };
  }

  // элементы внутри [data-org="viktoria|polina"] получают контакты именно этого организатора,
  // все остальные — контакты CONFIG.primary
  $$('[data-link]').forEach(function (a) {
    const key  = a.getAttribute('data-link');
    const wrap = a.closest('[data-org]');
    const org  = wrap ? CONFIG.organizers[wrap.getAttribute('data-org')] : primaryOrg;
    if (!org) return;
    const L = linksFor(org);
    if (!L[key]) return;
    a.href = L[key];
    if (key === 'wa' || key === 'tg' || key === 'ig' || key === 'channel') {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    const t = a.getAttribute('data-text');
    if (t === 'phone') a.textContent = org.phonePretty;
    if (t === 'name')  a.textContent = org.name;
  });

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 2. Шапка, прогресс, scrollspy ---------- */
  const nav      = $('#nav');
  const progress = $('#progress');
  const bar      = $('#bar');
  const up       = $('#up');
  const hero     = $('#top');
  const navLinks = $$('#navLinks a');
  const sections = navLinks
    .map(function (a) { return $(a.getAttribute('href')); })
    .filter(Boolean);

  let ticking = false;
  function onScroll() {
    const y   = window.pageYOffset || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    if (progress) progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (nav) nav.classList.toggle('is-stuck', y > 40);

    const heroH = hero ? hero.offsetHeight : 600;
    const nearEnd = y + window.innerHeight > document.documentElement.scrollHeight - 120;
    if (bar) bar.classList.toggle('is-on', y > heroH * 0.75 && !nearEnd);
    if (up)  up.classList.toggle('is-on', y > heroH * 0.9);

    // подсветка активного пункта меню
    const line = y + (window.innerHeight * 0.32);
    let current = null;
    sections.forEach(function (s) {
      if (s.offsetTop <= line) current = s.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });

    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  if (up) up.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 3. Мобильное меню ---------- */
  const burger = $('#burger');
  const menu   = $('#menu');
  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('is-locked', open);
  }
  if (burger) burger.addEventListener('click', function () {
    setMenu(!menu.classList.contains('is-open'));
  });
  if (menu) $$('a', menu).forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });

  /* ---------- 4. Появление блоков при скролле ---------- */
  const rvs = $$('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- 5. Слайдшоу в hero ---------- */
  const slides = $$('#heroBg .hero__slide');
  if (slides.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let i = 0;
    setInterval(function () {
      slides[i].classList.remove('is-on');
      i = (i + 1) % slides.length;
      slides[i].classList.add('is-on');
    }, 6000);
  }

  /* ---------- 6. Обратный отсчёт ---------- */
  const countEl = $('#count');
  if (countEl) {
    const target = new Date(CONFIG.departure).getTime();
    const cells = {
      d: $('[data-c="d"]', countEl), h: $('[data-c="h"]', countEl),
      m: $('[data-c="m"]', countEl), s: $('[data-c="s"]', countEl)
    };
    const pad = function (n) { return n < 10 ? '0' + n : '' + n; };

    (function tick() {
      const diff = target - Date.now();
      if (isNaN(target)) { countEl.style.display = 'none'; return; }
      if (diff <= 0) {
        cells.d.textContent = cells.h.textContent = cells.m.textContent = cells.s.textContent = '00';
        return;
      }
      const s = Math.floor(diff / 1000);
      cells.d.textContent = Math.floor(s / 86400);
      cells.h.textContent = pad(Math.floor(s % 86400 / 3600));
      cells.m.textContent = pad(Math.floor(s % 3600 / 60));
      cells.s.textContent = pad(s % 60);
      setTimeout(tick, 1000);
    })();
  }

  /* ---------- 7. Лайтбокс ---------- */
  const lb      = $('#lb');
  const lbImg   = $('#lbImg');
  const lbCount = $('#lbCount');
  let group = [], idx = 0;

  function openLb(items, start) {
    group = items; idx = start;
    show();
    lb.classList.add('is-open');
    document.body.classList.add('is-locked');
  }
  function show() {
    const it = group[idx];
    lbImg.src = it.getAttribute('data-full');
    lbImg.alt = it.getAttribute('data-cap') || '';
    lbCount.textContent = (idx + 1) + ' / ' + group.length;
    // предзагрузка соседних
    [idx + 1, idx - 1].forEach(function (n) {
      const el = group[(n + group.length) % group.length];
      if (el) { const p = new Image(); p.src = el.getAttribute('data-full'); }
    });
  }
  function move(step) {
    if (!group.length) return;
    idx = (idx + step + group.length) % group.length;
    show();
  }
  function closeLb() {
    lb.classList.remove('is-open');
    document.body.classList.remove('is-locked');
    setTimeout(function () { if (!lb.classList.contains('is-open')) lbImg.src = ''; }, 400);
  }

  $$('.gal').forEach(function (gal) {
    const items = $$('.gal__i', gal);
    items.forEach(function (it, n) {
      it.setAttribute('tabindex', '0');
      it.setAttribute('role', 'button');
      it.addEventListener('click', function () { openLb(items, n); });
      it.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(items, n); }
      });
    });
  });

  if (lb) {
    $('#lbX').addEventListener('click', closeLb);
    $('#lbPrev').addEventListener('click', function (e) { e.stopPropagation(); move(-1); });
    $('#lbNext').addEventListener('click', function (e) { e.stopPropagation(); move(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target === lbImg) closeLb(); });

    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape')     closeLb();
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft')  move(-1);
    });

    // свайп
    let x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) move(dx < 0 ? 1 : -1);
      x0 = null;
    }, { passive: true });
  }

  /* ---------- 8. FAQ ---------- */
  $$('#faqList .q').forEach(function (q) {
    const btn = $('.q__btn', q);
    btn.addEventListener('click', function () {
      const open = q.classList.contains('is-open');
      $$('#faqList .q').forEach(function (o) {
        o.classList.remove('is-open');
        $('.q__btn', o).setAttribute('aria-expanded', 'false');
      });
      if (!open) {
        q.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- 9. Форма заявки ---------- */
  const form = $('#bookForm');
  if (form) {
    const phone = $('#f-phone');

    // мягкая маска российского номера
    phone.addEventListener('input', function () {
      let v = phone.value.replace(/\D/g, '');
      if (!v) { phone.value = ''; return; }
      if (v[0] === '8') v = '7' + v.slice(1);
      if (v[0] !== '7') v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 5) out += ') ' + v.slice(4, 7);
      if (v.length >= 8) out += '-' + v.slice(7, 9);
      if (v.length >= 10) out += '-' + v.slice(9, 11);
      phone.value = out;
    });
    phone.addEventListener('focus', function () {
      if (!phone.value) phone.value = '+7 (';
    });

    function bad(el, state) {
      el.closest('.field').classList.toggle('is-bad', state);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const name  = $('#f-name');
      const count = $('#f-count');
      const msg   = $('#f-msg');

      const nameOk  = name.value.trim().length >= 2;
      const digits  = phone.value.replace(/\D/g, '');
      const phoneOk = digits.length === 11;

      bad(name, !nameOk);
      bad(phone, !phoneOk);

      if (!nameOk) { name.focus(); return; }
      if (!phoneOk) { phone.focus(); return; }

      const text =
        'Заявка с сайта «Девичник by Viki & Poli»\n' +
        '───────────────\n' +
        'Имя: ' + name.value.trim() + '\n' +
        'Телефон: ' + phone.value + '\n' +
        'Состав: ' + count.value + '\n' +
        (msg.value.trim() ? 'Комментарий: ' + msg.value.trim() + '\n' : '') +
        '───────────────\n' +
        'Тур: 1–5 октября 2026, Cullinan Belek 5★, номер Family, 195 000 ₽/чел.';

      window.open(waBase + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

      const ok = $('#formOk');
      if (ok) ok.classList.add('is-on');
      form.reset();
    });
  }

})();
