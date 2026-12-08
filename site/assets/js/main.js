/* Safeer courses landing — interactions
   No dependencies. Per-currency prices, hero scroll story, sub-nav, countdown,
   reveals, filters, FAQ, video modal. */
(function () {
  'use strict';

  /* ============================================================
     -1. Language
     Arabic is the default and drives the RTL layout. English switches
     the document to LTR. Every string lives in assets/js/content.js —
     this block only applies them. A dashboard can call
     Safeer.setLang('en') at any time.
     ============================================================ */
  var STR = window.SAFEER_STRINGS || {};
  var LANG_KEY = 'safeer-lang';
  var META = {
    ar: {
      title: 'سفير للتسويق والتدريب — مسارات في التسويق والمبيعات والذكاء الاصطناعي وإدارة الأعمال',
      desc: 'برنامج تدريبي عملي من شركة سفير للتسويق والتدريب: مسارات في التسويق والمبيعات للإدارة العليا، والذكاء الاصطناعي وإدارة الأعمال، والذكاء الاصطناعي في التسويق والسوشيال ميديا. تقديم أونلاين للمتدربين في السعودية والإمارات ومصر.'
    },
    en: {
      title: 'Safeer Marketing & Training — marketing, sales, AI and business programmes',
      desc: 'A hands-on training programme from Safeer Marketing & Training: tracks in marketing and sales for senior management, AI and business management, and AI in marketing and social media. Delivered online for trainees in Saudi Arabia, the UAE and Egypt.'
    }
  };
  var currentLang = 'ar';

  function applyLang(lang) {
    currentLang = (lang === 'en') ? 'en' : 'ar';
    var root = document.documentElement;
    root.setAttribute('lang', currentLang);
    root.setAttribute('dir', currentLang === 'en' ? 'ltr' : 'rtl');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var rec = STR[el.getAttribute('data-i18n')];
      if (!rec) return;
      var v = rec[currentLang] != null ? rec[currentLang] : rec.ar;
      el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var rec = STR[el.getAttribute('data-i18n-aria')];
      if (!rec) return;
      el.setAttribute('aria-label', rec[currentLang] != null ? rec[currentLang] : rec.ar);
    });

    var m = META[currentLang];
    if (m) {
      document.title = m.title;
      var d = document.querySelector('meta[name="description"]');
      if (d) d.setAttribute('content', m.desc);
    }
    document.querySelectorAll('.lang__btn').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-lang') === currentLang);
    });
    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    applyCurrency(activeCur);
  }


  /* ============================================================
     0. Currency
     Every price is set by hand, per course, per currency. Nothing is
     converted: the EGP number is not the SAR number times a rate, and
     the two do not move together. A currency appears in the switcher
     only when every course is priced in it, so the table can never
     show a gap or a guess.

     To add a currency: add it to CURRENCIES, then add its prices to
     every course in COURSES. To change a price: change the number here.
     That object is the only place a price lives.
     ============================================================ */
  var CURRENCIES = {
    sar: { label: 'السعودية', mark: 'ر.س', markEn: 'SAR', pay: 'gulf' },
    aed: { label: 'الإمارات', mark: 'د.إ', markEn: 'AED', pay: 'gulf' },
    egp: { label: 'مصر',     mark: 'ج.م', markEn: 'EGP', pay: 'egp'  }
  };
  var CUR_KEY = 'safeer-cur';
  var DEFAULT_CUR = 'sar';

  /* one price per course, per format, per currency, set by hand.
     online = the online price, inperson = the in-person price. This is
     the only place a price is stored. */
  var COURSES = {
    c1: { sar: { online: 3600, inperson: 5400 }, aed: { online: 2520, inperson: 3360 }, egp: { online: 14400, inperson: 20000 } },
    c2: { sar: { online: 2700, inperson: 4050 }, aed: { online: 1890, inperson: 2520 }, egp: { online: 10800, inperson: 15000 } },
    c3: { sar: { online: 2600, inperson: 3900 }, aed: { online: 1820, inperson: 2430 }, egp: { online:  9600, inperson: 13500 } },
    c4: { sar: { online: 3200, inperson: 4800 }, aed: { online: 2240, inperson: 3000 }, egp: { online: 12000, inperson: 16800 } },
    c5: { sar: { online: 1700, inperson: 2550 }, aed: { online: 1260, inperson: 1680 }, egp: { online:  7200, inperson: 10000 } },
    c6: { sar: { online: 2700, inperson: 4050 }, aed: { online: 1890, inperson: 2520 }, egp: { online: 10800, inperson: 15000 } }
  };

  var activeCur = DEFAULT_CUR;

  /* a currency is offered only when every course carries both prices in it */
  function availableCurrencies() {
    return Object.keys(CURRENCIES).filter(function (code) {
      return Object.keys(COURSES).every(function (id) {
        var c = COURSES[id][code];
        return c && typeof c.online === 'number' && typeof c.inperson === 'number';
      });
    });
  }

  function applyCurrency(code) {
    var list = availableCurrencies();
    if (list.indexOf(code) === -1) {
      code = list.indexOf(DEFAULT_CUR) !== -1 ? DEFAULT_CUR : list[0];
    }
    activeCur = code;
    var cur = CURRENCIES[code];
    if (!cur) return;

    var mark = currentLang === 'en' ? cur.markEn : cur.mark;
    document.querySelectorAll('[data-cur]').forEach(function (el) { el.textContent = mark; });

    document.querySelectorAll('[data-course]').forEach(function (el) {
      var rec = COURSES[el.getAttribute('data-course')];
      var fmt = el.getAttribute('data-format');
      if (!rec || !rec[code] || typeof rec[code][fmt] !== 'number') return;
      el.textContent = rec[code][fmt].toLocaleString('en-US');
    });

    /* the mobile bar shows the cheapest online price of the active currency */
    var online = Object.keys(COURSES)
      .map(function (id) { return COURSES[id][code] && COURSES[id][code].online; })
      .filter(function (v) { return typeof v === 'number'; });
    var fromEl = document.querySelector('[data-price="from"]');
    if (fromEl && online.length) {
      fromEl.textContent = Math.min.apply(null, online).toLocaleString('en-US');
    }

    /* the payment row follows the market */
    document.querySelectorAll('[data-pay]').forEach(function (el) {
      el.classList.toggle('is-off', el.getAttribute('data-pay') !== cur.pay);
    });

    /* the switcher itself */
    document.querySelectorAll('.cur-btn').forEach(function (b) {
      var code2 = b.getAttribute('data-cur-set');
      var on = code2 === code;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-off', list.indexOf(code2) === -1);
    });

    try { localStorage.setItem(CUR_KEY, code); } catch (e) {}
  }

  window.Safeer = window.Safeer || {};
  window.Safeer.setCurrency = applyCurrency;
  window.Safeer.getCurrency = function () { return activeCur; };

  /* URL beats the saved choice, which beats the default */
  (function () {
    var q = new URLSearchParams(location.search).get('cur');
    var saved = null;
    try { saved = localStorage.getItem(CUR_KEY); } catch (e) {}
    var list = availableCurrencies();
    var initial = (q && list.indexOf(q) !== -1) ? q
      : (saved && list.indexOf(saved) !== -1) ? saved
      : DEFAULT_CUR;
    applyCurrency(initial);
    document.querySelectorAll('.cur-btn').forEach(function (b) {
      b.addEventListener('click', function () { applyCurrency(b.getAttribute('data-cur-set')); });
    });
  })();

  /* start in the saved or requested language, then wire the switcher */
  (function () {
    var q = new URLSearchParams(location.search).get('lang');
    var saved = null;
    try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}
    var initial = (q === 'en' || q === 'ar') ? q
      : (saved === 'en' || saved === 'ar') ? saved
      : (document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'ar');
    applyLang(initial);
    document.querySelectorAll('.lang__btn').forEach(function (b) {
      b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang')); });
    });
    window.Safeer = window.Safeer || {};
    window.Safeer.setLang = applyLang;
    window.Safeer.getLang = function () { return currentLang; };
  })();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wide = window.matchMedia('(min-width: 1081px)');

  /* ---------- 1. Scroll reveal ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- 2. Nav, sub-nav and mobile action bar ---------- */
  var nav = document.getElementById('nav');
  var subnav = document.getElementById('subnav');
  var ctaBar = document.getElementById('ctaBar');
  var track = document.getElementById('heroTrack');

  var heroBottom = function () {
    return track.offsetTop + track.offsetHeight - window.innerHeight - 40;
  };

  var onScroll = function () {
    var y = window.scrollY;
    nav.classList.toggle('is-stuck', y > 24);
    if (subnav) subnav.classList.toggle('is-shown', y > heroBottom());
    if (ctaBar) ctaBar.classList.toggle('is-shown', y > 420 && !document.body.classList.contains('menu-open'));
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* active section in both bars */
  var spyLinks = Array.prototype.slice.call(document.querySelectorAll('.subnav__link, .nav__links a'));
  var spySections = ['paths', 'courses', 'pricing', 'certificate', 'faq']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        spyLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 3. Mobile menu ---------- */
  var burger = document.getElementById('burger');
  var mobileMenu = document.getElementById('mobileMenu');
  var setMenu = function (open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
    if (ctaBar) ctaBar.classList.toggle('is-shown', !open && window.scrollY > 420);
  };
  burger.addEventListener('click', function () {
    setMenu(!document.body.classList.contains('menu-open'));
  });
  mobileMenu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setMenu(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) setMenu(false);
  });

  /* ---------- 4. Pointer spotlight on cards ---------- */
  document.querySelectorAll('.card').forEach(function (card) {
    card.addEventListener('pointermove', function (ev) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
      card.style.setProperty('--my', (ev.clientY - r.top) + 'px');
    });
  });

  /* ---------- 5. Hero scroll story (desktop only) ---------- */
  var scenes = Array.prototype.slice.call(document.querySelectorAll('.scene'));
  var arts = Array.prototype.slice.call(document.querySelectorAll('.hero__art'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero__dot'));
  var prog = document.getElementById('heroProg');
  var current = 0;

  var setScene = function (i) {
    if (i === current) return;
    current = i;
    scenes.forEach(function (el, n) { el.classList.toggle('is-on', n === i); });
    arts.forEach(function (el, n) { el.classList.toggle('is-on', n === i); });
    dots.forEach(function (el, n) { el.classList.toggle('is-on', n === i); });
  };

  var onHeroScroll = function () {
    if (!wide.matches || reduce) return;
    var total = track.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    var p = Math.min(1, Math.max(0, -track.getBoundingClientRect().top / total));
    setScene(Math.min(2, Math.floor(p * 3)));
    if (prog) prog.style.width = (p * 100).toFixed(1) + '%';
  };
  window.addEventListener('scroll', onHeroScroll, { passive: true });
  window.addEventListener('resize', onHeroScroll);
  onHeroScroll();

  var heroSkip = document.getElementById('heroSkip');
  if (heroSkip) {
    heroSkip.addEventListener('click', function () {
      /* land on the facts strip, clear of the header and the section bar */
      var facts = document.querySelector('.facts');
      var top = (facts ? facts.offsetTop : track.offsetTop + track.offsetHeight) - 118;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    });
  }
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () {
      var total = track.offsetHeight - window.innerHeight;
      window.scrollTo({ top: track.offsetTop + (total * i) / 3 + 6, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* ---------- 6. Course filter ---------- */
  var chips = document.querySelectorAll('.chip');
  var courses = document.querySelectorAll('.course');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      chips.forEach(function (c) { c.classList.remove('is-on'); });
      chip.classList.add('is-on');
      var f = chip.dataset.filter;
      courses.forEach(function (card) {
        var show = f === 'all' || card.dataset.path === f;
        card.classList.toggle('is-hidden', !show);
        if (show) {
          card.classList.remove('in');
          void card.offsetWidth;
          card.classList.add('in');
        }
      });
    });
  });

  /* ---------- 7. FAQ accordion ---------- */
  document.querySelectorAll('.faq__item').forEach(function (item) {
    var q = item.querySelector('.faq__q');
    var a = item.querySelector('.faq__a');
    q.addEventListener('click', function () {
      var open = item.classList.contains('is-open');
      document.querySelectorAll('.faq__item.is-open').forEach(function (other) {
        other.classList.remove('is-open');
        other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
        other.querySelector('.faq__a').style.height = '0px';
      });
      if (!open) {
        item.classList.add('is-open');
        q.setAttribute('aria-expanded', 'true');
        a.style.height = a.scrollHeight + 'px';
      }
    });
  });

  /* ---------- 8. Video modal ---------- */
  var modal = document.getElementById('videoModal');
  var modalBox = modal.querySelector('.modal__box');
  var modalNote = document.getElementById('videoTitle');
  var modalPlay = document.getElementById('modalPlay');
  var lastFocus = null;

  var openModal = function (title) {
    lastFocus = document.activeElement;
    modalNote.textContent = title
      ? title + ' — معاينة تجريبية، مكان الفيديو الحقيقي.'
      : 'معاينة تجريبية — مكان الفيديو الحقيقي.';
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    modal.classList.remove('is-playing');
    modalBox.focus();
  };
  var closeModal = function () {
    modal.classList.remove('is-open', 'is-playing');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('[data-video]').forEach(function (btn) {
    btn.addEventListener('click', function () { openModal(btn.dataset.video); });
  });
  document.getElementById('videoClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });
  var ICON_PLAY = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>';
  var ICON_PAUSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M7 4h4v16H7zM13 4h4v16h-4z"/></svg>';
  modalPlay.addEventListener('click', function () {
    var playing = modal.classList.toggle('is-playing');
    modalPlay.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
    modalPlay.setAttribute('aria-label', playing ? 'إيقاف مؤقت' : 'تشغيل');
  });

  /* ---------- 9. Countdown ----------
     Reads data-deadline (ISO date) from #countdown. With no attribute
     it counts down to the first day of next month, so the demo always
     looks live. The deadline is set to the launch date; once it passes
     the digits are swapped for the "registration closed" line
     (countdown.closed in content.js) and the timer stops. */
  var cd = document.getElementById('countdown');
  if (cd) {
    var raw = cd.getAttribute('data-deadline');
    var deadline = raw ? new Date(raw) : null;
    if (!deadline || isNaN(deadline.getTime())) {
      var now = new Date();
      deadline = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
    }
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var box = cd.parentNode;   /* .ticket__count carries the closed state */
    var timer = null;
    var closed = false;
    var closeRegistration = function () {
      if (closed) return;
      closed = true;
      if (timer) clearInterval(timer);
      box.classList.add('is-closed');
      /* once the first cohort starts the row buttons stop inviting a booking */
      document.querySelectorAll('[data-i18n="pricing.cta"]').forEach(function (el) {
        el.setAttribute('data-i18n', 'pricing.ctaClosed');
      });
      if (window.Safeer && window.Safeer.setLang) window.Safeer.setLang(window.Safeer.getLang());
    };
    var tick = function () {
      var diff = deadline - new Date();
      if (diff <= 0) { closeRegistration(); return; }
      var s = Math.floor(diff / 1000);
      var parts = {
        d: Math.floor(s / 86400),
        h: Math.floor((s % 86400) / 3600),
        m: Math.floor((s % 3600) / 60),
        s: s % 60
      };
      Object.keys(parts).forEach(function (k) {
        var el = cd.querySelector('[data-cd="' + k + '"]');
        if (el) el.textContent = pad(parts[k]);
      });
    };
    tick();
    if (!closed) timer = setInterval(tick, 1000);
  }

  /* ---------- 10. Smooth anchors that clear both bars ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = (subnav && subnav.classList.contains('is-shown') && wide.matches) ? 128 : 76;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
})();
