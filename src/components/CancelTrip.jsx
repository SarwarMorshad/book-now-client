import ActionButton from "./ActionButton";
import CancelDetails from "./CancelDetails";

const NOTES = [
  "Everyone who booked loses their seats and gets all of their money back.",
  "We don't message them yet, so call them. Their numbers stay in Bookings.",
  "You can't undo this.",
];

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
      body: <CancelDetails trip={ticket} notes={NOTES} />,
      yes: "Cancel trip",
      no: "Keep it",
    }}
  >
    Cancel trip
  </ActionButton>
);

export default CancelTrip;
