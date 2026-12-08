# Admin dashboard — reserved

The internal dashboard goes here: its own app, its own `index.html`, its own build.
It must not import from `../site/`; keep the two apps independently deployable.

Nothing is built yet. This folder only reserves the place so the repository layout does
not change when the dashboard lands.

## What the public site already exposes

The landing page keeps its theme and its language as two attributes on `<html>`, so the dashboard
only has to write them:

```html
<html lang="ar" dir="rtl" data-mode="dark" data-palette="violet">
```

```js
Safeer.setTheme({ mode: 'light', palette: 'ocean' });  // dark | light, violet | ocean | emerald | sunset
Safeer.setLang('en');                                  // ar | en
Safeer.getTheme();  Safeer.getLang();                  // read the current values
```

All colours come from tokens in `../site/assets/css/theme.css` and all copy from
`../site/assets/js/content.js`. If the dashboard ever needs the same look, copy those two files
into the admin app rather than importing across the folder boundary.
