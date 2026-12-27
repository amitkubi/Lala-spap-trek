# Lala Sapa Trek

Website in English and Vietnamese for Lala's trekking tours in Sapa, Vietnam. Guests book through WhatsApp and can leave reviews, which appear only after they are approved.

Planning lives in the issues: see the **Map: Lala's Sapa trekking website** issue (#1).

## Changing the site

The live site is https://sapa.lalastreks.workers.dev, hosted by the Cloudflare project `sapa`. Every change to the `main` branch is published there within a few minutes. Builds are listed in that project under **Deployments**.

| To change | Edit |
|---|---|
| Prices, tours, questions and answers, phone number, web address, photo descriptions, maps, titles shown in Google | `content.mjs` |
| Longer page texts | `src/pages/*.html`, where each text is written `[[English\|\|Vietnamese]]` |
| Photos | `photos/` (JPEG; smaller copies are made automatically) |
| Colors and layout | `src/styles.css` |

## Reviews

Open `/admin` on the site and sign in to approve, reject or take off reviews. The password is the `ADMIN_PASSWORD` secret of the Worker in Cloudflare. Never write it in this repository, which is public. Reviewers' emails are shown only on that page.

## Running it on a computer

Needs Node 22 or newer.

```
npm install
npm run dev     # local copy; put ADMIN_PASSWORD=anything in .dev.vars to use /admin
npm test
```

`src/worker.js` handles reviews (it writes the approved ones into the Reviews pages) and `/admin`. Reviews are stored in a SQLite Durable Object, so there is no database to set up. Everything else is static pages made by `build.mjs`.
