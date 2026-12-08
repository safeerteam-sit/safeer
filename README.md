# Safeer — company site

Static site for **شركة سفير للتسويق والتدريب** (Safeer Marketing & Training): a marketing and
institutional-development house, with training presented as one secondary offer that points at the
company's separate training platform.

Arabic is the default and drives the RTL layout; English is a full second version of every string.
No build step, no dependencies, no backend. Open `site/index.html` or drop the folder on any static
host.

```
safeer-repo/
├─ site/                     the public site
│  ├─ index.html             the whole page, one file
│  └─ assets/
│     ├─ css/
│     │  ├─ theme.css        every colour, radius, shadow and font — the only file to edit for theme
│     │  └─ style.css        layout, components, motion, responsive rules (no hardcoded colours)
│     ├─ js/
│     │  ├─ content.js       every piece of on-page copy, Arabic + English, in one object
│     │  ├─ theme.js         theme switch: reads/writes data-mode + data-palette
│     │  └─ main.js          language switch, reveals, nav, sub-nav, FAQ, form, price switcher
│     ├─ fonts/              Cairo · IBM Plex Sans Arabic · Plus Jakarta Sans · JetBrains Mono
│     └─ img/                logo files + favicon
└─ admin/                    reserved for the admin dashboard (not built yet)
   └─ README.md
```

## The page, top to bottom

1. **Hero** — the company position in one line: we build the marketing presence and develop the
   organisation from within. Two pillar cards link to the two sections.
2. **الركيزتان** (01) — the two pillars side by side, each with its sub-services.
3. **حلول التسويق** (02) — six cards: digital marketing, media production, platform and social
   management, brand identity, websites and apps, search optimisation.
4. **حلول التطوير المؤسسي** (03) — three cards: business development, systems and processes,
   organisational structure.
5. **منهجيتنا** (04) — four steps: diagnosis, plan, execution, measurement.
6. **الأعمال والنتائج** (05) — starting figures, three anonymised case cards, two anonymised quotes.
7. **التدريب** (06) — one short section that says training runs on its own platform and links out.
8. **من نحن** (07) — the company, its registration, office and markets, plus the founder card.
9. **الأسئلة** (08) — six questions.
10. **تواصل** (09) — the consultation form and direct contact details.

## Editing copy

Every visible string is a key in `site/assets/js/content.js`:

```js
"hero.h1a": { ar: "نبني حضورك التسويقي", en: "We build your presence in the market" },
```

The markup carries `data-i18n="hero.h1a"`; accessible labels use `data-i18n-aria`. The Arabic is the
original and is written in neutral Gulf business Arabic, not Egyptian dialect. The English is written
for the same audience rather than translated word for word. A missing key falls back to Arabic.

Language: the switcher in the nav sets it. Programmatically `Safeer.setLang('en')` /
`Safeer.getLang()`. Remembered in `localStorage` under `safeer-lang`, overridable with `?lang=en`.

## Placeholder content — what still needs real material

These are the only places on the page that are not sourced fact. They are deliberately marked so
nobody mistakes them for verified data:

- **The four figures** in the work section (+120 clients, +340 projects, +7 years, 3 markets) are
  starting values. The page carries the line «أرقام مبدئية — تُستبدل بأرقام موثقة من لوحة التحكم»
  under them.
- **The three case cards** describe sectors, never named clients, and carry no measured result:
  retail, services, education. Replace them with real case studies once clients approve.
- **The two quotes** are anonymous and labelled as illustrative («أقوال توضيحية بلا أسماء»).
- **The training link** is inert: the button is disabled and the note «رابط المنصة يُضاف هنا» sits
  beside it. Add the platform URL to `href` on `[data-training-link]` and delete the note and the
  `aria-disabled`.
- **The consultation form** is not connected to anything. It never claims a request was sent: on
  submit it says plainly that it is not wired yet and points at the email address. Wire it to the
  dashboard or a form service, then change `contact.note` / `contact.sent`.
- **No client logos** are shown, and none should be added until the company has written permission.

Facts that *are* sourced: the company is an Egyptian company registered with the Ministry of Trade,
its office is on Dokki Street, Dokki, Giza, its phone is +20 114 976 6955 and its email is
safeer.team@gmail.com. The service list follows the company's own published services.

## Theme

Two independent switches, both attributes on `<html>`: `data-mode` (`dark` default, `light`) and
`data-palette` (`violet` default, `ocean`, `emerald`, `sunset`). All colours, radii and fonts live in
`site/assets/css/theme.css`; `style.css` never writes a colour by hand.

- `Safeer.setTheme({ mode: 'light', palette: 'ocean' })`, `Safeer.getTheme()`
- URL while reviewing: `?mode=light&palette=emerald`

## Price switcher (present, unused)

`main.js` still carries the per-currency price module from the earlier build: it reads
`window.SAFEER_PRICES` (currencies × items × online/in-person), writes `[data-item]` cells and
`[data-cur]` marks, follows the market with `[data-pay]`, and remembers the choice under
`safeer-cur`, with `?cur=` overriding it. No page defines prices today, so the block is a no-op. It
is there for the dashboard or for a future pricing page; nothing on the company site needs it.

## The dashboard

`admin/` is reserved and empty on purpose.

1. Read `Safeer.getTheme()` / `Safeer.getLang()` and show them as the current settings.
2. Write with `Safeer.setTheme({...})` / `Safeer.setLang('en')`, or set `data-mode`, `data-palette`,
   `lang` and `dir` on `<html>` directly.
3. The copy lives in `content.js`, and the figures in the work section are plain strings — both are
   safe to edit from a dashboard that writes them back.

## Deploying

The site is static: publishing `site/` on GitHub Pages, Netlify or any static host works as it is.
`site/index.html` is the entry point, assets are relative, and there is no server-side code.
