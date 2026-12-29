import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router-dom";
import { getMyBookings } from "../services/bookings";
import { otherHalf } from "../utils/returnTrips";

/** One of my own bookings, named in the address as :bookingId. `booking` is undefined when it isn't mine. `other` is the other half of a return trip. */
export const useBooking = () => {
  const { bookingId } = useParams();
  const query = useQuery({ queryKey: ["my-bookings"], queryFn: getMyBookings });
  const booking = query.data?.find((item) => item._id === bookingId);
  return { query, booking, other: booking && otherHalf(query.data, booking) };
};
