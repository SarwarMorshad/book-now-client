import { useId } from "react";
import { MODES } from "../utils/modes";
import { shortDay } from "../utils/format";
import { arrivesText, countriesOf, routeOf } from "../utils/trips";

/**
 * A trip drawn as a ticket. `kind` is sale, request, accepted, paid or off, and the
 * stub (children) says what can be done next.
 */
const Ticket = ({ trip, kind = "sale", seats, children }) => {
  const mode = MODES[trip?.transportType];
  const id = useId();
  return (
    <article aria-labelledby={id} className={`ticket ticket-${kind}`}>
      <div className="flex w-[88px] shrink-0 flex-col gap-2">
        <p className="t-time">{trip?.departureTime ?? "--:--"}</p>
        <p className="t-small ticket-soft">{shortDay(trip?.departureDate)}</p>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 id={id} className="t-route">
          {routeOf(trip)}
        </h3>
        <div className="t-small ticket-soft flex flex-wrap gap-x-[18px] gap-y-1">
          {mode && (
            <span className="inline-flex items-center gap-1.5">
              <mode.Icon size={20} aria-hidden />
              {mode.label}
            </span>
          )}
          {trip && <span>{countriesOf(trip)}</span>}
          {trip?.durationMinutes > 0 && <span>Arrives {arrivesText(trip)}</span>}
          {trip?.vendorName && <span>{trip.vendorName}</span>}
          {seats && <span>{seats}</span>}
        </div>
      </div>
      <div className="ticket-stub">{children}</div>
    </article>
  );
};

export default Ticket;
