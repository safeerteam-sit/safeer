# Safeer — company site

Static site for **شركة سفير للتسويق والتدريب** (Safeer Marketing & Training): a marketing and
institutional-development house, with training presented as one secondary offer that points at the
company's separate training platform.

Arabic is the default and drives the RTL layout; English is a full second version of every string.
No build step, no dependencies, no backend. Drop the folder on any static host.

```
safeer-repo/
├─ site/                     the public site
│  ├─ index.html             home
│  ├─ services/index.html    the two pillars in full (six marketing, three institutional)
│  ├─ work/index.html        figures, three sector cases, two quotes
│  ├─ training/index.html    the catalogue: three tracks, six programmes, fees, payment
│  ├─ about/index.html       the company, its facts, the founder
│  ├─ faq/index.html         six questions + a short contact card
│  ├─ contact/index.html     the consultation form and direct details
│  └─ assets/
│     ├─ css/
│     │  ├─ theme.css        every colour, radius, shadow and font — the only file to edit for theme
│     │  └─ style.css        layout, components, motion, responsive rules (no hardcoded colours)
│     ├─ js/
│     │  ├─ content.js       every piece of on-page copy, Arabic + English, in one object
│     │  ├─ prices.js        training fees: one hand-set number per currency (null = not published)
│     │  ├─ theme.js         theme switch: reads/writes data-mode + data-palette
│     │  └─ main.js          language switch, reveals, nav, sub-nav, FAQ, form, price switcher
│     ├─ fonts/              Cairo · IBM Plex Sans Arabic · Plus Jakarta Sans · JetBrains Mono
│     └─ img/                logo files + favicon
└─ admin/                    reserved for the admin dashboard (not built yet)
   └─ README.md
```

## The pages

Each page is a folder with its own `index.html`, so the URLs stay clean (`/services/`, `/work/`).
Every page carries the same header, footer and script tags; the nav marks the current page with
`class="is-active"` and `aria-current="page"`.

| Page | URL | What is on it |
| --- | --- | --- |
| Home | `/` | Hero, the two pillars as a summary with a chip row of all nine services, the method, the figures and two cases, the training section (programme, hours, fee, link to `/training/`) |
| Solutions | `/services/` | The two pillars in full: six marketing services, three institutional development services, a link to the method |
| Work | `/work/` | The figures band, three sector case cards, two anonymous quotes, both labelled as provisional |
| Training | `/training/` | The catalogue: a currency switch, the selling rules, three tracks and six programmes with their fees, the marketing syllabus in eleven points, the AI management programme in full (15 hours, five sessions, nine tools, the graduation project, the fee panel), the AI media programme in five points, payment, and who it is for |
| About | `/about/` | The company in two paragraphs, its facts (registration, office, markets, hours), the founder card, the two pillars with links |
| FAQ | `/faq/` | Six questions beside a short "still have questions" card |
| Contact | `/contact/` | The consultation form, email, phone, office address, working hours |

Paths: the home page links to `services/`, `work/`…; a subpage links to `../services/`, `../work/`…
and to `../index.html#method` for the section on the home page. Keep that pattern when adding a page.

**Each page has its own head.** `<html data-page="services">` selects the matching pair of keys in
`content.js` (`meta.services.title`, `meta.services.desc`), so every page has its own `<title>` and
meta description in both languages. A new page needs its `data-page` value and that pair of keys.

## Editing copy

Every visible string is a key in `site/assets/js/content.js`:

```js
"hero.h1a": { ar: "نبني حضورك التسويقي", en: "We build your presence in the market" },
```

The markup carries `data-i18n="hero.h1a"`; accessible labels use `data-i18n-aria`. The Arabic is the
original and is written in neutral Gulf business Arabic, not Egyptian dialect. The English is written
for the same audience rather than translated word for word. A missing key falls back to Arabic.

Language: the switcher in the nav sets it, and the choice carries across pages. Programmatically
`Safeer.setLang('en')` / `Safeer.getLang()`. Remembered in `localStorage` under `safeer-lang`,
overridable with `?lang=en`.

## Placeholder content — what still needs real material

These are the only places on the site that are not sourced fact. They are deliberately marked so
nobody mistakes them for verified data:

- **The four figures** (+120 clients, +340 projects, +7 years, 3 markets) are starting values. The
  line «أرقام مبدئية — تُستبدل بأرقام موثقة من لوحة التحكم» sits under them on the home page and on
  the work page.
- **The three case cards** describe sectors, never named clients, and carry no measured result:
  retail, services, education. Replace them with real case studies once clients approve.
- **The two quotes** are anonymous and labelled as illustrative («أقوال توضيحية بلا أسماء»).
- **The training platform link** is inert on both the home page and `/training/`: the button is
  disabled and the note «رابط المنصة يُضاف هنا» sits beside it. Add the platform URL to `href` on
  every `[data-training-link]` and delete the notes and the `aria-disabled` attributes.
- **The consultation form** is not connected to anything. It never claims a request was sent: on
  submit it says plainly that it is not wired yet and points at the email address. Wire it to the
  dashboard or a form service, then change `contact.note` / `contact.sent`.
- **No client logos** are shown, and none should be added until the company has written permission.

The training catalogue is built only from programmes the company publishes. Nothing was invented to
fill a track, and every fee is typed in by hand in each of the three currencies:

| Programme | Track | Facts | Fee (EGP · SAR · AED) |
| --- | --- | --- | --- |
| تدريب التسويق الالكتروني الاحترافي | 01 | online, the eleven syllabus points, the tools | 3,500 · 700 · 700 — estimate |
| تصميم الجرافيك | 01 | a past session | 2,000 · 400 · 400 — estimate |
| تصميم المواقع | 01 | a past session | 3,000 · 600 · 600 — estimate |
| تحسين نتائج محركات البحث SEO | 01 | a past session | 2,500 · 500 · 500 — estimate |
| الذكاء الاصطناعي في إدارة الأعمال والقيادة الإدارية | 02 | 15 hours, five sessions of three, nine tools, graduation project, online or in person | **9,000** · 1,800 · 1,800 — EGP published |
| التدريب علي انتاج الميديا الاحترافية بالذكاء الاصطناعي | 03 | online, the five points | **450** · 120 · 120 — EGP published |

Every figure except the two published EGP ones is an estimate for the owner to accept or replace; the
page says so twice, above the tracks and in the fee panel, and states that the final fee is fixed at
registration. Durations are not published for four of the six, so those read «المدة تُعلن عند التسجيل».
The five session titles and their one-line descriptions are our structuring of the owner's tool list,
not titles he supplied — rename them freely.The five session titles and their
one-line descriptions are our structuring of the owner's tool list, not titles he supplied — rename
them freely.

Facts that *are* sourced: the company is an Egyptian company registered with the Ministry of Trade,
its office is on Dokki Street, Dokki, Giza, its phone is +20 114 976 6955 and its email is
safeer.team@gmail.com. The service list follows the company's own published services.

## Theme

Two independent switches, both attributes on `<html>`: `data-mode` (`dark` default, `light`) and
`data-palette` (`violet` default, `ocean`, `emerald`, `sunset`). All colours, radii and fonts live in
`site/assets/css/theme.css`; `style.css` never writes a colour by hand.

- `Safeer.setTheme({ mode: 'light', palette: 'ocean' })`, `Safeer.getTheme()`
- URL while reviewing: `?mode=light&palette=emerald`

## Fees and the currency switch

`/training/` is the only page that loads `site/assets/js/prices.js`. The rule behind it: **every fee
is set by hand, per currency. Nothing is converted from another currency, and no cell is calculated
from another cell.**

```js
window.SAFEER_PRICES = {
  default: 'egp',
  currencies: { egp: { mark: 'ج.م', … }, sar: { mark: 'ر.س', … }, aed: { mark: 'د.إ', … } },
  items: {
    media: { egp: { online: 450, inperson: null },  sar: { online: 120, inperson: null }, aed: { online: 120, inperson: null } },
    ai:    { egp: { online: 9000, inperson: 9000 }, sar: { online: 1800, inperson: 1800 }, aed: { online: 1800, inperson: 1800 } },
    mkt:   { egp: { online: 3500, inperson: null }, sar: { online: 700, inperson: null }, aed: { online: 700, inperson: null } }
  }
};
```

Every programme carries a number in all three currencies, so the switcher never lands on an empty
state. A number prints with its currency mark; `null` prints «يُحدَّد عند التسجيل» and hides the mark,
which is only used where a format is not offered (in-person today). Change a figure only in the
currency it belongs to — nothing computes SAR from EGP or AED from SAR. Cells are marked in the
markup with `data-item="<key>" data-format="online|inperson"` plus a `<span class="cur" data-cur>`
for the mark. The switch remembers the choice under
`safeer-cur`; `?cur=sar` overrides it.

Payment wording follows the same limit: card (Visa), a Gulf buyer pays in the currency shown and
their bank does the conversion, and in Egypt InstaPay and Vodafone Cash are accepted too. The page
says plainly that booking and payment are not connected yet, so registration runs through contact.

## The dashboard

`admin/` is reserved and empty on purpose.

1. Read `Safeer.getTheme()` / `Safeer.getLang()` and show them as the current settings.
2. Write with `Safeer.setTheme({...})` / `Safeer.setLang('en')`, or set `data-mode`, `data-palette`,
   `lang` and `dir` on `<html>` directly.
3. The copy lives in `content.js`, and the figures in the work section are plain strings — both are
   safe to edit from a dashboard that writes them back.

## Deploying

The site is static. Publish the `site/` folder on GitHub Pages (source: that folder, or a workflow
that copies it), Netlify or any static host. Every page is a folder with an `index.html`, so
`/services/` resolves without redirects; assets are relative, so the site also works from a
subfolder such as `user.github.io/repo/`.
