import api from "./api";

// Trips that run on the same days every week.
export const getRegularTrips = async () => (await api.get("/regular-trips")).data.regularTrips;
/** One regular trip (`regular`) with its coming days (`days`). Admins can open any, vendors their own. */
export const getRegularTrip = async (id, { isAdmin = false } = {}) => {
  const { regular, days } = (await api.get(`${isAdmin ? "/admin" : ""}/regular-trips/${id}`)).data;
  return { regular, days };
};
export const addRegularTrip = (trip) => api.post("/regular-trips", trip);
export const updateRegularTrip = (id, trip) => api.put(`/regular-trips/${id}`, trip);
/** Days nobody has booked go off sale. The others still run. */
export const stopRegularTrip = (id) => api.patch(`/regular-trips/${id}/stop`);
