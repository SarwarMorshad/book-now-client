# Book Now

A ticket website for buses, trains, ferries and planes across Europe. Choose your seat, pay by card, and the ticket is ready at once.

**[Open the website](https://booknowbyshovon.netlify.app)** · [Server code](https://github.com/SarwarMorshad/book-now-server)

![The home page, with a search for trips](docs/home.jpg)

This is a personal project, not a real shop. The trips are examples and payments use Stripe's test mode, so no real money moves. If you try it, use made-up passenger details.

## What it does

| Choose your seats                                       | Get your ticket                                                             |
| ------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![A bus seat map with two seats chosen](docs/seats.jpg) | ![A paid ticket with a QR code](docs/ticket.jpg)                            |
| **Check passengers and sales**                          | **Use it on a phone**                                                       |
| ![A vendor's list of paid bookings](docs/vendor.jpg)    | <img src="docs/phone.jpg" alt="The list of trips on a phone" width="220" /> |

**Travellers**

- Search trips, or look at the timetable.
- Pick up to 10 seats on a map: bus seats, train coaches, ferry cabins, and plane rows.
- Book a return trip in one go: two trips, one payment, two tickets.
- Pay by card within 15 minutes, while the seats are held.
- Get a ticket with a QR code, to print or keep on a phone.
- Change a paid booking until 24 hours before it leaves: date, class, seats, boarding point or names, for €3 per kind of change and the price difference.
- Cancel a ticket, or only some of its passengers. The refund depends on how early it is.

**Vendors**

- Add trips with their classes, prices and boarding points. An admin checks each trip before it goes on sale.
- See who has paid, and what was sold.
- Check tickets at the door by scanning the QR code or typing the booking number.
- Cancel a whole trip. Everyone who paid gets all their money back.

**Admins**

- Approve or reject trips, and choose which ones the home page shows.
- Turn on selling for people, and block vendors who break the rules.
- See all bookings, and send a refund again if Stripe did not take it.

Everyone signs up as a traveller, with a confirmed email address or Google.

## Built with

React 19, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Firebase Authentication and Stripe. The [server](https://github.com/SarwarMorshad/book-now-server) uses Node.js, Express and MongoDB.

## Run it on your computer

You need Node.js 24, a [Firebase](https://console.firebase.google.com) project with email and Google login turned on, and a [Stripe](https://dashboard.stripe.com) account in test mode.

**1. Start the server.** In its `.env`, fill in `JWT_SECRET`, `STRIPE_SECRET_KEY` (starts with `sk_test_`) and `FIREBASE_PROJECT_ID`.

```bash
git clone https://github.com/SarwarMorshad/book-now-server.git
cd book-now-server
npm ci
cp .env.example .env
npm run dev:local
```

This uses a temporary database with made-up trips. It is gone when you stop the server, and everyone who logs in to it is a traveller.

**2. Start the website** in a second terminal. In its `.env`, fill in the Firebase values and the Stripe publishable key (starts with `pk_test_`). The ImgBB key is only for uploading pictures.

```bash
git clone https://github.com/SarwarMorshad/book-now-client.git
cd book-now-client
npm ci
cp .env.example .env
npm run dev
```

Open http://localhost:5173. To pay, use card `4242 4242 4242 4242`, any later date and any 3 digits.

`.env.example` explains every setting. Values that start with `VITE_` end up in the browser, so never put a secret in them.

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
  services/     Calls to the server, and photo uploads
  utils/        Dates, money, seats, refunds and setup
```

Colours, fonts and corner sizes are in `tailwind.config.js`. Shared styles such as buttons and tickets are in `src/index.css`.

## Good to know

- Prices are in euros. Every time is the local time of its city, so a trip stores the time zones of both its cities (`src/utils/zones.js`).
- Vendors and travellers choose from one list of cities, which the server keeps.
- The server decides prices, free seats and refunds. The refund rules are also written out in `src/utils/refunds.js`, so change both together.
- `netlify.toml` lists every outside service a page may use. Add a new one there, or browsers block it.

## Checks and releases

```bash
npm run lint
npm run build
```

GitHub runs both on every pull request, and a pull request can only be merged when they pass. Netlify builds a preview of each pull request, and publishes `main` after a merge. Production builds take the server address from `.env.production`.
