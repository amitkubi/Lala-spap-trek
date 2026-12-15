# Research: WhatsApp contact and voice messages from the site

Ticket: #3 · Researched 2026-12-15

## Summary
1. A plain `https://wa.me/84XXXXXXXXX?text=...` button is best. It opens Lala's chat in the visitor's own WhatsApp; they hold the mic to send a real voice note. Free, no backend.
2. Recording audio on the site and pushing it into WhatsApp (Web Share API L2 or the WhatsApp Cloud API) is unreliable or impractical.
3. Add the free **WhatsApp Business app**: a VI/EN greeting asking for a voice message, away message, colour labels, catalogue with photos.

## wa.me links
- Number: international format, no `+`, spaces or leading 0 (0912 345 678 → `https://wa.me/84912345678`).
- `?text=` pre-fills (URL-encoded) text; the visitor still taps send. VI+EN prefill helps someone read it to her.
- Mobile: opens the app straight into her chat, no contact needed. Desktop: WhatsApp Web/desktop (needs linked phone) → also show a QR code of the same link.

## Recording on the website
| Option | Practical? |
|---|---|
| Web Share API L2 (`MediaRecorder` + `navigator.share({files})`) | Poor: limited support, desktop mostly unsupported, visitor must pick her chat manually, arrives as an audio file (webm/m4a) not a native voice note. |
| WhatsApp Cloud API | Impractical: Meta Business account, server, second number; free-form messages only inside a 24h window opened by *her*; coexistence disables Business-app features. |
| Third-party widgets | Mostly wrap a wa.me link; add script/fees/tracking. Unnecessary. |

## WhatsApp Business app (free)
Greeting message (can be audio), away message (while trekking), quick replies, colour labels (New/Booked/Paid, readable by colour), catalogue (treks, homestay, pickup with photos and prices), business profile with site link, built-in short link + QR.

## Recommendation
1. Install WhatsApp Business on her number; a helper sets up profile, VI/EN greeting asking for a **voice message + dates, group size, pickup town**, away message, labels, catalogue.
2. Big "Send Lala a voice message on WhatsApp" button on every page → `wa.me` link with short prefilled booking line; QR code for desktop.
3. 3-step picture guide next to it: tap → hold mic → release.
4. Don't build in-browser recording, Cloud API, or paid widgets.

## Sources
- https://faq.whatsapp.com/5913398998672934/
- https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share
- https://web.dev/web-share
- https://developers.facebook.com/docs/whatsapp/pricing
- https://developers.facebook.com/documentation/business-messaging/whatsapp/embedded-signup/onboarding-business-app-users
- https://www.whatsappbusiness.com/products/business-app-features/
