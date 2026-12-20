import api from "./api";

export const getTickets = async () => (await api.get("/tickets")).data.tickets;
export const getTicket = async (id) => (await api.get(`/tickets/${id}`)).data.ticket;

// Vendor
export const getVendorTickets = async () => (await api.get("/tickets/vendor/my-tickets")).data.tickets;
export const addTicket = (ticket) => api.post("/tickets", ticket);
export const updateTicket = (id, changes) => api.patch(`/tickets/${id}`, changes);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);
