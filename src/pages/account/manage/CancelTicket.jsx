import { useNavigate } from "react-router-dom";
import ActionButton from "../../../components/ActionButton";
import BookingBox from "../../../components/BookingBox";
import Button from "../../../components/Button";
import Sum from "../../../components/Sum";
import { useChange } from "../../../hooks/useChange";
import { cancelTicket } from "../../../services/bookings";
import { money } from "../../../utils/format";
import { placesOf } from "../../../utils/seats";
import Option from "./Option";

/** Everyone on the ticket with their seat. Older bookings have no names. */
const whoLoses = ({ passengers = [], selectedSeats, quantity, item = "seat" }) =>
  passengers.length
    ? passengers.map(({ name }, i) => (selectedSeats[i] ? `${name}, ${item} ${selectedSeats[i]}` : name))
    : [placesOf({ selectedSeats, quantity, item })];

/** Cancels a paid ticket, after showing exactly what comes back. */
const CancelTicket = () => {
  const { booking } = useChange();
  const navigate = useNavigate();
  const { amount, percent } = booking.refundNow;
  const side = (
    <BookingBox booking={booking}>
      <Sum
        lines={[
          ["You paid", money(booking.totalPrice)],
          [`Cancelling fee (${100 - percent}%)`, `-${money(booking.totalPrice - amount)}`],
        ]}
        total={["You get back", money(amount)]}
      />
      <ActionButton
        variant="dark"
        run={() => cancelTicket(booking._id, amount)}
        done={({ data }) => data.message}
        refresh={["my-bookings", "payments", "tickets", "ticket", "seats"]}
        after={() => navigate("/my-bookings", { replace: true })}
      >
        Cancel ticket
      </ActionButton>
      <Button to={`/my-bookings/${booking._id}/manage`} variant="quiet" className="!border-forest">
        Keep my ticket
      </Button>
      <p>
        {amount
          ? "The money reaches your card in about 5 to 10 days."
          : "The trip leaves in less than 6 hours, so no money comes back."}
      </p>
    </BookingBox>
  );
  return (
    <Option title="Cancel ticket" isFree side={side}>
      <div className="flex flex-col gap-3">
        <p>This cancels the seats of everyone on this ticket.</p>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 marker:text-copper">
          {whoLoses(booking).map((who) => (
            <li key={who}>{who}</li>
          ))}
        </ul>
        <p className="font-semibold">You can't undo this.</p>
      </div>
    </Option>
  );
};

export default CancelTicket;
