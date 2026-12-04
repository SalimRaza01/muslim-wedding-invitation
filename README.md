# Muslim Wedding Invitation

A cinematic, mobile-first digital wedding invitation (Nikah and Barat & Walima) built with plain HTML, CSS and JavaScript. No build step.

## Personalise it

Everything is in **`config.js`**:

- `couple.groom` / `couple.bride`: names (replace the `[ ... ]` placeholders).
- `couple.groomParents` / `couple.brideParents`: optional. The "Groom / Bride" section only appears when at least one is filled.
- `date.month` / `date.year`: e.g. `"February"` and `"2027"`. Until these are set, the countdown shows "date will be announced" and the calendar buttons are hidden.
- `events[].time`: 24-hour `"HH:MM"`. The Nikah time is empty by default, so no time is shown for it. Walima is `"20:00"` (shown as 8:00 PM).
- `countdownEvent`: `"nikah"` or `"walima"`.
- `gallery` and `heroImage`: swap in your own photos (put them in `assets/photos/`).
- `hosts` / `hashtag`: optional footer lines.

Also update the `<title>`, `og:*` meta tags in `index.html`. WhatsApp reads these for the link preview and doesn't run JavaScript. Once the site is hosted, set `og:url` and make `og:image` an absolute URL (e.g. `https://your-site/assets/photos/photo-couple.jpg`).

## Music

Add your nasheed or soft instrumental as `assets/audio/nasheed.mp3` (or change `music.src`). Keep it under ~3 MB for fast loading on mobile data. If no file is found, a gentle generated ambient tone plays instead; set `music.ambientFallback: false` to disable that.

Browsers only allow audio after a tap, so music starts when the guest presses **Open Invitation**. It pauses automatically when the guest switches apps.

## Preview locally

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173.

## Publish

Any static host works: Netlify (drag and drop the folder), GitHub Pages, Vercel or Cloudflare Pages. Share the resulting link on WhatsApp.

The included photos are AI-generated placeholders (no faces shown). Replace them with your own wedding photography.
