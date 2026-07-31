# Sparkrive Karting — Live Race Platform Demo

**Sparkrive Karting** is a polished, mobile-first Next.js + React + TypeScript + Tailwind racing website. It turns the original karting site into a complete race-day platform with live-style booking, track updates, events, driver journeys, and Race Control.

## Brand and visual system

- New project brand: **Sparkrive Karting**
- Tagline: **Drive the moment. Own the lap.**
- Motorsport visual language: charcoal/black panels, race-red accents, animated header track lines, moving speed-line hero layers, marquee motion, sharp grid cards, responsive hover states, and mobile navigation.

## What is included

### Public website

- Premium animated home page with hero motion, quick booking, current live track status, race countdown, offers/packages, live leaderboard, events, racer reviews, and gallery preview.
- Race packages for adults, juniors, groups, corporate events, birthday grids, night racing, and membership.
- Responsive pricing, experience filtering and comparison table.
- Track/safety page with track map treatment, distance, speed, age guidance, parking, opening hours and race-day steps.
- Gallery filters, lightbox preview, contact form, FAQs, map-style location card, social links, and newsletter feedback.

### Booking and driver experience

- Booking form with package, date, live-style slots, remaining karts, private/full slot state, driver count, add-ons, promo code, booking total, payment-method selection, loading/validation, confirmation modal and downloadable confirmation.
- Promo code: `RIVE10` for a demo 10% session discount.
- QR-style booking pass, digital safety waiver, reference-based Race Control check-in and driver dashboard.
- Driver dashboard shows saved bookings, waiver status, check-in pass, race results and demo points.

### Live racing and events

- Live Track Status: Open, Private Event, Weather Delay and Maintenance modes.
- Live next-race countdown, check-in reminder, simulated live timing table, full leaderboard page and live race feed page.
- Event cards and filters for weekly, monthly, league, family, corporate and night racing.
- Event registration modal with live-style capacity counts, entry price, race type and prize data.


### Sparkrive Sprint Challenge

- New responsive **`/race-challenge`** browser mini-game: player kart steering, AI traffic karts, coins, boost pads, barriers, score, virtual laps, race position, speed gauge, live feed, pause/restart controls, and 60/90/120-second race options.
- Desktop controls: **Left/Right arrows** or **A/D**; hold **Space** for a manual boost. Mobile devices receive large touch controls below the track.
- Race results include score, position, best lap, laps, average speed, coins, boosts, collisions, and a performance badge.
- Name-validated local leaderboard data is stored under `sparkrive_game_scores` and `sparkrive_game_history`.
- The existing homepage includes a responsive animated Sprint Challenge promotion; the header includes **Play Challenge**; sprint scores appear on the public leaderboard, Driver Dashboard, and Admin Race Control under **Local Demo Data**.

### Race Control admin dashboard

- Search and filter bookings.
- Confirm, mark pending/cancelled, complete waiver, check in drivers and add demo race results.
- Public live track status editor.
- Booking, revenue, ready-to-race and event-entry summary stats.
- Booking inventory overview.

## Demo behaviour vs. real production integrations

This ZIP is a **fully working front-end demo**. Bookings, event entries, track status and results are stored in the current browser using `localStorage`; simulated timing uses browser updates. It is ideal for presentation, UI/UX testing, and a starting codebase.

For a real venue launch, connect these UI modules to:

1. **Shared real-time data:** Supabase Realtime, Firebase, or a Node/WebSocket backend.
2. **Payments:** Stripe, Razorpay, PayFast, or a Pakistan-supported payment gateway. Do not collect card data directly in the front end.
3. **Booking email/WhatsApp:** Resend/SendGrid plus Meta WhatsApp Cloud API or Twilio.
4. **QR scanning:** a supported scanner component/device and secure staff authentication.
5. **Legal waiver:** e-signature and securely stored waiver records.
6. **Live timing:** your karting timing hardware/provider API so live laps, positions and results are genuine across phones, screens and admin devices.

## Run locally

### Easiest one-click Windows method

1. Extract the ZIP.
2. Open the **sparkrive-karting** folder.
3. Double-click **`Start-Sparkrive-Karting.bat`**.
4. First time only, it installs packages. It then opens `http://localhost:3000`.
5. Keep the black server window open while using the website. Press `Ctrl + C` inside it to stop the site.

### VS Code method

1. Open the folder that contains `package.json` in VS Code.
2. Open **Terminal → New Terminal**.
3. Run:

```bash
npm install
npm run dev
```

4. Open `http://localhost:3000`.

The included `.npmrc` tells npm to use the public npm registry, avoiding the internal-registry installation problem.

## Main routes

- `/` — homepage
- `/booking` — live-slot booking flow
- `/live` — live track status and race feed
- `/leaderboard` — live timing and Sprint Challenge scores
- `/race-challenge` — playable 2.5D Sparkrive Sprint Challenge
- `/events` — event registration
- `/experiences` — packages and filters
- `/pricing` — pricing and FAQs
- `/track` — track info and safety guide
- `/waiver` — digital safety waiver demo
- `/check-in` — Race Control check-in demo
- `/account` — driver dashboard
- `/admin` — Race Control admin dashboard

## Security and dependency note

The project is pinned to **Next.js 15.5.9**, a patched release in the 15.5 line. Before deploying any public site, keep dependencies updated and connect production payments, account access and customer data to a secure backend.

## Championship + realistic Sprint Challenge upgrade

- New `/tournaments` route with local-browser championship registration, standings and season cards.
- Sprint Challenge now supports **60 Second Sprint**, **90 Second Feature Race** and **100 Second Grand Final** modes.
- Game has a detailed vector-rendered top-down kart, visible Rival Kart 07, additional AI drivers, indoor track perspective, clean overtakes, slipstream, coins, boosts, near misses, collisions, race score and championship points.
- The homepage hero uses the supplied red/yellow kart photo with smooth cinematic background movement, scan lines and light sweeps.
- The supplied group-grid and racer-spotlight photos are used only in their dedicated tournament and community sections.
- Tournament and challenge data remain browser-local demo data using localStorage; live multi-device competition needs a backend/timing integration.
