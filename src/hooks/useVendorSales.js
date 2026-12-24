import { useQuery } from "@tanstack/react-query";
import { getVendorBookings } from "../services/bookings";
import { getVendorTickets } from "../services/tickets";
import { keptOf } from "../utils/refunds";

/** A vendor's tickets, and their bookings by `paid` and `cancelled`, loaded together and shaped like one query. */
export const useVendorSales = () => {
  const tickets = useQuery({ queryKey: ["vendor-tickets"], queryFn: getVendorTickets });
  const bookings = useQuery({ queryKey: ["vendor-bookings"], queryFn: getVendorBookings });
  const failed = [tickets, bookings].find((query) => query.isError);
  const ready = tickets.isSuccess && bookings.isSuccess;
  return {
    isError: Boolean(failed),
    isPending: !failed && !ready,
    error: failed?.error,
    refetch: () => Promise.all([tickets.refetch(), bookings.refetch()]),
    data: ready ? { tickets: tickets.data, ...bookings.data } : undefined,
  };
};

export const seatsIn = (bookings) => bookings.reduce((sum, booking) => sum + booking.quantity, 0);
/** What the vendor keeps, without what was given back. */
export const moneyIn = (bookings) => bookings.reduce((sum, booking) => sum + keptOf(booking), 0);
