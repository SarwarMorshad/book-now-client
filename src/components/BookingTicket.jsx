import { clock, useCountdown } from "../hooks/useCountdown";
import { money } from "../utils/format";
import { isTripCancelled, refundText } from "../utils/refunds";
import { capital, seatsOf } from "../utils/seats";
import { halfName } from "../utils/returnTrips";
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

const endOf = (booking) => {
  if (booking.status !== "ticketCancelled") return ENDED[booking.status] ?? ["Not booked", ""];
  return [isTripCancelled(booking) ? "Trip cancelled" : "Cancelled", refundText(booking)];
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

const Stub = ({ booking, isHalf }) => {
  // The two halves of a return trip have one button for both.
  if (booking.status === "held")
    return isHalf ? <p className="t-time">{money(booking.totalPrice)}</p> : <Held booking={booking} />;
  if (booking.status === "paid") {
    return (
      <>
        <Status look="done" className="text-cream">
          Paid
        </Status>
        <div className="flex flex-col items-center gap-1">
          <Button to={`/my-bookings/${booking._id}/ticket`} variant="light">
            Open ticket
          </Button>
          {booking.refundNow && (
            <Button to={`/my-bookings/${booking._id}/manage`} variant="text">
              Manage booking
            </Button>
          )}
        </div>
      </>
    );
  }
  const [title, note] = endOf(booking);
  return (
    <>
      <Status look="off">{title}</Status>
      {note && <p className="t-small text-right">{note}</p>}
    </>
  );
};

/** A booking drawn as a ticket: its colour and stub follow the booking's state. `isHalf` when it is shown with the other half. */
const BookingTicket = ({ booking, isHalf }) => (
  <Ticket
    trip={booking.ticket}
    kind={KIND[booking.status] ?? "off"}
    label={isHalf && capital(halfName(booking))}
    seats={`${seatsOf(booking)}, ${bookingNumber(booking)}`}
  >
    <Stub booking={booking} isHalf={isHalf} />
  </Ticket>
);

export default BookingTicket;
