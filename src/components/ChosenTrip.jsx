import { Link } from "react-router-dom";
import { longDay, money } from "../utils/format";
import { MODES } from "../utils/modes";
import { seatsPage } from "../utils/returnTrips";
import { placesOf } from "../utils/seats";
import { arrivesText, routeOf } from "../utils/trips";

/** The trip there, while someone chooses the trip back. `day` is when they come back. */
const ChosenTrip = ({ leg: { choice, trip, kind, seats, price }, day }) => {
  const places = placesOf({ selectedSeats: seats, item: kind.item });
  return (
    <section
      aria-label="Your trip there"
      className="flex flex-wrap items-center justify-between gap-x-7 gap-y-3 rounded-panel bg-panel p-6 max-[420px]:p-5"
    >
      <div className="flex min-w-0 flex-col gap-1">
        <p className="font-semibold">Your trip there</p>
        <p className="t-route">{routeOf(trip)}</p>
        <p>
          {longDay(trip.departureDate)}, {trip.departureTime}
          {trip.durationMinutes > 0 && ` to ${arrivesText(trip)}`}
          <br />
          {MODES[trip.transportType]?.label}, {trip.vendorName}, {places.charAt(0).toLowerCase() + places.slice(1)}
        </p>
      </div>
      <div className="flex items-center gap-5">
        <span className="t-time">{money(price)}</span>
        <Link to={seatsPage(choice, day)} className="link" aria-label="Change your trip there">
          Change
        </Link>
      </div>
    </section>
  );
};

export default ChosenTrip;
