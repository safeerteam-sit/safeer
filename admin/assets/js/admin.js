/* ==========================================================================
   Safeer — admin dashboard: payments settings
   --------------------------------------------------------------------------
   This page only reads and writes settings. It makes no network request, opens
   no gateway session and can never charge anything. Values are stored in this
   browser's localStorage under one key, so they survive a reload and stay on
   this device. Real keys belong on a server; the page says so in the UI.
   ========================================================================== */
(function () {
  'use strict';

  var STORE_KEY = 'safeer-admin-payments';

  var METHODS = [
    {
      id: 'card',
      name: 'بطاقة (Visa)',
      tag: 'دفع بالكارت عبر بوابة مصرية',
      hint: 'بيانات التاجر التي تعطيها البوابة. البوابة نفسها لم تُسمَّ بعد، فاسمها هنا خانة حرة تكتبها وقت الربط.',
      fields: [
        { k: 'gateway', label: 'اسم البوابة', type: 'text', ph: 'مثال: كاشير' },
        { k: 'merchant', label: 'معرّف التاجر (Merchant ID)', type: 'text', ph: 'MID-000000' },
        { k: 'apiKey', label: 'مفتاح الـAPI', type: 'password' },
        { k: 'secret', label: 'السر (Secret)', type: 'password' }
      ],
      needs: ['merchant', 'apiKey']
    },
    {
      id: 'instapay',
      name: 'إنستاباي',
      tag: 'تحويل فوري بين البنوك المصرية',
      hint: 'عنوان إنستاباي وبيانات التاجر. لا رقم بطاقة هنا ولا أي بيانات عميل.',
      fields: [
        { k: 'ipa', label: 'عنوان إنستاباي (IPA)', type: 'text', ph: 'name@instapay' },
        { k: 'merchant', label: 'معرّف التاجر', type: 'text', ph: 'MID-000000' },
        { k: 'apiKey', label: 'مفتاح الـAPI', type: 'password' },
        { k: 'secret', label: 'السر (Secret)', type: 'password' }
      ],
      needs: ['ipa', 'apiKey']
    },
    {
      id: 'vodafone',
      name: 'فودافون كاش',
      tag: 'محفظة موبايل',
      hint: 'رقم المحفظة التي تصل عليها المبالغ، وبيانات التاجر من فودافون.',
      fields: [
        { k: 'wallet', label: 'رقم المحفظة', type: 'text', ph: '01000000000' },
        { k: 'merchant', label: 'معرّف التاجر', type: 'text', ph: 'MID-000000' },
        { k: 'apiKey', label: 'مفتاح الـAPI', type: 'password' },
        { k: 'secret', label: 'السر (Secret)', type: 'password' }
      ],
      needs: ['wallet', 'apiKey']
    }
  ];

  var ENV_OPTIONS = [
    { v: 'sandbox', t: 'اختبار (Sandbox)' },
    { v: 'live', t: 'إنتاج (Live)' }
  ];

  var CHIP_OFF = 'غير مربوط — بانتظار مفاتيح الـAPI';
  var CHIP_READY = 'مُعدّ محليًا — التفعيل يحتاج سيرفر';

  /* ---------------- storage ---------------- */

  function readAll() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var data = raw ? JSON.parse(raw) : null;
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }

  function writeAll(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function isConfigured(record, method) {
    if (!record || !record.values) return false;
    return method.needs.every(function (k) {
      return String(record.values[k] || '').trim() !== '';
    });
  }

  function timeLabel(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + ' · ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ---------------- rendering ---------------- */

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function buildField(field, value) {
    var wrap = el('div', 'ad-field' + (field.wide ? ' ad-field--wide' : ''));
    var id = 'f-' + field.k + '-' + Math.random().toString(36).slice(2, 7);
    var label = el('label', null, field.label);
    label.setAttribute('for', id);
    wrap.appendChild(label);

    var box = el('div', 'ad-input');

    if (field.type === 'select') {
      var sel = document.createElement('select');
      sel.id = id;
      sel.setAttribute('data-field', field.k);
      ENV_OPTIONS.forEach(function (o) {
        var opt = document.createElement('option');
        opt.value = o.v;
        opt.textContent = o.t;
        if ((value || 'sandbox') === o.v) opt.selected = true;
        sel.appendChild(opt);
      });
      box.appendChild(sel);
    } else {
      var inp = document.createElement('input');
      inp.id = id;
      inp.type = field.type;
      inp.setAttribute('data-field', field.k);
      inp.autocomplete = 'off';
      inp.spellcheck = false;
      if (field.ph) inp.placeholder = field.ph;
      if (value) inp.value = value;
      box.appendChild(inp);

      if (field.type === 'password') {
        var rev = el('button', 'ad-reveal', 'إظهار');
        rev.type = 'button';
        rev.setAttribute('aria-label', 'إظهار أو إخفاء ' + field.label);
        rev.addEventListener('click', function () {
          var shown = inp.type === 'text';
          inp.type = shown ? 'password' : 'text';
          rev.textContent = shown ? 'إظهار' : 'إخفاء';
        });
        box.appendChild(rev);
      }
    }

    wrap.appendChild(box);
    if (field.note) wrap.appendChild(el('small', null, field.note));
    return wrap;
  }

  function buildCard(method, record) {
    var card = el('section', 'ad-card');
    card.id = 'm-' + method.id;

    var top = el('div', 'ad-card__top');
    var titleWrap = el('div');
    var name = el('h2', 'ad-card__name', method.name);
    var tag = el('span', 'ad-card__tag', method.tag);
    name.appendChild(tag);
    titleWrap.appendChild(name);
    top.appendChild(titleWrap);

    var chip = el('span', 'ad-chip ad-chip--off');
    chip.appendChild(el('i'));
    var chipText = el('span', null, CHIP_OFF);
    chip.appendChild(chipText);
    top.appendChild(chip);
    card.appendChild(top);

    card.appendChild(el('p', 'ad-card__hint', method.hint));

    var grid = el('div', 'ad-fields');
    method.fields.forEach(function (f) {
      var v = record && record.values ? record.values[f.k] : '';
      grid.appendChild(buildField(f, v));
    });
    grid.appendChild(buildField({ k: 'env', label: 'البيئة', type: 'select', wide: true }, record ? record.env : 'sandbox'));
    card.appendChild(grid);

    var liveWarn = el('p', 'ad-card__hint', 'البيئة إنتاج: لا تُدخل مفاتيح حقيقية في صفحة ثابتة. اتركها على الاختبار هنا، وضع مفاتيح الإنتاج على السيرفر.');
    liveWarn.hidden = !(record && record.env === 'live');
    liveWarn.style.color = 'var(--amber-tint)';
    card.appendChild(liveWarn);

    var foot = el('div', 'ad-card__foot');
    var save = el('button', 'ad-btn ad-btn--primary', 'حفظ');
    save.type = 'button';
    var reset = el('button', 'ad-btn ad-btn--ghost', 'مسح');
    reset.type = 'button';
    var note = el('span', 'ad-save-note', '');
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');
    foot.appendChild(save);
    foot.appendChild(reset);
    foot.appendChild(note);
    card.appendChild(foot);

    var noCharge = el('p', 'ad-card__hint', 'هذه الصفحة لا تتصل بأي بوابة ولا تُجري أي خصم: تقرأ وتكتب إعدادات فقط.');
    noCharge.style.margin = '10px 0 0';
    noCharge.style.fontSize = '12.5px';
    noCharge.style.color = 'var(--muted-2)';
    card.appendChild(noCharge);

    function paint(rec) {
      var ready = isConfigured(rec, method);
      chip.className = 'ad-chip ' + (ready ? 'ad-chip--ready' : 'ad-chip--off');
      chipText.textContent = ready ? CHIP_READY : CHIP_OFF;
      var stamp = rec && rec.savedAt ? timeLabel(rec.savedAt) : '';
      if (ready) {
        note.className = 'ad-save-note is-ok';
        note.textContent = 'محفوظ على هذا المتصفح · ' + stamp;
      } else if (rec && rec.savedAt) {
        note.className = 'ad-save-note';
        note.textContent = 'بعض الخانات ناقصة · آخر حفظ ' + stamp;
      } else {
        note.className = 'ad-save-note';
        note.textContent = 'لا توجد مفاتيح محفوظة';
      }
      var envSel = grid.querySelector('[data-field="env"]');
      liveWarn.hidden = !(envSel && envSel.value === 'live');
    }

    function collect() {
      var values = {};
      method.fields.forEach(function (f) {
        var input = grid.querySelector('[data-field="' + f.k + '"]');
        values[f.k] = input ? input.value.trim() : '';
      });
      var envSel = grid.querySelector('[data-field="env"]');
      return { values: values, env: envSel ? envSel.value : 'sandbox' };
    }

    save.addEventListener('click', function () {
      var all = readAll();
      var payload = collect();
      payload.savedAt = new Date().toISOString();
      all[method.id] = payload;
      var ok = writeAll(all);
      if (!ok) {
        note.className = 'ad-save-note';
        note.textContent = 'تعذّر الحفظ: المتصفح رفض التخزين المحلي.';
        return;
      }
      paint(payload);
    });

    reset.addEventListener('click', function () {
      var all = readAll();
      delete all[method.id];
      writeAll(all);
      method.fields.forEach(function (f) {
        var input = grid.querySelector('[data-field="' + f.k + '"]');
        if (input) {
          input.value = '';
          if (input.type === 'text' && f.type === 'password') {
            input.type = 'password';
            var rev = input.parentElement.querySelector('.ad-reveal');
            if (rev) rev.textContent = 'إظهار';
          }
        }
      });
      var envSel = grid.querySelector('[data-field="env"]');
      if (envSel) envSel.value = 'sandbox';
      paint(null);
    });

    var envSel = grid.querySelector('[data-field="env"]');
    if (envSel) {
      envSel.addEventListener('change', function () {
        liveWarn.hidden = envSel.value !== 'live';
      });
    }

    paint(record);
    return card;
  }

  function render() {
    var host = document.getElementById('methods');
    if (!host) return;
    var all = readAll();
    host.innerHTML = '';
    METHODS.forEach(function (m) {
      host.appendChild(buildCard(m, all[m.id] || null));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
