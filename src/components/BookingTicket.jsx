import { cancelBooking } from "../services/bookings";
import { money } from "../utils/format";
import { seatsOf } from "../utils/seats";
import { bookingNumber, hasLeft, routeOf } from "../utils/trips";
import ActionButton from "./ActionButton";
import Button from "./Button";
import Status from "./Status";
import Ticket from "./Ticket";

const KIND = { pending: "request", accepted: "accepted", paid: "paid", rejected: "off" };

const Stub = ({ booking }) => {
  const { _id, status, ticket: trip, totalPrice } = booking;

  if (status === "paid") {
    return (
      <>
        <Status look="done" className="text-cream">
          Paid
        </Status>
        <Button to={`/my-bookings/${_id}/ticket`} variant="light">
          Open ticket
        </Button>
      </>
    );
  }
  if (status === "rejected") {
    return (
      <>
        <Status look="off">Declined</Status>
        <p className="t-small text-right">You were not charged.</p>
      </>
    );
  }
  if (status === "accepted" && !hasLeft(trip)) {
    return (
      <>
        <div>
          <p className="font-semibold">Accepted</p>
          <p className="t-time">{money(totalPrice)}</p>
        </div>
        <Button to={`/my-bookings/${_id}/pay`} variant="dark">
          Pay now
        </Button>
      </>
    );
  }
  if (status === "accepted") return <Status look="off">Left without payment</Status>;
  return (
    <>
      <Status look="waiting">Waiting</Status>
      <ActionButton
        variant="quiet"
        run={() => cancelBooking(_id)}
        done="Request cancelled"
        refresh={["my-bookings", "tickets", "ticket", "seats"]}
        confirm={{
          title: "Cancel this request?",
          body: `${routeOf(trip)}, ${seatsOf(booking)}. The seats go back on sale and you can't undo this.`,
          yes: "Cancel request",
          no: "Keep it",
        }}
      >
        Cancel request
      </ActionButton>
    </>
  );
};

/** A booking drawn as a ticket: its colour and stub follow the booking's state. */
const BookingTicket = ({ booking }) => {
  const missed = booking.status === "accepted" && hasLeft(booking.ticket);
  return (
    <Ticket
      trip={booking.ticket}
      kind={missed ? "off" : KIND[booking.status]}
      seats={`${seatsOf(booking)}, ${bookingNumber(booking)}`}
    >
      <Stub booking={booking} />
    </Ticket>
  );
};

export default BookingTicket;
