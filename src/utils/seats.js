import { count } from "./format";

/**
 * How the seats are laid out for each way to travel.
 * `row` draws one row: "x" is a seat and "_" is the aisle. `section` is how many seats are drawn at once:
 * a coach, a deck or a block of rows. `most` is the server's limit for one trip.
 *
 * The server knows every seat as a number from 1. `label` turns it into what people read on the seat.
 */
export const PLANS = {
  bus: {
    most: 40,
    row: "xx_xx",
    section: 40,
    label: (seat) => String(seat),
  },
  train: {
    most: 900,
    row: "xx_xxx",
    section: 60,
    sectionName: (index) => `Coach ${letter(index)}`,
    label: (seat) => `${letter(Math.floor((seat - 1) / 60))}${((seat - 1) % 60) + 1}`,
  },
  launch: {
    most: 600,
    row: "x_xxx_x",
    section: 75,
    sectionName: (index) => `Deck ${index + 1}`,
    label: (seat) => String(seat),
  },
  plane: {
    most: 240,
    row: "xx_xx",
    section: 60,
    sectionName: (index) => `Rows ${index * 15 + 1} to ${index * 15 + 15}`,
    label: (seat) => `${Math.ceil(seat / 4)}${letter((seat - 1) % 4)}`,
  },
};

function letter(index) {
  return String.fromCharCode(65 + index);
}

/** "Seats 5, 12" or "Seats A5, B12". Older bookings have no seat numbers, so they show how many. */
export const seatsOf = ({ selectedSeats, quantity, ticket }) => {
  const seats = [...(selectedSeats ?? [])].map(Number).sort((a, b) => a - b);
  if (!seats.length) return count(quantity, "seat");
  const { label } = PLANS[ticket?.transportType] ?? PLANS.bus;
  return `${seats.length > 1 ? "Seats" : "Seat"} ${seats.map(label).join(", ")}`;
};
