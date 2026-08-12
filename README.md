# BusGo — Bus Booking Web App

A moderate-scope, fully working bus ticket booking application: search buses,
compare results, pick seats on a real seat map, enter passenger details,
apply a coupon, pay (simulated), get a ticket with a QR code, and manage or
cancel bookings.

This build runs entirely on the frontend against a **mock API layer**
(`src/services/mockApi.ts`) that behaves like a real backend — it has its own
in-memory "database" persisted to `localStorage`, simulates network latency,
enforces business rules (seat locking, refund tiers, coupon validation), and
mirrors the shape of a real REST API. That means every button actually does
something and the app is fully demoable without any server setup.

## Tech stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (design tokens in `src/index.css`)
- React Router v7
- lucide-react (icons), qrcode.react (ticket QR code)

## Features included

- **Home** — hero search widget (one-way/round-trip), popular routes, offers, why-us, reviews, FAQ
- **Search results** — sidebar filters on desktop / bottom-sheet drawer on mobile, sorting, empty & error states
- **Bus details** — tabs for overview, amenities, boarding/dropping points, reviews, cancellation policy
- **Seat selection** — realistic lower/upper deck seat map with available/selected/booked/ladies states, **10-minute seat lock with a live countdown**, seats are released if the lock expires or you deselect
- **Passenger details** — per-seat form validation, coupon code entry (`FIRSTBUS`, `SAVE100`, `WELCOME50`), live fare breakdown
- **Payment** — UPI / card / net banking / wallet UI, simulated processing state, ~8% random simulated failure to demo the failure path
- **Confirmation** — ticket-style summary with a QR code encoding the booking ID, print/download/email actions
- **My Bookings** — Upcoming / Completed / Cancelled tabs, cancellation modal with automatic refund calculation based on hours-to-departure
- **Auth** — register/login (JWT-shaped mock token), protected routes, profile editing, password change

## Getting started

```bash
cd frontend
npm install
npm run dev
```

Open the printed local URL (typically `http://localhost:5173`).

To build for production:

```bash
npm run build
npm run preview
```

## Demo accounts

| Email | Password |
|---|---|
| customer@busgo.in | customer123 |

(Or just register a new account — it works immediately.)

## Try these flows

- Search **Chennai → Madurai**, today's date or later.
- Select a seat and watch the 10-minute hold timer in the top right of the seat page.
- Apply coupon `FIRSTBUS` on the passenger details page.
- On payment, retry a couple of times if you hit the simulated failure — it's random and part of the demo.
- Cancel an upcoming booking from **My Bookings** to see the refund-tier calculation.

## Project structure

```
frontend/
  src/
    components/    reusable UI: layout, search, seats, ui primitives, toast
    context/        AuthContext, BookingFlowContext (in-progress booking state)
    pages/          one file per route
    services/       mockData.ts (seeded routes/schedules), mockApi.ts (mock backend)
    types/          shared TypeScript interfaces
```

## Swapping in a real backend later

`src/services/mockApi.ts` is written so every exported function's signature
mirrors a real REST endpoint (e.g. `searchBuses` → `GET /api/buses/search`,
`createBooking` → `POST /api/bookings`, `cancelBooking` → `POST
/api/bookings/{id}/cancel`). To connect a real backend, replace the bodies of
these functions with `axios`/`fetch` calls to your API and remove the
`localStorage`-backed database — the pages and components don't need to
change.

## Notes

- No real payments are processed — this is a fully simulated payment flow.
- Data lives in your browser's `localStorage`, so bookings persist across
  refreshes but are local to your browser/device.
- Use the **Reset demo data** option (open dev tools console and run
  `localStorage.clear()`) if you want to start from a clean slate.
