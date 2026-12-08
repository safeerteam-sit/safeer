/* ==========================================================================
   Safeer — theme switch
   Reads the two theme attributes from <html> (data-mode, data-palette) and
   lets a dashboard change them at runtime. All the actual colours live in
   assets/css/theme.css — this file only flips the switches.

     Safeer.setTheme({ mode: 'light' })                 // light surfaces
     Safeer.setTheme({ palette: 'emerald' })            // green accent family
     Safeer.setTheme({ mode: 'dark', palette: 'violet' })// back to default

   Precedence on load:  URL (?mode=light&palette=ocean)  >  saved choice
                        >  the attributes written on <html>.
   ========================================================================== */
(function () {
  var root = document.documentElement;
  var KEY = 'safeer-theme';
  var MODES = ['dark', 'light'];
  var PALETTES = ['violet', 'ocean', 'emerald', 'sunset'];

  function read() {
    return {
      mode: root.getAttribute('data-mode') || 'light',
      palette: root.getAttribute('data-palette') || 'violet'
    };
  }

  function apply(cfg) {
    var next = read();
    if (cfg && MODES.indexOf(cfg.mode) > -1) next.mode = cfg.mode;
    if (cfg && PALETTES.indexOf(cfg.palette) > -1) next.palette = cfg.palette;
    root.setAttribute('data-mode', next.mode);
    root.setAttribute('data-palette', next.palette);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var bg = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (bg) meta.setAttribute('content', bg);
    }
    return next;
  }

  // 1. URL parameters (handy when reviewing the design)
  var q = new URLSearchParams(location.search);
  apply({ mode: q.get('mode'), palette: q.get('palette') });

  // 2. A choice saved earlier
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved) apply(saved);
  } catch (e) {}

  window.Safeer = window.Safeer || {};
  window.Safeer.getTheme = read;
  window.Safeer.setTheme = function (cfg) {
    var next = apply(cfg);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) {}
    return next;
  };
})();
