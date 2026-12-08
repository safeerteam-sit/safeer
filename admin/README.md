# Admin dashboard

The internal dashboard for شركة سفير للتسويق والتدريب. It is its own small app: `admin/index.html`,
its own copy of the theme and the fonts, and its own script. It imports nothing from `../site/`, so
either folder can be deployed or moved on its own.

```
admin/
├─ index.html              the dashboard (Arabic, RTL, dark)
└─ assets/
   ├─ css/theme.css        colour, radius and type tokens (copied from the site)
   ├─ css/admin.css        dashboard layout and components
   ├─ js/admin.js          the payments screen: render, save, reset
   ├─ fonts/               Cairo · IBM Plex Sans Arabic · JetBrains Mono
   └─ img/                 the logo mark and the favicon
```

## What is built today

**المدفوعات — payments settings.** One card per method the company accepts: بطاقة (Visa), إنستاباي,
فودافون كاش. Each card carries its own fields — gateway name, merchant id, API key, secret, and an
environment switch (اختبار / إنتاج) — a status chip, a save button, a reset button and a saved-at
stamp.

The chip has two states:

| State | Chip | When |
| --- | --- | --- |
| not configured | «غير مربوط — بانتظار مفاتيح الـAPI» | nothing saved, or the required fields are empty |
| prepared | «مُعدّ محليًا — التفعيل يحتاج سيرفر» | the required fields are saved |

Required fields: merchant id + API key for the card; the InstaPay address + API key for إنستاباي;
the wallet number + API key for فودافون كاش.

## Where the settings live

One `localStorage` key: `safeer-admin-payments`. The shape is

```json
{ "card": { "values": { "gateway": "…", "merchant": "…", "apiKey": "…", "secret": "…" },
            "env": "sandbox", "savedAt": "2026-12-08T04:19:25.291Z" } }
```

That is deliberate: this build has no server, so settings survive a reload and stay on the device
that entered them. Nothing is sent anywhere, and the page makes no network request at all — it
cannot charge anything, open a gateway session or verify a key.

**A static page cannot keep secrets safely.** The screen says so above the cards: anything typed
there is readable by anyone who opens that browser or that page. Real keys belong in environment
variables on the host, used by server-side code. Use these fields to prepare and review the setup,
then move the values to the server when the method is actually connected.

## Editing without code

Everything on the screen is a field: the values, the environment, save and reset. No build step, no
tooling. To change which methods exist or which fields each one shows, edit the `METHODS` array at
the top of `assets/js/admin.js`; that is the only place the list is written.

## Still to come

The other sections in the sidebar (البرامج، الأسعار، الرسائل، الإعدادات) are placeholders marked
«قريبًا». They will read and write the same way: a field for every value, one storage key per
section, and no server calls until a backend exists.
