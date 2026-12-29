import { clock, useCountdown } from "../hooks/useCountdown";
import { money } from "../utils/format";
import { isTripCancelled } from "../utils/refunds";
import { halfName } from "../utils/returnTrips";
import BookingTicket from "./BookingTicket";
import Button from "./Button";
import { HalfNote } from "./OtherHalf";

/** Both trips are paid for at once, so there is one button. */
const PayStrip = ({ booking }) => {
  const left = useCountdown(booking.payBy);
  if (!left) return <HalfNote title="Time ran out">You were not charged.</HalfNote>;
  return (
    <HalfNote
      title={`Pay within ${clock(left)}`}
      action={
        <Button to={`/my-bookings/${booking._id}/pay`} variant="dark">
          Pay now
        </Button>
      }
    >
      {money(booking.pair.total)} for both trips
    </HalfNote>
  );
};

/** When the vendor or an admin cancelled one trip, the other one can go back for free. */
const FreeStrip = ({ legs }) => {
  const off = legs.find(isTripCancelled);
  const left = legs.find(({ status, pair, refundNow }) => status === "paid" && pair.isFree && refundNow);
  if (!off || !left) return null;
  const who = off.cancelledBy === "vendor" ? off.ticket?.vendorName : "";
  const name = halfName(left);
  return (
    <HalfNote
      title={`${who || "Book Now"} cancelled your ${halfName(off)}.`}
      action={
        <Button to={`/my-bookings/${left._id}/manage/cancel`} variant="quiet">
          Cancel {name}
        </Button>
      }
    >
      You can keep your {name}, or cancel it now and get all {money(left.refundNow.amount + (left.feesPaid ?? 0))} back.
    </HalfNote>
  );
};

/** The two bookings of a return trip, the trip there first. */
const ReturnTicket = ({ legs }) => {
  const [there] = legs;
  const isHeld = there.status === "held";
  return (
    <div className="flex flex-col gap-2 rounded-panel border-2 border-edge p-4 max-[420px]:p-2">
      <h3 className="font-semibold">
        Return trip{there.ticket && `, ${there.ticket.fromLocation} and ${there.ticket.toLocation}`}
      </h3>
      {isHeld ? <PayStrip booking={there} /> : <FreeStrip legs={legs} />}
      {legs.map((booking) => (
        <BookingTicket key={booking._id} booking={booking} isHalf />
      ))}
    </div>
  );
};

export default ReturnTicket;
