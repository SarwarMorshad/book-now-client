import { count, money } from "./format";
import { fold } from "./places";
import { clockIn, momentOf } from "./zones";

/** The day a trip leaves, "2026-12-25". Trips store it as midnight UTC. */
export const dayOf = (trip) => String(trip?.departureDate ?? "").slice(0, 10);

/** The moment a trip leaves. Its time is what clocks show in the city it leaves from. */
export const departsAt = (trip) => momentOf(dayOf(trip), trip?.departureTime ?? "00:00", trip?.fromZone);
export const hasLeft = (trip) => !(departsAt(trip) > new Date());
export const byDeparture = (a, b) => departsAt(a) - departsAt(b);

/** How many trips can still be booked and the lowest price: "9 trips from €14". Empty when there are none. */
export const offerOf = (trips) => {
  const prices = trips.filter((trip) => !hasLeft(trip) && trip.quantity > 0).map((trip) => trip.price);
  return prices.length ? `${count(prices.length, "trip")} from ${money(Math.min(...prices))}` : "";
};

/** Today's date for the person looking at the page. */
export const today = () => clockIn(undefined, Date.now()).slice(0, 10);

/**
 * When a trip arrives, by the clocks of the city it goes to: the time, how many days after it leaves,
 * and whether clocks differ from the city it left (`isOtherClock`). Null if not known.
 */
export const arrivalOf = (trip) => {
  if (!trip?.durationMinutes) return null;
  const at = new Date(departsAt(trip).getTime() + trip.durationMinutes * 60000);
  const [day, time] = clockIn(trip.toZone, at).split(" ");
  const days = (Date.parse(day) - Date.parse(dayOf(trip))) / 86400000;
  return { time, days, isOtherClock: clockIn(trip.fromZone, at) !== clockIn(trip.toZone, at) };
};

export const daysText = (days) => {
  if (!days) return "";
  return days === 1 ? "next day" : `${days} days later`;
};

/** "13:45", "13:45 in London" when clocks differ there, or "06:10, next day". */
export const arrivesText = (trip) => {
  const arrival = arrivalOf(trip);
  if (!arrival) return "";
  const time = arrival.isOtherClock ? `${arrival.time} in ${trip.toLocation}` : arrival.time;
  return [time, daysText(arrival.days)].filter(Boolean).join(", ");
};

/** How long a trip takes: "6 h 15 min". */
export const journeyOf = ({ durationMinutes } = {}) => {
  if (!durationMinutes) return "";
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  return [hours && `${hours} h`, minutes && `${minutes} min`].filter(Boolean).join(" ");
};

export const routeOf = (trip) => (trip ? `${trip.fromLocation} to ${trip.toLocation}` : "Trip no longer listed");

/** "Germany", or "Germany to France". */
export const countriesOf = ({ fromCountry, toCountry }) =>
  [...new Set([fromCountry, toCountry])].filter(Boolean).join(" to ");

/** True when someone searched for this city, a part of its name, or its country. */
export const placeMatches = (city, country, typed) => {
  const wanted = fold(typed);
  return fold(city).includes(wanted) || fold(country) === wanted;
};

export const bookingNumber = (booking) => `BN-${String(booking._id).slice(-8).toUpperCase()}`;
