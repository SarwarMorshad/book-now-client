import api from "./api";

export const getAllTickets = async () => (await api.get("/admin/tickets")).data.tickets;
export const approveTicket = (id) => api.patch(`/admin/tickets/${id}/approve`);
export const rejectTicket = (id) => api.patch(`/admin/tickets/${id}/reject`);
/** Everyone who paid gets all of their money back. */
export const cancelAnyTrip = (id) => api.patch(`/admin/tickets/${id}/cancel`);
export const toggleOnHome = (id) => api.patch(`/admin/tickets/${id}/advertise`);

export const getPeople = async () => (await api.get("/admin/users")).data.users;
export const setRole = (id, role) => api.patch(`/admin/users/${id}/role`, { role });
export const blockVendor = (id) => api.patch(`/admin/users/${id}/fraud`);
export const unblockVendor = (id) => api.patch(`/admin/users/${id}/remove-fraud`);

export const getAllBookings = async () => (await api.get("/admin/bookings")).data.bookings;
export const sendRefunds = () => api.post("/admin/refunds/send");
