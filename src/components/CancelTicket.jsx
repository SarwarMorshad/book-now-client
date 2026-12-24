import { cancelTicket } from "../services/bookings";
import { count, money } from "../utils/format";
import { routeOf } from "../utils/trips";
import ActionButton from "./ActionButton";

const REFRESH = ["my-bookings", "payments", "tickets", "ticket", "seats"];

/** Cancels a paid ticket, after showing exactly what comes back. Shows nothing once the trip has left. */
const CancelTicket = ({ booking, after, ...props }) => {
  const { refundNow, quantity, item, ticket, totalPrice } = booking;
  if (!refundNow) return null;
  const { amount, percent } = refundNow;
  const back = amount
    ? `You get ${money(amount)} back, which is ${percent}% of ${money(totalPrice)}. It reaches your card in about 5 to 10 days.`
    : "The trip leaves in less than 6 hours, so you get no money back.";
  return (
    <ActionButton
      variant="quiet"
      run={() => cancelTicket(booking._id, amount)}
      done={({ data }) => data.message}
      refresh={REFRESH}
      after={after}
      confirm={{
        title: "Cancel this ticket?",
        body: `${routeOf(ticket)}, ${count(quantity, item ?? "seat")}. ${back} You can't undo this.`,
        yes: "Cancel ticket",
        no: "Keep my ticket",
      }}
      {...props}
    >
      Cancel ticket
    </ActionButton>
  );
};

export default CancelTicket;
