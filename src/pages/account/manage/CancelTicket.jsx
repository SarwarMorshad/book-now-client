import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import BookingBox from "../../../components/BookingBox";
import Button from "../../../components/Button";
import ChoiceCard, { ChoiceCards } from "../../../components/ChoiceCard";
import { FormError } from "../../../components/Form";
import { HalfName, HalfNote } from "../../../components/OtherHalf";
import Sum from "../../../components/Sum";
import { useChange } from "../../../hooks/useChange";
import { errorText } from "../../../services/api";
import { cancelTicket } from "../../../services/bookings";
import { count, money } from "../../../utils/format";
import { isTripCancelled, refundFor } from "../../../utils/refunds";
import { halfName } from "../../../utils/returnTrips";
import { placesOf } from "../../../utils/seats";
import Option from "./Option";

const listOf = (names) => new Intl.ListFormat("en-GB").format(names);

/** Who sits on a seat: "Lena Vogt", or "Seat A1" for older bookings without names. */
const riderOn = ({ selectedSeats, passengers = [], item }, seat) =>
  passengers[selectedSeats.indexOf(seat)]?.name ?? placesOf({ selectedSeats: [seat], item });

/** Everyone in the booking with what comes back for their seat, to choose one, some or all. */
const People = ({ chosen, onChoose }) => {
  const { booking } = useChange();
  const { selectedSeats, passengers = [], item = "seat" } = booking;
  const isAll = chosen.length === selectedSeats.length;
  const backFor = (seats) => {
    const { amount } = refundFor(booking, seats);
    return amount ? `${money(amount)} back` : "Nothing back";
  };
  const toggle = (seat) =>
    onChoose(selectedSeats.filter((one) => (one === seat ? !chosen.includes(one) : chosen.includes(one))));
  return (
    <div className="flex w-full flex-col gap-3">
      <p id="who" className="font-semibold">
        Whose {item} do you want to cancel?
      </p>
      <ChoiceCards type="checkbox" aria-labelledby="who">
        {selectedSeats.map((seat) => (
          <ChoiceCard
            key={seat}
            type="checkbox"
            title={riderOn(booking, seat)}
            note={passengers.length > 0 && placesOf({ selectedSeats: [seat], item })}
            side={backFor(1)}
            checked={chosen.includes(seat)}
            onChange={() => toggle(seat)}
          />
        ))}
        <ChoiceCard
          type="checkbox"
          title="Everyone"
          note="The whole ticket"
          side={backFor(selectedSeats.length)}
          checked={isAll}
          onChange={() => onChoose(isAll ? [] : selectedSeats)}
        />
      </ChoiceCards>
    </div>
  );
};

/** What cancelling the `chosen` seats means, before someone does it. */
const Meaning = ({ chosen }) => {
  const { booking } = useChange();
  const { selectedSeats, passengers = [], item = "seat" } = booking;
  const staying = selectedSeats.filter((seat) => !chosen.includes(seat));
  const text = () => {
    if (staying.length) {
      const places = `${item}${staying.length > 1 ? "s" : ""}`;
      if (!passengers.length) return `You keep ${places} ${listOf(staying)}.`;
      const names = listOf(staying.map((seat) => riderOn(booking, seat)));
      return `${names} ${staying.length > 1 ? "keep" : "keeps"} ${places} ${listOf(staying)}.`;
    }
    if (selectedSeats.length > 1) return "";
    const place = placesOf(booking);
    const name = passengers[0]?.name;
    return `This cancels ${place.charAt(0).toLowerCase()}${place.slice(1)}${name ? ` of ${name}` : ""}.`;
  };
  return (
    <div className="flex flex-col gap-1">
      {text() && <p className="break-words">{text()}</p>}
      <p className="font-semibold">You can't undo this.</p>
    </div>
  );
};

/** For half of a return trip: what happens to the other half. */
const OtherTrip = () => {
  const { booking, other } = useChange();
  if (booking.pair?.isFree) {
    const who = other?.cancelledBy === "vendor" ? other.ticket?.vendorName : "";
    return (
      <HalfNote title="You get all of your money back.">
        {who || "Book Now"} cancelled your {other && isTripCancelled(other) ? halfName(other) : "other trip"}, so
        cancelling your {halfName(booking)} costs nothing.
      </HalfNote>
    );
  }
  if (other?.status !== "paid" || !other.ticket) return null;
  return (
    <HalfNote title={`This cancels only your ${halfName(booking)}.`}>
      Your {halfName(other)}, <HalfName booking={other} />, stays booked.
    </HalfNote>
  );
};

/** Cancels the whole ticket or some of its seats, after showing exactly what comes back. */
const CancelTicket = () => {
  const { booking } = useChange();
  const { _id, selectedSeats, quantity, item = "seat" } = booking;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const canChoose = selectedSeats.length > 1;
  const [picked, setPicked] = useState([]);
  const chosen = canChoose ? picked.filter((seat) => selectedSeats.includes(seat)) : selectedSeats;
  const isAll = chosen.length === selectedSeats.length;
  const { price, amount, percent } = refundFor(booking, isAll ? quantity : chosen.length);
  // The fees they paid for changes come back too when the other half was cancelled for them.
  const fees = isAll && booking.pair?.isFree ? (booking.feesPaid ?? 0) : 0;

  const cancel = useMutation({
    mutationFn: () => cancelTicket(_id, amount, isAll ? undefined : chosen),
    onSuccess: ({ message, refund, booking: left }) => {
      // Leave first: the page would show the cancel button for those who stay.
      if (isAll) {
        toast.success(message);
        navigate("/my-bookings", { replace: true });
      } else {
        queryClient.setQueryData(["my-bookings"], (list) => list?.map((b) => (b._id === _id ? left : b)));
        const who = listOf(chosen.map((seat) => riderOn(booking, seat)));
        const what = placesOf({ selectedSeats: chosen, item });
        const title = `${what}${booking.passengers?.length ? ` of ${who}` : ""} ${chosen.length > 1 ? "are" : "is"} cancelled.`;
        navigate(`/my-bookings/${_id}/ticket`, { replace: true, state: { cancelled: { title, ...refund } } });
      }
    },
    // It often fails because something changed meanwhile, so show how things are now either way.
    onSettled: () =>
      ["my-bookings", "payments", "tickets", "ticket", "seats"].forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
  });

  const label = () => {
    if (!chosen.length) return `Cancel ${item}s`;
    return isAll ? "Cancel ticket" : `Cancel ${count(chosen.length, item)}`;
  };
  const note = () => {
    if (!chosen.length) return `Choose whose ${item} to cancel first.`;
    return amount
      ? "The money reaches your card in about 5 to 10 days."
      : "The trip leaves in less than 6 hours, so no money comes back.";
  };
  const side = (
    <BookingBox booking={booking}>
      {(chosen.length > 0 || isAll) && (
        <Sum
          lines={[
            [placesOf({ selectedSeats: chosen, quantity, item }), money(price)],
            percent < 100 && [`Cancelling fee (${100 - percent}%)`, `-${money(price - amount)}`],
            fees > 0 && ["Fees for changes", money(fees)],
          ].filter(Boolean)}
          total={["You get back", money(amount + fees)]}
        />
      )}
      <FormError>{cancel.isError && errorText(cancel.error)}</FormError>
      <Button
        variant="dark"
        disabled={cancel.isPending || (canChoose && !chosen.length)}
        onClick={() => cancel.mutate()}
      >
        {cancel.isPending ? "One moment…" : label()}
      </Button>
      <Button to={`/my-bookings/${_id}/manage`} variant="quiet" className="!border-forest">
        Keep my ticket
      </Button>
      <p>{note()}</p>
    </BookingBox>
  );
  return (
    <Option title="Cancel ticket" isFree side={side}>
      <OtherTrip />
      {canChoose && <People chosen={chosen} onChoose={setPicked} />}
      {(chosen.length > 0 || !canChoose) && <Meaning chosen={chosen} />}
    </Option>
  );
};

export default CancelTicket;
