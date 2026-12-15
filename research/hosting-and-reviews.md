# Research: free hosting with moderated reviews

Ticket: #4 · Researched 2026-12-15

## Summary
1. **Recommended:** Cloudflare Pages + a small Pages Function + D1 + Turnstile for reviews, Pages CMS for editing content. Domain is the only cost.
2. **Runner-up:** Netlify (Forms now free/unlimited), but the free plan's hard 300 credits/month cap can pause the whole site.
3. **Avoid:** Staticman (unmaintained), Supabase (pauses idle free projects), Elfsight/Google embeds (no private moderation or capped views).

## Netlify
- Since Apr 2026 form submissions are free and unlimited on credit plans.
- Free: 300 credits/month, hard cap; production deploy = 15 credits (~20 deploys/month); bandwidth 20 credits/GB. Out of credits → site paused, forms rejected until next cycle.
- Built-in email notifications + spam filter, but no "approve" button: approved reviews are copied into the repo (each publish = a deploy).

## Cloudflare Pages + Worker/D1 + Turnstile
- Free: Pages 500 builds/month; Workers 100k requests/day; D1 5M reads/day, 100k writes/day, 5 GB. Since Sep 2026 D1 fails until midnight UTC if a daily limit is hit (data kept). A reviews table is nowhere near these.
- Flow: form → Function verifies Turnstile → insert review `status=pending` (email stays in D1) → Amit gets an email with a signed `/approve?id=…&sig=HMAC` link (one click) → site reads approved reviews from `/api/reviews` (no rebuild).
- Notification email needs a free email API or Cloudflare Email (quotas not verified).
- ~100–150 lines of code, written once.

## Others
- GitHub Pages + Staticman: Staticman unmaintained since 2024; issue-based flow would leak emails.
- Supabase: free projects pause after ~1 week of low activity.
- Elfsight: free = 200 views/month + branding; paid breaks budget. Google reviews embed: no approval control; good as an extra link.

## Content editing
- **Pages CMS** (free hosted, GitHub login, `.pages.yml` config, i18n view of missing translations) — best fit for Amit.
- Decap CMS needs an OAuth proxy outside Netlify; Sveltia CMS is a modern drop-in.

## Recommendation
Cloudflare Pages (GitHub repo, Astro or Eleventy with `/vi/` and `/en/` routes) + Pages CMS + Pages Function + D1 + Turnstile with emailed signed approve link. Domain via Cloudflare Registrar (~$10–11/yr .com, at cost; not re-verified).

## Sources
- https://www.netlify.com/changelog/2026-04-14-pricing-updates-april-2026/
- https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- https://docs.netlify.com/manage/forms/usage-and-billing/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/pages/platform/limits
- https://github.com/eduardoboucas/staticman/discussions/464
- https://supabase.com/kb/faqs/platform/free-project-pausing
- https://elfsight.com/pricing/
- https://pagescms.org/
