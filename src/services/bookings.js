import api from "./api";

// The server says how many seconds are left to pay. Turned into a time on this computer, so a clock that is
// set wrong does not matter.
const withPayBy = (booking) =>
  booking.secondsLeft ? { ...booking, payBy: Date.now() + booking.secondsLeft * 1000 } : booking;

export const getMyBookings = async () => (await api.get("/bookings/my-bookings")).data.bookings.map(withPayBy);
export const createBooking = async (booking) => withPayBy((await api.post("/bookings", booking)).data.booking);
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`);
/** `refund` is the amount we showed. The server refuses when it would now be less. */
export const cancelTicket = (id, refund) => api.patch(`/bookings/${id}/cancel-ticket`, { refund });

// Vendor
/** `code` is what the QR of a ticket holds, or a booking number. */
export const checkTicket = async (code) => (await api.post("/bookings/check", { code })).data;
export const boardPassengers = (id) => api.patch(`/bookings/${id}/board`);
/** `paid` bookings, and the ones that were `cancelled` after paying. */
export const getVendorBookings = async () => {
  const { bookings, cancelled } = (await api.get("/bookings/vendor")).data;
  return { paid: bookings, cancelled };
};
