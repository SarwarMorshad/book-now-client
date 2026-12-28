import { longDay, money } from "../utils/format";
import { bookingNumber, routeOf } from "../utils/trips";
import ChangeList from "./ChangeList";

/** The booking, what changes and what it costs (no `fee`: it can't change any more). `children` is the button below. */
const ChangeSummary = ({ booking, items, fee, className = "", children }) => {
  const trip = booking.ticket;
  return (
    <aside
      aria-label="Your booking"
      className={`flex flex-[0_1_400px] flex-col gap-4 rounded-panel bg-sand p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-5 min-[821px]:sticky min-[821px]:top-24 ${className}`}
    >
      <div>
        <h2 className="t-route">{routeOf(trip)}</h2>
        <p className="mt-2">
          {longDay(trip.departureDate)}, {trip.departureTime}
          <br />
          {bookingNumber(booking)}
        </p>
      </div>
      {fee && (
        <div className="flex flex-col gap-4 border-t-2 border-dashed border-forest pt-4">
          {items.length ? <ChangeList items={items} /> : <p>Nothing changed yet.</p>}
        </div>
      )}
      {items.length > 0 && (
        <div className="flex items-baseline justify-between gap-4 border-t-2 border-dashed border-forest pt-4">
          Processing fee<span className="t-time">{money(fee)}</span>
        </div>
      )}
      {children}
    </aside>
  );
};

export default ChangeSummary;
