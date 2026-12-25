import api from "./api";

export const getAllTickets = async () => (await api.get("/admin/tickets")).data.tickets;
// `seen` tells the server which version the admin looked at. It refuses when the vendor changed the trip since.
const judge = (verdict) => (ticket) =>
  api.patch(`/admin/tickets/${ticket._id}/${verdict}`, { seen: ticket.updatedAt ?? null });
export const approveTicket = judge("approve");
export const rejectTicket = judge("reject");
/** Everyone who paid gets all of their money back. */
export const cancelAnyTrip = (id) => api.patch(`/admin/tickets/${id}/cancel`);
export const toggleOnHome = (id) => api.patch(`/admin/tickets/${id}/advertise`);

export const getPeople = async () => (await api.get("/admin/users")).data.users;
export const setRole = (id, role) => api.patch(`/admin/users/${id}/role`, { role });
export const blockVendor = (id) => api.patch(`/admin/users/${id}/fraud`);
export const unblockVendor = (id) => api.patch(`/admin/users/${id}/remove-fraud`);

export const getAllBookings = async () => (await api.get("/admin/bookings")).data.bookings;
export const sendRefunds = () => api.post("/admin/refunds/send");
