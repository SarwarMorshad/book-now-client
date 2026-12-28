import { placesOf } from "./seats";

const boardingText = (point) => (point ? `${point.place}, ${point.time}` : "");

/**
 * What is different between a booking and the parts of it in `next`, as { what, from, to }. Passport numbers are
 * never shown, so a new one has no `from`.
 */
export const differences = (booking, next) => {
  const list = [];
  const add = (what, from, to) => to && from !== to && list.push({ what, from, to });
  const { item } = booking;
  if (next.selectedSeats) {
    add(
      item === "cabin" ? "Cabins" : "Seats",
      placesOf({ selectedSeats: booking.selectedSeats, item }),
      placesOf({ selectedSeats: next.selectedSeats, item }),
    );
  }
  add("Boarding", boardingText(booking.boardingPoint), boardingText(next.boardingPoint));
  next.passengers?.forEach(({ name }, i) => add("Name", booking.passengers[i]?.name, name));
  if (next.newPassports) add("Passport", undefined, "New number");
  return list;
};

/** Paid changes, the newest first, each with its `items` as in `differences`. */
export const historyOf = ({ changes = [], ...booking }) => {
  let after = booking;
  return changes.toReversed().map(({ _id, paidAt, fee, before, hasPassports }) => {
    const earlier = { ...after, ...before };
    const changed = Object.fromEntries(Object.keys(before).map((field) => [field, after[field]]));
    const items = differences(earlier, { ...changed, newPassports: hasPassports });
    after = earlier;
    return { _id, paidAt, fee, items };
  });
};

/** Everyone keeps their seat unless it was given up. They get the new ones in order, or nothing yet. */
export const reseat = (seats, chosen) => {
  const fresh = chosen.filter((name) => !seats.includes(name));
  return seats.map((name) => (chosen.includes(name) ? name : fresh.shift()));
};
