import { shortDay } from "../utils/format";
import { MODES } from "../utils/modes";
import { routeOf } from "../utils/trips";
import { TwoLines } from "./DataTable";

/** A trip in a table: the route, then how and when it leaves. */
const TripCell = ({ trip, showMode }) => {
  const when = trip ? `${shortDay(trip.departureDate)}, ${trip.departureTime}` : "";
  const mode = showMode && MODES[trip?.transportType]?.label;
  return <TwoLines top={routeOf(trip)} bottom={mode ? `${mode}, ${when}` : when} />;
};

export default TripCell;
