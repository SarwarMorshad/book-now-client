# Book Now client

The website for Book Now, where people request and pay for bus, train, launch and plane tickets from vendors in Bangladesh. It talks to the Book Now server through its API.

## How it works

- **Travellers** find a trip, request seats, and pay after the vendor accepts. A paid booking becomes a ticket they can print or save as a PDF.
- **Vendors** add tickets, answer requests and see their sales.
- **Admins** check tickets before they go on sale, choose what the home page shows, and manage people and bookings.

Everyone signs up as a traveller. An admin turns on selling.

## Run it

You need Node.js 24.

```bash
npm ci
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:5173
```

Other commands:

```bash
npm run lint
npm run build
npm run preview
```

`.env.example` explains every setting. Values that start with `VITE_` end up in the browser, so never put a secret in them. Production builds take the server address from `.env.production`.

GitHub runs the lint and the build on every pull request (`.github/workflows/checks.yml`).

## Where things are

```
src/
  assets/       Illustrations
  auth/         Who is logged in, and pages that need a login
  components/   Parts used on more than one page
  hooks/        Shared data hooks
  layouts/      Header, footer and page frames
  pages/        One file per page: public, auth, account, vendor, admin
  routes/       Every address, and where the old ones lead now
  services/     Calls to the server, Stripe records and photo uploads
  utils/        Dates, money, trips and setup
```

Colours, fonts and corner sizes are in `tailwind.config.js`. Shared styles such as buttons and tickets are in `src/index.css`.

Built with React, Vite, Tailwind CSS, TanStack Query, React Router, React Hook Form, Firebase Authentication and Stripe.

## Good to know

- Prices are in US dollars because the server charges in US dollars.
- Departure times are Bangladesh time.
- Buses have a 40-seat map. For trains, launches and planes people choose how many seats they want.
- With a Stripe test key no real money moves. Use card `4242 4242 4242 4242`, any later date and any 3 digits.

## Deploy

Netlify builds every pull request, and publishes `main` after a merge. `netlify.toml` holds the settings.
