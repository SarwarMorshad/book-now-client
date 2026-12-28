import { queryOptions } from "@tanstack/react-query";
import { queryClient } from "../utils/queryClient";
import { getSeatPlan, getTicket } from "./tickets";

export const tripQuery = (id) => queryOptions({ queryKey: ["ticket", id], queryFn: () => getTicket(id) });
export const seatsQuery = (id) => queryOptions({ queryKey: ["seats", id], queryFn: () => getSeatPlan(id) });

const load = (id) => {
  queryClient.prefetchQuery(tripQuery(id));
  queryClient.prefetchQuery(seatsQuery(id));
  // The page's own code. If this fails, opening the page tries again.
  import("../pages/public/Trip").catch(() => {});
};

/** For a link to a trip: starts loading it when someone points at the link, so that it opens at once. */
export const loadsTrip = (id) => ({ onPointerEnter: () => load(id), onFocus: () => load(id) });
