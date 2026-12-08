# Safeer — courses landing page

Static landing page for **شركة سفير للتسويق والتدريب** (Safeer for Marketing & Training).
Arabic RTL by default with a full English version, dark by default with a light theme and four
accent palettes. No build step, no framework, no external requests: fonts, icons and images are
all local, so the folder runs anywhere as-is.

---

## Repository layout

```
safeer/
├─ README.md
├─ site/                     the public landing page
│  ├─ index.html             all page content
│  └─ assets/
│     ├─ css/
│     │  ├─ theme.css        every colour, radius, shadow and font — the only file to edit
│     │  │                    for theme, palette or type. Light/dark + 4 palettes.
│     │  └─ style.css        layout, components, motion, responsive rules (no hardcoded colours)
│     ├─ js/
│     │  ├─ content.js       every piece of on-page copy, Arabic + English, in one object
│     │  ├─ theme.js         theme switch: reads/writes data-mode + data-palette
│     │  └─ main.js          language switch, currency switch and prices, hero story,
│     │                       sub-nav, countdown,
│     │                       filters, FAQ, modal
│     ├─ fonts/              Cairo · IBM Plex Sans Arabic · Plus Jakarta Sans · JetBrains Mono
│     └─ img/                logo files + favicon
└─ admin/                    reserved for the admin dashboard (not built yet)
   └─ README.md
```

Nothing else sits at the repository root. The site has its own folder and its own `index.html`,
so a second app can be added beside it without touching the site.

### Where the admin dashboard goes

`admin/` — a self-contained app with its own `index.html` (or its own build output). It must not
import anything from `site/`; shared code, if it ever exists, belongs in a third folder such as
`shared/`. Keep the two apps independently deployable: `site/` is the public page, `admin/` is
internal and should be protected at the host level (it must never be published at the same public
path as the site).

### Publishing (GitHub Pages)

The public page lives in `site/`, not at the root, so pick one of these when you publish:

- **Actions** (recommended): a workflow that uploads `site/` as the Pages artifact. Works with the
  admin folder present and keeps the root clean.
- **Branch folder**: rename `site/` to `docs/` and choose *Settings → Pages → Deploy from branch →
  main /docs*.

Either way the admin app is deployed separately.

## Preview locally

Webfonts are blocked when a page is opened straight from disk (`file://`), so serve the folder:

```bash
cd site
python3 -m http.server 8000
# open http://localhost:8000
```

## Language, theme and palette

Both are switches on the `<html>` element, so a dashboard can set them without touching the page:

```html
<html lang="ar" dir="rtl" data-mode="dark" data-palette="violet">
```

| Switch | Values | Default |
| --- | --- | --- |
| `lang` + `dir` | `ar` / `rtl`, `en` / `ltr` | Arabic, RTL |
| `data-mode` | `dark`, `light` | `dark` |
| `data-palette` | `violet`, `ocean`, `emerald`, `sunset` | `violet` |

### Colours and type live in one file

`site/assets/css/theme.css` holds every token: the nine accent colours, the surface scale
(`--bg`, `--s-0 … --s-3`, `--s-deep`, `--s-tint-1/2`), type colours (`--ink`, `--muted`), hairlines,
scrims, gradients, radii, shadows and font stacks. `style.css` never hardcodes a colour; it only
uses `var(--…)`. To restyle the site, edit tokens — not components.

- **Light mode** is one block, `[data-mode="light"]`, that overrides those tokens. Nothing else.
- **A palette** is one block, `[data-palette="ocean"]` for example, that swaps the nine accent
  values. Every tint, border and gradient on the page is mixed from them, so a new palette is a
  copy-paste with nine new colours.
- **Video surfaces stay dark in both modes** (`--media-1/2/3`, `--media-scrim`, `--media-ink`): the
  hero poster, course thumbnails, showreel and player modal keep the brand artwork legible on a
  white page. The closing CTA gets a deeper wash in light mode (`--cta-surface`) so white type holds.

From the console or a dashboard:

```js
Safeer.setTheme({ mode: 'light' });                    // light surfaces
Safeer.setTheme({ palette: 'emerald' });               // green accent family
Safeer.setTheme({ mode: 'dark', palette: 'violet' });  // back to the default
Safeer.getTheme();                                     // { mode: '…', palette: '…' }
```

The choice is remembered in `localStorage` under `safeer-theme`, and can be forced for a review
link with `?mode=light&palette=ocean`. Load order: URL, then saved choice, then the attributes on
`<html>`.

### Copy lives in one file

`site/assets/js/content.js` is a single object, `window.SAFEER_STRINGS`, holding every string on
the page as `{ ar: '…', en: '…' }`, grouped by section with the same keys the markup uses
(`hero.6`, `course.12`, `faq.3`…). Elements carry `data-i18n="key"`; accessible labels carry
`data-i18n-aria="key"`. To change a sentence, edit it there once and it changes in both languages.

- The Arabic is the original. **The English is written for a Gulf business audience**, not
  translated word for word — same claims, natural English phrasing.
- The switcher in the nav (`.lang__btn[data-lang]`) sets it. Programmatically: `Safeer.setLang('en')`,
  `Safeer.getLang()`. Remembered in `localStorage` under `safeer-lang`, overridable with `?lang=en`.
- Adding a third language means adding one more key to each string object and one more button.
  Nothing in the CSS needs to change: `html[lang="en"]` already handles the Latin type and the
  mirrored arrows.

### What the dashboard has to do

1. Read `Safeer.getTheme()` / `Safeer.getLang()` / `Safeer.getCurrency()`, show them as the current
   settings.
2. Write the choice with `Safeer.setTheme({ mode, palette })` / `Safeer.setLang(lang)` /
   `Safeer.setCurrency('aed')`, or set `data-mode` / `data-palette` / `lang` + `dir` on `<html>`
   directly.
3. If the dashboard has its own login or settings store, that is the place to persist the values;
   the page keeps its own copy in `localStorage` so a static host works without a backend.

## Currencies and prices

Every price lives in one object at the top of `site/assets/js/main.js`. Each course carries its own
number per currency and per format, typed in by hand. Nothing is converted:

```js
var CURRENCIES = {
  sar: { label: 'السعودية', mark: 'ر.س', markEn: 'SAR', pay: 'gulf' },
  aed: { label: 'الإمارات', mark: 'د.إ', markEn: 'AED', pay: 'gulf' },
  egp: { label: 'مصر',     mark: 'ج.م', markEn: 'EGP', pay: 'egp'  }
};

var COURSES = {
  c1: { sar: { online: 3800, inperson: 4900 },
        aed: { online: 3650, inperson: 4750 },
        egp: { online: 48000, inperson: 62000 } },
  /* … c2 … c6, in the order the courses appear in the pricing table */
};
```

- **The visitor picks the currency.** The three buttons in the pricing section head set it, and
  `?cur=sar|aed|egp` in the URL does the same. The choice is kept in `localStorage`; the URL wins
  over the stored choice, which wins over the default (`sar`). From a dashboard:
  `Safeer.setCurrency('aed')` and `Safeer.getCurrency()`.
- **Each market keeps its own numbers.** The line under the switcher says it out loud:
  «الأسعار محدّدة لكل سوق بعملته — وليست تحويلًا بين العملات.» Do not derive one currency from
  another, and do not let a rate decide a price.
- **The markup holds no numbers.** Each price cell is `data-course="c1…c6"` plus
  `data-format="online|inperson"`, and every currency mark sits in an element with `data-cur`.
  Editing `COURSES` is the whole job.
- **A currency that is missing hides itself.** `availableCurrencies()` offers a currency only when
  every course has both prices in it. Delete `aed` from one course and AED drops out of the
  switcher, with the page falling back to SAR, instead of showing a gap or a guess.
- **Payment methods follow the currency.** Each method in the payment row carries
  `data-pay="gulf"` or `data-pay="egp"`. SAR and AED show card (Visa/Mastercard) and bank transfer;
  EGP shows InstaPay and Vodafone Cash. No mada and no Saudi wallet until the company has a Saudi
  entity, and no Egyptian rail on the Gulf views.
- **One gateway, Egyptian.** Payments run through Kashier with international Visa enabled: a Gulf
  buyer pays by card and their own bank does the conversion. There is no second gateway, no XPay,
  and no SAR or AED settlement to describe anywhere on the page. Do not add one without a new
  decision.
- **The mobile action bar's "from" price** is not stored. It reads the cheapest online price of the
  active currency, so it cannot disagree with the table.
- **The section copy is currency-neutral on purpose.** The intro line does not name a currency, so
  switching currency never leaves a stale sentence behind.
- **These are the agreed figures, not demo data.** The three lists were supplied as the real price
  list: one number per course, format and currency, hand-set. The «أسعار تجريبية — تُحدَّد قبل
  الإطلاق» tag next to the pricing heading stays only until the client confirms the launch, then it
  comes out of the markup (`.demo-tag` in `site/index.html`) and `pricing.3` in `content.js`.

To add a market: add the code to `CURRENCIES` (mark, English mark, payment group), give every course
both prices in it, and add a `<button class="cur-btn" data-cur-set="<code>">` to the switcher. The
button hides itself automatically while any course is missing that currency.

## The countdown

`#countdown` reads a `data-deadline` attribute (ISO date). It is set to the launch date:

```html
<div class="count mono" id="countdown" data-deadline="2027-01-01T00:00:00">
```

It counts to the start of the first cohort. When it passes, the digits and the label above them are
replaced by one line ("the first cohort has started — register interest for the next one"), every
"book your seat" button in the table becomes "register interest for the next cohort", the mobile bar
button changes with them, and the timer stops. All of those strings live in `assets/js/content.js`
(`pricing.cdLabel`, `countdown.closed`, `pricing.cta` / `pricing.ctaClosed`), so the closed state
follows the language switch in either direction. With no attribute at all it falls back to counting
to the first day of next month, which is only useful for a demo.

## Page structure

1. **Hero** — a three-scene scroll story on desktop (sticky stage, scene 1 brand hook, scene 2
   "built for decision makers", scene 3 "one programme, one standard"), with progress bar, scene
   dots and a **تخطَّ المقدمة** skip control. Below 1081px and under `prefers-reduced-motion` it
   collapses to a single static screen.
2. **Quick facts** — four-item strip under the hero.
3. **Tools ticker** — marquee of the tools named in the curriculum.
4. **Why Safeer** (01) — three cards.
5. **Tracks** (02) — the three programmes.
6. **Courses** (03) — six cards, filterable, each carrying its track's accent colour and a mono index.
7. **Showreel** — video preview panel.
8. **Pricing** (04) — one table, one row per course, with the online price and the in-person price
   in their own columns and a booking button on each row. There is no bundle and no subscription:
   every course is sold on its own. Above the table sit the sample-price tag, the currency switcher
   and the "prices are set per market" note; the countdown sits with the section heading, not inside
   a plan. Under 760px the table becomes one block per course with the two prices side by side under
   the course name, and the switcher sits full width under the heading. The payment row closes the
   section and follows the chosen currency.
9. **Certificate** (05), **FAQ** (06), **closing call to action**, **footer**.
10. **Sticky section bar** appears once the hero is behind you (desktop) and a **fixed action bar**
    with the starting price rides at the bottom on mobile.

## The logo

Both files came from the official artwork supplied on 2026-12-08:

- `site/assets/img/logo-mark.png` — the symbol on its own, transparent background, trimmed and
  downscaled to 480px wide (source: `image-aeca0fab.png`, which already shipped transparent).
- `site/assets/img/logo-lockup-reverse.png` — the full lockup (symbol + «سفير للتسويق والتدريب» +
  SAFEER for Marketing & Training) with the wordmark recoloured white so it reads on the dark
  footer (source: `image-638176b9.jpg`, background cut out, type reversed).
- `site/assets/img/logo-lockup-dark.png` — same lockup with the original dark type, for light
  surfaces. Not used on the page yet.

| File | Where |
| --- | --- |
| `logo-mark.png` | nav, hero video poster, certificate card (corner + watermark), video modal, course-card watermark (`style.css` → `.course__poster::after`) |
| `logo-lockup-reverse.png` | footer brand block |
| `favicon.png` | browser tab |

The nav pairs the symbol with typeset brand text rather than the full lockup: the official lockup
stacks the wordmark under the symbol, so at nav height its type would be about 8px tall.

To swap in a new version, overwrite these files keeping the names and proportions. If the artwork
arrives as SVG, save it as `logo-mark.svg`, update the `src` references and the `url()` in
`style.css`.

## Placeholder content to replace before publishing

Everything below is sample content, not company data:

- **Course names** were written for this build (three tracks, two courses each), as were the hours,
  lecture counts and levels.
- **Payment methods**: card (Visa/Mastercard) and bank transfer on the SAR and AED views, InstaPay
  and Vodafone Cash on the EGP view, with the line «تُعرض طرق الدفع المتاحة لك عند إتمام الحجز».
  Nothing is wired to a gateway yet — the buttons scroll to the contact section. The gateway is
  Kashier, Egyptian entity, international Visa on.
- **The countdown** is set to 1 January 2027, the start of the first cohort, and switches to the
  "cohort has started" line after it (see *The countdown*).
- **The certificate** is a design mock: sample wording, placeholder name and course fields, and a
  decorative QR pattern that does not resolve.
- **Video previews**: every play button opens a modal with a demo player state. No video file is
  embedded; drop real files in and swap the modal screen for a `<video>` element.
- **Contact details**: `safeer.team@gmail.com`, the Cairo office address, Saturday–Thursday
  10–6 hours, and the Saudi/UAE presence line in the footer.

## Brand

| Token | Value |
| --- | --- |
| Electric Violet | `#7C3AED` |
| Neon Sunset | `#FF6B00` |
| Deep Burnt | `#EA580C` |
| Magenta (gradient end) | `#C026D3` |
| Obsidian Carbon | `#0B0E14` |
| Gradient | violet → magenta → orange |
| Arabic headlines | Cairo 700–900 |
| Arabic body | IBM Plex Sans Arabic 300–600 |
| Latin / numerals | Plus Jakarta Sans 400–800 |
| Indexes, prices, codes | JetBrains Mono 500–700 |

The dark theme is the brand manual's preferred application for the courses platform, so it stays
the default (`data-mode="dark"`); the light theme and the three extra palettes are there for
campaign variants and for the dashboard to offer. Body copy is written in contemporary standard
Arabic for a Gulf audience, with English written to match rather than translated line by line.

## Motion and accessibility

- The hero scroll story, reveals and card hover effects are all CSS + `IntersectionObserver`;
  there is no animation library.
- `prefers-reduced-motion` disables the scroll story, the reveals and every transition.
- The skip control, FAQ buttons, filter chips and the video modal are keyboard operable; Escape
  closes the menu and the modal.
- Contrast was checked in both themes, including the light theme: type, chips, the ticket
  countdown chips, the certificate QR and the closing CTA all pass on white as well as on Obsidian.
- The nav drops the English strapline under 560px so the wordmark, the language switcher and the
  menu button stay on one line at 390px and 360px.
- Focus rings use the brand orange.
