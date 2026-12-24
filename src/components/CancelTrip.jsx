import { longDay } from "../utils/format";
import { routeOf } from "../utils/trips";
import ActionButton from "./ActionButton";

/** Cancels a trip people have booked. `run` does it, for the vendor or an admin. */
const CancelTrip = ({ ticket, run, refresh }) => (
  <ActionButton
    variant="bad"
    small
    run={() => run(ticket._id)}
    done={({ data }) => data.message}
    refresh={refresh}
    confirm={{
      title: "Cancel this trip?",
      body: `${routeOf(ticket)}, ${longDay(ticket.departureDate)} at ${ticket.departureTime}. Everyone who booked loses their seats and gets all of their money back. You can't undo this. We don't message them yet, so call them: their numbers stay in Bookings.`,
      yes: "Cancel trip",
      no: "Keep it",
    }}
  >
    Cancel trip
  </ActionButton>
);

export default CancelTrip;
