import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getMyBookings } from "../services/bookings";

/** One of my own bookings, named in the address as :bookingId. `booking` is undefined when it isn't mine. */
export const useBooking = () => {
  const { bookingId } = useParams();
  const query = useQuery({ queryKey: ["my-bookings"], queryFn: getMyBookings });
  return { query, booking: query.data?.find((item) => item._id === bookingId) };
};
