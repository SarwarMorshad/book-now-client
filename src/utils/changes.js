import { money, shortDay } from "./format";
import { placesOf } from "./seats";

const cents = (amount) => Math.round(amount * 100);
export const minus = (a, b) => (cents(a) - cents(b)) / 100;
/** The price for a number of seats, in whole cents. */
export const priceFor = (price, quantity) => cents(price * quantity) / 100;

const LEAST = 0.5; // Stripe takes no smaller payment.
/** The fee for all kinds of change together, when the price changes too. Same rule as on the server: services/changeRules.js. */
export const feeWith = (fee, difference) => {
  const due = fee + difference;
  return due > 0 && due < LEAST ? -difference : fee;
};
/** What a change costs in all. Below zero that much comes back. */
export const dueOf = ({ fee, difference = 0 }) => (cents(fee) + cents(difference)) / 100;

const whenOf = (trip) => trip && `${shortDay(trip.departureDate)}, ${trip.departureTime}`;

/**
 * What is different between a booking and the parts of it in `next`, as { part, what, from, to }. `trip` in either
 * is when it leaves. Passport numbers are never shown, so a new one has no `from`.
 */
export const differences = (booking, next) => {
  const list = [];
  const add = (part, what, from, to) => to && from !== to && list.push({ part, what, from, to });
  add("date", "Date and time", whenOf(booking.trip ?? booking.ticket), whenOf(next.trip));
  add("class", "Class", booking.className, next.className);
  const many = booking.selectedSeats.length > 1 ? "s" : "";
  const isCabin = (next.item ?? booking.item) === "cabin";
  add("seats", (isCabin ? "Cabin" : "Seat") + many, booking.selectedSeats.join(", "), next.selectedSeats?.join(", "));
  add("boarding", "Where you board", booking.boardingPoint?.place, next.boardingPoint?.place);
  next.passengers?.forEach(({ name }, i) => add("names", "Name", booking.passengers[i]?.name, name));
  if (next.newPassports) add("names", "Passport", undefined, "New number");
  return list;
};

/** "Jonas Weber, seat B1", or "Seat B1" for older bookings without names. */
const riderAndSeat = ({ selectedSeats, passengers = [], item = "seat" }, seat) => {
  const name = passengers[selectedSeats.indexOf(seat)]?.name;
  return name ? `${name}, ${item} ${seat}` : placesOf({ selectedSeats: [seat], item });
};

/** Changes that were made, the newest first, each with its `items` as in `differences`. */
export const historyOf = ({ changes = [], ...booking }) => {
  let after = { ...booking, trip: booking.ticket };
  return changes.toReversed().map(({ _id, paidAt, fee, difference, before, hasPassports, cancelled }) => {
    const earlier = { ...after, ...before };
    const changed = Object.fromEntries(Object.keys(before).map((field) => [field, after[field]]));
    const items = cancelled
      ? cancelled.map((seat) => ({ what: "Cancelled", to: riderAndSeat(earlier, seat) }))
      : differences(earlier, { ...changed, newPassports: hasPassports });
    after = earlier;
    return { _id, paidAt, due: dueOf({ fee, difference }), items, isCancelled: Boolean(cancelled) };
  });
};

/** "you paid €13", "you got back €5" or "nothing to pay". Some seats can be cancelled too late to get money back. */
export const paidText = ({ due, isCancelled }) => {
  if (!due) return isCancelled ? "no money back" : "nothing to pay";
  return due > 0 ? `you paid ${money(due)}` : `you got back ${money(-due)}`;
};
