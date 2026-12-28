import { useQuery } from "@tanstack/react-query";
import { seatsQuery } from "../services/tripQueries";
import { hasLeft } from "../utils/trips";

// Often enough to notice when someone else takes a seat. It rests while the page is in the background.
const REFRESH_MS = 15_000;

/** The trip with the free seats counted from the newest seat map, so that all numbers on the page agree. */
const withFree = (trip, { classes, taken }) => {
  const kinds = trip.classes.flatMap((kind) => {
    const plan = classes.find(({ key }) => key === kind.key);
    if (!plan) return [];
    const names = plan.sections.flatMap(({ rows }) => rows.flat()).filter(Boolean);
    return { ...kind, free: names.filter((name) => !taken.includes(name)).length };
  });
  return { ...trip, classes: kinds, quantity: kinds.reduce((sum, { free }) => sum + free, 0) };
};

/** The seat map of a trip, kept fresh while people choose. `trip` can still be loading. */
export const useSeats = (trip) => {
  const canSell = Boolean(trip) && !trip.isClosed && !hasLeft(trip);
  const seats = useQuery({
    ...seatsQuery(trip?._id),
    staleTime: 0,
    refetchInterval: REFRESH_MS,
    enabled: canSell,
  });
  return {
    seats,
    trip: canSell && seats.data ? withFree(trip, seats.data) : trip,
    isOffSale: seats.error?.response?.status === 404,
  };
};
