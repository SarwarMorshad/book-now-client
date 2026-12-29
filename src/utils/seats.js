import { count, money } from "./format";

export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Seats A5, A6" or "Cabin B3". */
export const placesOf = ({ selectedSeats, quantity, item = "seat" }) => {
  if (!selectedSeats?.length) return count(quantity, item);
  return `${capital(item)}${selectedSeats.length > 1 ? "s" : ""} ${selectedSeats.join(", ")}`;
};

/** The same with the class in front: "1st class, seats A5, A6". */
export const seatsOf = (booking) => {
  const places = placesOf(booking);
  if (!booking.className) return places;
  return `${booking.className}, ${places.charAt(0).toLowerCase()}${places.slice(1)}`;
};

/** "From €9" when a trip has classes with different prices. */
export const priceOf = ({ classes = [], price }) =>
  classes.some((kind) => kind.price !== price) ? `From ${money(price)}` : money(price);

/** The classes of a trip in a few words, for lists. */
export const classesOf = ({ classes = [] }) =>
  classes.length > 3 ? `${classes.length} classes` : classes.map(({ name }) => name).join(", ");
