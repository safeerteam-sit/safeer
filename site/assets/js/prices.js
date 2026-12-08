/* ==========================================================================
   Safeer — training programme fees

   One fee per programme, per currency, typed in by hand. Nothing here is
   calculated from anything else: SAR is not EGP times a rate, AED is not SAR,
   and no cell reads another cell. The owner reviews every number and sets the
   final one; what is shown today is an estimate, and the page says so.

   Published by the company: 450 EGP (media programme), 9,000 EGP (AI in
   business management). The rest are estimates, marked as such on the page.

   To change a fee, edit the number in the currency it belongs to and leave the
   other two alone.

   Loaded by training/index.html only, before main.js.
   ========================================================================== */
window.SAFEER_PRICES = {
  default: 'egp',
  currencies: {
    egp: { mark: 'ج.م', markEn: 'EGP', pay: 'kashier' },
    sar: { mark: 'ر.س', markEn: 'SAR', pay: 'gulf' },
    aed: { mark: 'د.إ', markEn: 'AED', pay: 'gulf' }
  },
  items: {
    /* marketing programme — estimate */
    mkt:   { egp: { online: 3500, inperson: null }, sar: { online: 700, inperson: null }, aed: { online: 700, inperson: null } },
    /* AI media production — 450 EGP published, Gulf estimates */
    media: { egp: { online: 450, inperson: null },  sar: { online: 120, inperson: null }, aed: { online: 120, inperson: null } },
    /* past sessions — estimates */
    seo:   { egp: { online: 2500, inperson: null }, sar: { online: 500, inperson: null }, aed: { online: 500, inperson: null } },
    gfx:   { egp: { online: 2000, inperson: null }, sar: { online: 400, inperson: null }, aed: { online: 400, inperson: null } },
    web:   { egp: { online: 3000, inperson: null }, sar: { online: 600, inperson: null }, aed: { online: 600, inperson: null } },
    /* AI in business management — 9,000 EGP published, Gulf estimates */
    ai:    { egp: { online: 9000, inperson: 9000 },  sar: { online: 1800, inperson: 1800 }, aed: { online: 1800, inperson: 1800 } }
  }
};
