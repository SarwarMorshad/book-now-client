import api from "./api";

export const getMyBookings = async () => (await api.get("/bookings/my-bookings")).data.bookings;
export const getSeats = async (ticketId) => {
  const { seatCount, bookedSeats } = (await api.get(`/bookings/seats/${ticketId}`)).data;
  return { seatCount, taken: bookedSeats.map(Number) };
};
export const createBooking = (booking) => api.post("/bookings", booking);
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`);

// Vendor
export const getRequests = async () => (await api.get("/bookings/vendor/requests")).data.bookings;
export const acceptBooking = (id) => api.patch(`/bookings/${id}/accept`);
export const declineBooking = (id) => api.patch(`/bookings/${id}/reject`);
