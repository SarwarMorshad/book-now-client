import api from "./api";

// The server says how many seconds are left to pay. Turned into a time on this computer, so a clock that is
// set wrong does not matter.
const payBy = (held) => (held?.secondsLeft ? { ...held, payBy: Date.now() + held.secondsLeft * 1000 } : held);
const withPayBy = (booking) => payBy({ ...booking, change: payBy(booking.change) });

export const getMyBookings = async () => (await api.get("/bookings/my-bookings")).data.bookings.map(withPayBy);
/** Holds the seats. Gives the new bookings: one, or with a trip `back` two. */
export const createBooking = async (wanted) => {
  const { booking, back } = (await api.post("/bookings", wanted)).data;
  return [booking, back].filter(Boolean).map(withPayBy);
};
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`);
/**
 * Cancels the whole ticket, or only some `seats`. Then the reply has the `booking` that is left. `refund` is the
 * amount we showed. The server refuses when it would now be less.
 */
export const cancelTicket = async (id, refund, seats) =>
  (await api.patch(`/bookings/${id}/cancel-ticket`, { refund, seats })).data;

/** One page of the trips a booking can move to, for { classKey, page }. */
export const getOtherTrips = async (id, params) => (await api.get(`/bookings/${id}/other-trips`, { params })).data;
/**
 * Starts a change. `wanted` has the `fee` and price `difference` we showed. The booking changes once that is paid,
 * or at once when there is nothing to pay. Then it has no `change`.
 */
export const changeBooking = async (id, wanted) =>
  withPayBy((await api.post(`/bookings/${id}/change`, wanted)).data.booking);
export const payForChange = async (id) => (await api.post(`/bookings/${id}/change/pay`)).data.clientSecret;
export const confirmChange = (id, paymentIntentId) => api.post(`/bookings/${id}/change/confirm`, { paymentIntentId });
export const stopChange = (id) => api.delete(`/bookings/${id}/change`);
export const changePhone = (id, phone) => api.patch(`/bookings/${id}/phone`, { phone });

// Vendor
/** `code` is what the QR of a ticket holds, or a booking number. */
export const checkTicket = async (code) => (await api.post("/bookings/check", { code })).data;
export const boardPassengers = (id) => api.patch(`/bookings/${id}/board`);
/** `paid` bookings, and the ones that were `cancelled` after paying. */
export const getVendorBookings = async () => {
  const { bookings, cancelled } = (await api.get("/bookings/vendor")).data;
  return { paid: bookings, cancelled };
};
