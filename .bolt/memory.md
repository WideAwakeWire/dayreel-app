# Project memory

## Product intent & audience

- **DayReel** — mobile-first, dark-mode PWA web app (Vite + React + TS) that turns a user's day into a "daily reel": live clock, synced alarms, feed modes, GPS day-trail, capped media vault, and an animated narrated Daily Replay.
- Monetization-ready with Free / Plus ($3.99/mo) / Pro ($6.99/mo) / $29 Founding Member tiers; Stripe/Lemon Squeezy checkout links live as placeholders in `src/config.ts`.
- Runs entirely client-side: no backend; persistence via localStorage + IndexedDB; PWA manifest for installability.
- Audience: individual daily-life users; mobile-first.

## Brand personality & voice

- Playful yet polished; "movie trailer" energy for the Daily Replay narrator (signature differentiator).
- Narrator personalities shape copy: Calm Documentary (free), Witty Friend and Sports Announcer (Pro-gated).

## Visual design & UX direction

- Dark mode, rounded cards, glassmorphism accents, bottom tab nav (Today / Map & Media / Daily Replay) plus a gear Settings button in the bottom bar.
- Settings drawer: compact panel with time zone picker, unit toggles, currency row; also accessible from top of Today screen; saves automatically.
- Feed Mode switcher: horizontal scrollable chips; free users pin 2, locked modes show lock badge → Upgrade modal.
- Honest-labeling pattern: small amber "Demo" badges on sample market/shopping/dining/sports/health/weather-fallback data.
- Live countdown badges ("in 2h 14m" → "RINGING"); interactive Leaflet map with free OSM tiles, numbered stop pins.

## Decisions, constraints & rationale

- Leaflet used directly via custom hook (not react-leaflet; v5 needs React 19).
- Media vault now stored in **IndexedDB** via small native helper (no packages): 3 photos (≤12 MB) + 2 videos (≤60s, ≤25 MB); oversize/overtime rejected with friendly messages; Export/Download and Delete still work. localStorage retained for settings (plan/tier, unit toggles, timezone, currency).
- Time zone handling: "Auto (Device)" + ~16 common zones via `Intl.DateTimeFormat`; drives clock, dates, event times, alarm countdowns. Toggles: °C/°F, km/miles, 12/24h, currency symbol.
- Weather: `navigator.geolocation` or manual city search via Open-Meteo geocoding API; forecast from Open-Meteo (`timezone=auto`) incl. temp, feels-like, wind, humidity, rain chance, air quality; refresh button; graceful fallback to sample data with Demo badge.
- Calendar events have one-tap `.ics` download ("Add to Phone Calendar"); note that web alarms only ring while app is open.
- Privacy: Settings contains Privacy Policy & Terms modal (GPS/media stay on-device; weather requests send only chosen city coords) and "Delete All My Data" with two-tap confirm wiping localStorage + IndexedDB.
- Web Speech API narration with per-voice pitch/rate; replay tier ladder Free 15s / Plus 60s / Pro 3-min with privacy toggles and per-tier archive limits.
- Share via clipboard, mailto, Web Share API. Two-tap confirms on destructive actions.
- Geolocation falls back to sample stops; demo checkout buttons switch plan instantly for testing.

## Open questions & assumptions

- Real checkout links pending — demo mode active until Stripe URLs supplied.
- Live weather/geolocation unverified in-dev; needs on-device confirmation (permissions, network).
- Feed modes use mock tickers; live data sources not chosen.
- Archive sync (30-day Plus, unlimited Pro) simulated locally; cloud storage undecided.