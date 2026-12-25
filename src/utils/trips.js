const isoDay = (trip) => String(trip?.departureDate ?? "").slice(0, 10);

/** The moment a trip leaves. Times are Bangladesh time. */
export const departsAt = (trip) => new Date(`${isoDay(trip)}T${trip?.departureTime ?? "00:00"}:00+06:00`);
export const hasLeft = (trip) => !(departsAt(trip) > new Date());

const BANGLADESH = 6 * 60 * 60 * 1000;
const dayNumber = (moment) => Math.floor((moment.getTime() + BANGLADESH) / 86400000);

/** When a trip arrives, in Bangladesh time: the time and how many days after it leaves. Null if not known. */
export const arrivalOf = (trip) => {
  if (!trip?.durationMinutes) return null;
  const leaves = departsAt(trip);
  const arrives = new Date(leaves.getTime() + trip.durationMinutes * 60000);
  const time = new Date(arrives.getTime() + BANGLADESH).toISOString().slice(11, 16);
  return { time, days: dayNumber(arrives) - dayNumber(leaves), at: arrives };
};

/** "13:45", or "06:10, next day". */
export const arrivesText = (trip) => {
  const arrival = arrivalOf(trip);
  if (!arrival) return "";
  if (!arrival.days) return arrival.time;
  return `${arrival.time}, ${arrival.days === 1 ? "next day" : `${arrival.days} days later`}`;
};

/** How long a trip takes: "6 h 15 min". */
export const journeyOf = ({ durationMinutes } = {}) => {
  if (!durationMinutes) return "";
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  return [hours && `${hours} h`, minutes && `${minutes} min`].filter(Boolean).join(" ");
};
export const byDeparture = (a, b) => departsAt(a) - departsAt(b);
export const dayOf = isoDay;
/** Today's date where the trips leave: "2026-12-25". */
export const today = () => new Date(Date.now() + BANGLADESH).toISOString().slice(0, 10);

export const routeOf = (trip) => (trip ? `${trip.fromLocation} to ${trip.toLocation}` : "Trip no longer listed");

// Cities whose official English spelling changed. People and vendors use both.
const SPELLINGS = [
  ["chittagong", "chattogram"],
  ["barisal", "barishal"],
  ["comilla", "cumilla"],
  ["jessore", "jashore"],
  ["bogra", "bogura"],
];
const plain = (city) =>
  String(city ?? "")
    .trim()
    .toLowerCase();

/** True when a trip's city matches what someone typed, in either spelling. */
export const cityMatches = (city, typed) => {
  const wanted = plain(typed);
  if (!wanted) return true;
  const names = SPELLINGS.find((pair) => pair.includes(plain(city))) ?? [plain(city)];
  return names.some((name) => name.includes(wanted));
};

export const bookingNumber = (booking) => `BN-${String(booking._id).slice(-8).toUpperCase()}`;
