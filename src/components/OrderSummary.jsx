import { count, longDay, money } from "../utils/format";
import { seatsOf } from "../utils/seats";
import { arrivesText, routeOf } from "../utils/trips";

/**
 * The trip and the seats being paid for. `booking` needs selectedSeats, item, className and totalPrice,
 * and has the boarding point once one is chosen.
 */
const OrderSummary = ({ trip, booking }) => {
  const { quantity, item, totalPrice } = booking;
  return (
    <aside className="flex flex-[0_1_400px] flex-col gap-4 rounded-panel bg-sand p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-5">
      <h2 className="t-route">{routeOf(trip)}</h2>
      <p>
        {longDay(trip.departureDate)}, {trip.departureTime}
        {trip.durationMinutes > 0 && ` to ${arrivesText(trip)}`}
        <br />
        {booking.boardingPoint && (
          <>
            Board at {booking.boardingPoint.place}, {booking.boardingPoint.time}
            <br />
          </>
        )}
        {trip.vendorName}
        <br />
        {seatsOf(booking)}
      </p>
      <div className="flex justify-between gap-4 border-t-2 border-dashed border-forest pt-4">
        <span>
          {count(quantity, item ?? "seat")} at {money(totalPrice / quantity)}
        </span>
        <span className="tabular-nums">{money(totalPrice)}</span>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        You pay<span className="t-time">{money(totalPrice)}</span>
      </div>
    </aside>
  );
};

export default OrderSummary;
