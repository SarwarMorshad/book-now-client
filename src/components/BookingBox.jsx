import { longDay } from "../utils/format";
import { bookingNumber, routeOf } from "../utils/trips";

/** The sand box beside a form: which booking it is about, then `children`. */
const BookingBox = ({ booking, children }) => {
  const trip = booking.ticket;
  return (
    <aside
      aria-label="Your booking"
      className="flex flex-[0_1_400px] flex-col gap-4 rounded-panel bg-sand p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-5 min-[821px]:sticky min-[821px]:top-24"
    >
      <div>
        <h2 className="t-route">{routeOf(trip)}</h2>
        <p className="mt-2">
          {longDay(trip.departureDate)}, {trip.departureTime}
          <br />
          {bookingNumber(booking)}
        </p>
      </div>
      {children}
    </aside>
  );
};

export default BookingBox;
