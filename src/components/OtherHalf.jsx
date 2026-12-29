import { longDay } from "../utils/format";
import { routeOf } from "../utils/trips";

/** A note about the two halves of a return trip. `action` is a button beside it. */
export const HalfNote = ({ title, children, action }) => (
  <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-control bg-panel p-3.5">
    <div className="min-w-0">
      <p className="break-words font-semibold">{title}</p>
      <p>{children}</p>
    </div>
    {action}
  </div>
);

/** "Hamburg to Berlin on Sunday 3 January". */
export const HalfName = ({ booking: { ticket } }) => (
  <>
    {routeOf(ticket)} on {longDay(ticket.departureDate)}
  </>
);
