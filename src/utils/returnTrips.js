import { departsAt } from "./trips";

/*
 * While someone chooses a return trip, all of it is in the address: the day they come back (`return`), and what they
 * chose for the trip there once they look for the trip back. So it survives logging in and loading the page again.
 */

const query = (fields) => new URLSearchParams(Object.entries(fields).filter(([, value]) => value));
const isDay = (text) => /^\d{4}-\d\d-\d\d$/.test(text ?? "") && !Number.isNaN(Date.parse(text));
const seatsIn = (text) => text?.split(",").filter(Boolean).slice(0, 10) ?? [];

/** The day someone wants to come back, or "" when they only go one way. */
export const returnDay = (params) => (isDay(params.get("return")) ? params.get("return") : "");

/** The seats someone chose on a trip: its `id`, the `classKey` and the `seats`. `name` is "there" or "back". */
export const choiceIn = (params, name) => {
  const id = params.get(name);
  return id && { id, classKey: params.get(`${name}Class`), seats: seatsIn(params.get(`${name}Seats`)) };
};
/** The same for the trip that has its own place in the address. */
export const mainChoice = (id, params) => ({ id, classKey: params.get("class"), seats: seatsIn(params.get("seats")) });

const named = (name, { id, classKey, seats }) => ({
  [name]: id,
  [`${name}Class`]: classKey,
  [`${name}Seats`]: seats.join(","),
});
const plain = ({ classKey, seats = [] }) => ({ class: classKey, seats: seats.join(",") });

/** The page with the seats of a trip. With `there` it is the trip back. */
export const seatsPage = (choice, day, there) =>
  `/tickets/${choice.id}?${query({ ...plain(choice), return: day, ...(there && named("there", there)) })}`;
/** The page with the trips back. */
export const backPage = (there, day) => `/tickets/${there.id}/back?${query({ ...plain(there), return: day })}`;
/** The page that asks who is travelling. */
export const bookPage = (there, day, back) =>
  `/tickets/${there.id}/book?${query({ ...plain(there), ...(back && { return: day, ...named("back", back) }) })}`;

/** A choice with its trip, class and price. Null when the trip has no such class or nothing is chosen. */
export const legOf = (trip, choice) => {
  const kind = trip.classes.find(({ key }) => key === choice.classKey);
  if (!kind || !choice.seats.length) return null;
  return { choice, trip, kind, seats: choice.seats, price: kind.price * choice.seats.length };
};

/** The moment a trip arrives, as the server wants it. A trip back leaves after that. */
export const arrivesAt = (trip) =>
  new Date(departsAt(trip).getTime() + (trip.durationMinutes ?? 0) * 60000).toISOString();

/** The other booking of a return trip, when `booking` is a part of one. */
export const otherHalf = (list, { pair } = {}) => pair && list.find(({ _id }) => _id === pair.other);
/** "trip there" or "trip back". */
export const halfName = ({ pair }) => `trip ${pair.leg}`;
