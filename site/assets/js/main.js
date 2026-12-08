/* ==========================================================================
   Safeer — company site interactions
   No dependencies. Language switch, reveals, nav, sub-nav, FAQ, the
   consultation form, and the (currently dormant) price switcher.

   Arabic is the default and drives RTL. Every visible string lives in
   assets/js/content.js; this file only applies them.

     Safeer.setLang('en')            // switch language
     Safeer.getLang()                // 'ar' | 'en'
     Safeer.setCurrency('aed')       // only when the page has price cells
   ========================================================================== */
(function () {
  'use strict';

  var STR = window.SAFEER_STRINGS || {};
  var LANG_KEY = 'safeer-lang';
  var currentLang = 'ar';

  function applyLang(lang) {
    currentLang = (lang === 'en') ? 'en' : 'ar';
    var root = document.documentElement;
    root.setAttribute('lang', currentLang);
    root.setAttribute('dir', currentLang === 'en' ? 'ltr' : 'rtl');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var rec = STR[el.getAttribute('data-i18n')];
      if (!rec) return;
      el.textContent = rec[currentLang] != null ? rec[currentLang] : rec.ar;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var rec = STR[el.getAttribute('data-i18n-aria')];
      if (!rec) return;
      el.setAttribute('aria-label', rec[currentLang] != null ? rec[currentLang] : rec.ar);
    });

    /* each page carries data-page="services" (and so on); the matching
       meta.<page>.title / meta.<page>.desc keys give it its own head */
    var page = document.documentElement.getAttribute('data-page') || 'home';
    var t = STR['meta.' + page + '.title'] || STR['meta.title'];
    var d = STR['meta.' + page + '.desc'] || STR['meta.desc'];
    if (t) document.title = t[currentLang] || t.ar;
    var md = document.querySelector('meta[name="description"]');
    if (md && d) md.setAttribute('content', d[currentLang] || d.ar);

    document.querySelectorAll('.lang__btn').forEach(function (b) {
      var on = b.getAttribute('data-lang') === currentLang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    /* an open FAQ answer is re-measured, and a visible form message re-translated,
       so a language switch never leaves clipped text or a stale sentence behind */
    document.querySelectorAll('.faq__item.is-open .faq__a').forEach(function (a) {
      a.style.height = 'auto';
    });
    var status = document.querySelector('.form2__status');
    if (status && !status.hidden) {
      var sent = STR['contact.sent'];
      status.textContent = sent ? (sent[currentLang] || sent.ar) : '';
    }

    try { localStorage.setItem(LANG_KEY, currentLang); } catch (e) {}
    applyCurrency(activeCur);
  }

  /* ============================================================
     Price switcher — dormant until a page carries prices.
     A page that shows prices defines window.SAFEER_PRICES:

       window.SAFEER_PRICES = {
         currencies: { sar: { mark:'ر.س', markEn:'SAR', pay:'gulf' }, … },
         items: { sku1: { sar: { online: 0, inperson: 0 }, … }, … },
         default: 'sar'
       };

     …and marks cells with data-item="sku1" data-format="online".
     With no prices on the page the whole block is a no-op.
     ============================================================ */
  var PRICES = window.SAFEER_PRICES || null;
  var CUR_KEY = 'safeer-cur';
  var activeCur = (PRICES && PRICES.default) || 'sar';

  /* a currency is offered whenever it exists in the table: an item may still
     have no published price in it, and the page then says so in words */
  function availableCurrencies() {
    if (!PRICES) return [];
    return Object.keys(PRICES.currencies);
  }

  function applyCurrency(code) {
    if (!PRICES || !document.querySelector('[data-cur-set]')) return;
    var list = availableCurrencies();
    if (!list.length) return;
    if (list.indexOf(code) === -1) code = list.indexOf(activeCur) !== -1 ? activeCur : list[0];
    activeCur = code;
    var cur = PRICES.currencies[code];
    if (!cur) return;
    var mark = currentLang === 'en' ? (cur.markEn || cur.mark) : cur.mark;
    document.querySelectorAll('[data-cur]').forEach(function (el) { el.textContent = mark; });
    var tbc = STR['price.tbc'];
    document.querySelectorAll('[data-item]').forEach(function (el) {
      var rec = PRICES.items[el.getAttribute('data-item')];
      var fmt = el.getAttribute('data-format');
      var cell = rec && rec[code] ? rec[code][fmt] : null;
      var priced = typeof cell === 'number';
      el.textContent = priced
        ? cell.toLocaleString('en-US')
        : (tbc ? (tbc[currentLang] || tbc.ar) : '');
      if (el.parentElement) el.parentElement.classList.toggle('is-tbc', !priced);
    });
    document.querySelectorAll('[data-pay]').forEach(function (el) {
      el.classList.toggle('is-off', el.getAttribute('data-pay') !== cur.pay);
    });
    document.querySelectorAll('.cur-btn').forEach(function (b) {
      var c = b.getAttribute('data-cur-set');
      var on = c === code;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.classList.toggle('is-off', list.indexOf(c) === -1);
    });
    try { localStorage.setItem(CUR_KEY, code); } catch (e) {}
  }

  window.Safeer = window.Safeer || {};
  window.Safeer.setCurrency = applyCurrency;
  window.Safeer.getCurrency = function () { return activeCur; };

  (function initCurrency() {
    if (!PRICES) return;
    var q = new URLSearchParams(location.search).get('cur');
    var saved = null;
    try { saved = localStorage.getItem(CUR_KEY); } catch (e) {}
    var list = availableCurrencies();
    var initial = (q && list.indexOf(q) !== -1) ? q
      : (saved && list.indexOf(saved) !== -1) ? saved
      : (PRICES.default || list[0]);
    applyCurrency(initial);
    document.querySelectorAll('.cur-btn').forEach(function (b) {
      b.addEventListener('click', function () { applyCurrency(b.getAttribute('data-cur-set')); });
    });
  })();

  /* ---------- language: URL beats saved choice beats <html lang> ---------- */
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
    window.Safeer.setLang = applyLang;
    window.Safeer.getLang = function () { return currentLang; };
  })();

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll reveal ---------- */
  var revealables = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach(function (el) { ro.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  if (burger && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('is-open', open);
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('menu-open', open);
    };
    burger.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- nav: solid once the page scrolls under it ---------- */
  var navEl = document.getElementById('nav');
  if (navEl) {
    var onNavScroll = function () { navEl.classList.toggle('is-stuck', window.scrollY > 12); };
    onNavScroll();
    window.addEventListener('scroll', onNavScroll, { passive: true });
  }

  /* ---------- sub-nav: appears once the hero is behind you ---------- */
  var subnav = document.getElementById('subnav');
  var hero = document.querySelector('.hero2, .pagehead');
  if (subnav && hero) {
    var onScroll = function () {
      var past = window.scrollY > hero.offsetHeight * 0.6;
      subnav.classList.toggle('is-shown', past);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq__item').forEach(function (item) {
    var btn = item.querySelector('.faq__q');
    var ans = item.querySelector('.faq__a');
    if (!btn || !ans) return;
    btn.addEventListener('click', function () {
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ans.style.height = open ? ans.scrollHeight + 'px' : '0px';
      ans.style.maxHeight = ans.style.height;
    });
  });

  /* ---------- consultation form ----------
     Not wired to a backend yet. The form never claims the request was
     sent: it says plainly that it is not connected and points at the email. */
  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form2__status');
      if (!status) return;
      var rec = STR['contact.sent'];
      status.textContent = rec ? (rec[currentLang] || rec.ar) : '';
      status.hidden = false;
    });
  }

  /* ---------- training platform link (waiting for the real URL) ---------- */
  document.querySelectorAll('[data-training-link]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();
