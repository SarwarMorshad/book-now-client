import api from "./api";

/** The cities people can travel between. The list only changes when the server does, so once a visit is enough. */
export const placesQuery = {
  queryKey: ["places"],
  queryFn: async () => (await api.get("/places")).data.places,
  staleTime: Infinity,
};
