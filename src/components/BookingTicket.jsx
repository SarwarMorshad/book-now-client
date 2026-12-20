import { clock, useCountdown } from "../hooks/useCountdown";
import { money } from "../utils/format";
import { seatsOf } from "../utils/seats";
import { bookingNumber } from "../utils/trips";
import Button from "./Button";
import Status from "./Status";
import Ticket from "./Ticket";

const KIND = { held: "accepted", paid: "paid" };
const ENDED = {
  expired: ["Time ran out", "You were not charged."],
  cancelled: ["Let go", "You were not charged."],
  refunded: ["Refunded", "Your money was given back."],
};

const Held = ({ booking }) => {
  const left = useCountdown(booking.payBy);
  if (!left) return <Status look="off">Time ran out</Status>;
  return (
    <>
      <div>
        <p className="font-semibold">Pay within {clock(left)}</p>
        <p className="t-time">{money(booking.totalPrice)}</p>
      </div>
      <Button to={`/my-bookings/${booking._id}/pay`} variant="dark">
        Pay now
      </Button>
    </>
  );
};

const Stub = ({ booking }) => {
  if (booking.status === "held") return <Held booking={booking} />;
  if (booking.status === "paid") {
    return (
      <>
        <Status look="done" className="text-cream">
          Paid
        </Status>
        <Button to={`/my-bookings/${booking._id}/ticket`} variant="light">
          Open ticket
        </Button>
      </>
    );
  }
  const [title, note] = ENDED[booking.status] ?? ["Not booked", ""];
  return (
    <>
      <Status look="off">{title}</Status>
      {note && <p className="t-small text-right">{note}</p>}
    </>
  );
};

/** A booking drawn as a ticket: its colour and stub follow the booking's state. */
const BookingTicket = ({ booking }) => (
  <Ticket
    trip={booking.ticket}
    kind={KIND[booking.status] ?? "off"}
    seats={`${seatsOf(booking)}, ${bookingNumber(booking)}`}
  >
    <Stub booking={booking} />
  </Ticket>
);

export default BookingTicket;
