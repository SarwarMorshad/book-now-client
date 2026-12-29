import api from "./api";

/** One page of trips for { from, to, on, by, inClass, sort, page }, with how many fit and what they cost. */
export const searchTrips = async (params) => (await api.get("/tickets/search", { params })).data;
/** The trips for the home page, and an offer for each way to travel. */
export const getHomeTrips = async () => (await api.get("/tickets/home")).data;
/** What leaves a city on a day. Without them, the server starts at the next departure. */
export const getTimetable = async (params) => (await api.get("/tickets/timetable", { params })).data;
export const getTicket = async (id) => (await api.get(`/tickets/${id}`)).data.ticket;
/** The days of a regular trip with free seats. Empty for a trip that runs once. */
export const getTripDays = async (id) => (await api.get(`/tickets/${id}/days`)).data.days;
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
/** For a trip people have booked: they all get their money back. */
export const cancelTrip = (id) => api.patch(`/tickets/${id}/cancel`);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);
