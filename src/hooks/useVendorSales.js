import { useQuery } from "@tanstack/react-query";
import { getRequests } from "../services/bookings";
import { getVendorTickets } from "../services/tickets";

/** A vendor's tickets and paid bookings, loaded together and shaped like one query. */
export const useVendorSales = () => {
  const tickets = useQuery({ queryKey: ["vendor-tickets"], queryFn: getVendorTickets });
  const requests = useQuery({ queryKey: ["requests"], queryFn: getRequests });
  const failed = [tickets, requests].find((query) => query.isError);
  const ready = tickets.isSuccess && requests.isSuccess;
  return {
    isError: Boolean(failed),
    isPending: !failed && !ready,
    error: failed?.error,
    refetch: () => Promise.all([tickets.refetch(), requests.refetch()]),
    data: ready
      ? { tickets: tickets.data, paid: requests.data.filter((booking) => booking.status === "paid") }
      : undefined,
  };
};

export const seatsIn = (bookings) => bookings.reduce((sum, booking) => sum + booking.quantity, 0);
export const moneyIn = (bookings) => bookings.reduce((sum, booking) => sum + booking.totalPrice, 0);
