import { Link, Navigate } from "react-router-dom";
import BookingTicket from "../../components/BookingTicket";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { useBooking } from "../../hooks/useBooking";

/** Where "Not now" on the payment page leads. */
const NotPaid = () => {
  const { query, booking } = useBooking();
  return (
    <div className="page">
      <Title>Not paid yet</Title>
      <QueryView query={query} loading="Loading your booking">
        {() =>
          booking?.status !== "accepted" ? (
            <Navigate to="/my-bookings" replace />
          ) : (
            <>
              <h1 className="t-h1">You have not paid yet</h1>
              <p className="max-w-[48ch] text-xl">
                No money was taken. The vendor has still accepted your seats, so you can pay until the trip leaves.
              </p>
              <BookingTicket booking={booking} />
              <p>
                <Link to="/my-bookings" className="link">
                  Back to my bookings
                </Link>
              </p>
            </>
          )
        }
      </QueryView>
    </div>
  );
};

export default NotPaid;
