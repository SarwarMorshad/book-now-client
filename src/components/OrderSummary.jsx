import { count, longDay, money } from "../utils/format";
import { seatsOf } from "../utils/seats";
import { arrivesText, routeOf } from "../utils/trips";

const Leg = ({ name, trip, booking, isFirst }) => {
  const { quantity, item, totalPrice } = booking;
  return (
    <>
      <div className={isFirst ? "" : "border-t-2 border-dashed border-forest pt-4"}>
        {name && <p className="mb-1 font-semibold">{name}</p>}
        <h2 className="t-route">{routeOf(trip)}</h2>
        <p className={name ? "mt-2" : "mt-4"}>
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
      </div>
      <div className={`flex justify-between gap-4 ${name ? "" : "border-t-2 border-dashed border-forest pt-4"}`}>
        <span>
          {count(quantity, item ?? "seat")} at {money(totalPrice / quantity)}
        </span>
        <span className="tabular-nums">{money(totalPrice)}</span>
      </div>
    </>
  );
};

/**
 * The trip and the seats being paid for, or both trips of a return trip in `legs`. Each has a `trip` and a `booking`.
 * That needs selectedSeats, item, className and totalPrice, and has the boarding point once one is chosen.
 */
const OrderSummary = ({ legs }) => {
  const isReturn = legs.length > 1;
  return (
    <aside
      aria-label={isReturn ? "Your return trip" : "Your trip"}
      className="flex flex-[0_1_400px] flex-col gap-4 rounded-panel bg-sand p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-5"
    >
      {legs.map(({ trip, booking }, i) => (
        <Leg
          key={trip._id}
          name={isReturn && (i ? "Trip back" : "Trip there")}
          trip={trip}
          booking={booking}
          isFirst={!i}
        />
      ))}
      <div
        className={`flex items-baseline justify-between gap-4 ${isReturn ? "border-t-2 border-dashed border-forest pt-4" : ""}`}
      >
        You pay
        <span className="t-time">{money(legs.reduce((sum, { booking }) => sum + booking.totalPrice, 0))}</span>
      </div>
    </aside>
  );
};

export default OrderSummary;
