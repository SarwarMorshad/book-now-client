import { cancelTicket } from "../services/bookings";
import { money } from "../utils/format";
import { seatsOf } from "../utils/seats";
import ActionButton from "./ActionButton";
import CancelDetails from "./CancelDetails";

const REFRESH = ["my-bookings", "payments", "tickets", "ticket", "seats"];

const Row = ({ name, children }) => (
  <div className="flex justify-between gap-4">
    <dt>{name}</dt>
    <dd className="tabular-nums">{children}</dd>
  </div>
);

/** The sum behind a refund, ending in what comes back. */
const RefundSum = ({ paid, amount, percent }) => (
  <dl className="flex flex-col gap-2">
    <Row name="You paid">{money(paid)}</Row>
    <Row name={`Cancelling fee (${100 - percent}%)`}>-{money(paid - amount)}</Row>
    <div className="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-dashed border-edge pt-3.5 font-semibold">
      <dt>You get back</dt>
      <dd className="t-time tabular-nums">{money(amount)}</dd>
    </div>
  </dl>
);

/** Cancels a paid ticket, after showing exactly what comes back. Shows nothing once the trip has left. */
const CancelTicket = ({ booking, after, ...props }) => {
  const { refundNow, ticket, totalPrice } = booking;
  if (!refundNow) return null;
  const { amount, percent } = refundNow;
  const notes = [
    amount
      ? "The money reaches your card in about 5 to 10 days."
      : "The trip leaves in less than 6 hours, so no money comes back.",
    "Your place goes back on sale. You can't undo this.",
  ];
  return (
    <ActionButton
      variant="quiet"
      run={() => cancelTicket(booking._id, amount)}
      done={({ data }) => data.message}
      refresh={REFRESH}
      after={after}
      confirm={{
        title: "Cancel this ticket?",
        body: (
          <CancelDetails trip={ticket} seats={seatsOf(booking)} notes={notes}>
            <RefundSum paid={totalPrice} amount={amount} percent={percent} />
          </CancelDetails>
        ),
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
