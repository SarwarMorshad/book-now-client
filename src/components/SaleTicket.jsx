import { loadsTrip } from "../services/tripQueries";
import { count } from "../utils/format";
import { otherDaysText } from "../utils/regularTrips";
import { classesOf, priceOf } from "../utils/seats";
import { hasLeft } from "../utils/trips";
import Button from "./Button";
import Status from "./Status";
import Ticket from "./Ticket";

/** A trip people can buy seats on. `to` is where its button goes, when that is not just its own page. */
const SaleTicket = ({ trip, to = `/tickets/${trip._id}` }) => {
  const left = hasLeft(trip);
  const open = !left && trip.quantity > 0;
  // Lists show a regular trip once, with the first day that has room.
  const note = trip.runsOn && otherDaysText(trip.runsOn);
  return (
    <Ticket trip={trip} kind={open ? "sale" : "off"} seats={classesOf(trip)} note={note}>
      <div>
        <p className="t-time">{priceOf(trip)}</p>
        {open && <p className="t-small ticket-soft mt-1.5">{count(trip.quantity, "seat")} left</p>}
      </div>
      {open ? (
        <Button
          to={to}
          {...loadsTrip(trip._id)}
          aria-label={`Choose seats, ${trip.fromLocation} to ${trip.toLocation}`}
        >
          Choose seats
        </Button>
      ) : (
        <Status look="off">{left ? "Already left" : "Sold out"}</Status>
      )}
    </Ticket>
  );
};

export default SaleTicket;
