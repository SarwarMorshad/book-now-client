import { count } from "./format";

const isoDay = (trip) => String(trip?.departureDate ?? "").slice(0, 10);

/** The moment a trip leaves. Times are Bangladesh time. */
export const departsAt = (trip) => new Date(`${isoDay(trip)}T${trip?.departureTime ?? "00:00"}:00+06:00`);
export const hasLeft = (trip) => !(departsAt(trip) > new Date());
export const byDeparture = (a, b) => departsAt(a) - departsAt(b);
export const dayOf = isoDay;

export const routeOf = (trip) =>
  trip ? `${trip.fromLocation} to ${trip.toLocation}` : "Trip no longer listed";

// Cities whose official English spelling changed. People and vendors use both.
const SPELLINGS = [
  ["chittagong", "chattogram"],
  ["barisal", "barishal"],
  ["comilla", "cumilla"],
  ["jessore", "jashore"],
  ["bogra", "bogura"],
];
const plain = (city) => String(city ?? "").trim().toLowerCase();

/** True when a trip's city matches what someone typed, in either spelling. */
export const cityMatches = (city, typed) => {
  const wanted = plain(typed);
  if (!wanted) return true;
  const names = SPELLINGS.find((pair) => pair.includes(plain(city))) ?? [plain(city)];
  return names.some((name) => name.includes(wanted));
};

export const bookingNumber = (booking) => `BN-${String(booking._id).slice(-8).toUpperCase()}`;

export const seatsOf = (booking) => {
  const seats = [...(booking.selectedSeats ?? [])].map(Number).sort((a, b) => a - b);
  if (!seats.length) return count(booking.quantity, "seat");
  return `${seats.length > 1 ? "Seats" : "Seat"} ${seats.join(", ")}`;
};
