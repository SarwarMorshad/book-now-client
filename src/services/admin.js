import api from "./api";

// Long lists come page by page, for { text, show, page }.
const pageOf = (path) => async (params) => (await api.get(path, { params })).data;
export const getTicketPage = pageOf("/admin/tickets");
export const getPeoplePage = pageOf("/admin/users");
export const getBookingPage = pageOf("/admin/bookings");

/** A regular trip is on the same list as the others, but has weekdays. The admin decides about all of its days at once. */
export const isRegular = ({ days }) => Boolean(days);
const pathOf = (ticket) => `/admin/${isRegular(ticket) ? "regular-trips" : "tickets"}/${ticket._id}`;

// `seen` tells the server which version the admin looked at. It refuses when the vendor changed the trip since.
const judge = (verdict) => (ticket) => api.patch(`${pathOf(ticket)}/${verdict}`, { seen: ticket.updatedAt ?? null });
export const approveTicket = judge("approve");
export const rejectTicket = judge("reject");
/** Everyone who paid gets all of their money back. */
export const cancelAnyTrip = (id) => api.patch(`/admin/tickets/${id}/cancel`);
export const toggleOnHome = (ticket) => api.patch(`${pathOf(ticket)}/advertise`);

export const setRole = (id, role) => api.patch(`/admin/users/${id}/role`, { role });
export const blockVendor = (id) => api.patch(`/admin/users/${id}/fraud`);
export const unblockVendor = (id) => api.patch(`/admin/users/${id}/remove-fraud`);

export const sendRefunds = () => api.post("/admin/refunds/send");
