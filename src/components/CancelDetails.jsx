import { longDay } from "../utils/format";
import { routeOf } from "../utils/trips";

/** What a cancel window shows: the trip in a box, then what to know before saying yes. `when` is for regular trips. */
const CancelDetails = ({ trip, when, notes }) => (
  <div className="flex flex-col gap-5">
    <div className="flex flex-col gap-1.5 rounded-control bg-panel px-4 py-3.5">
      <p className="t-route">{routeOf(trip)}</p>
      {trip && <p>{when ?? `${longDay(trip.departureDate)} at ${trip.departureTime}`}</p>}
    </div>
    <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-copper">
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  </div>
);

export default CancelDetails;
