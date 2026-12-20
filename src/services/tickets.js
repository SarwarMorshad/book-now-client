import api from "./api";

export const getTickets = async () => (await api.get("/tickets")).data.tickets;
export const getTicket = async (id) => (await api.get(`/tickets/${id}`)).data.ticket;
/** How every class of a trip looks inside, and which seats are taken. */
export const getSeatPlan = async (id) => {
  const { classes, taken } = (await api.get(`/tickets/${id}/seats`)).data;
  return { classes, taken };
};

// Vendor
export const getClassGuide = async () => (await api.get("/tickets/classes")).data.classes;
export const getVendorTickets = async () => (await api.get("/tickets/vendor/my-tickets")).data.tickets;
export const addTicket = (ticket) => api.post("/tickets", ticket);
export const updateTicket = (id, changes) => api.patch(`/tickets/${id}`, changes);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);
