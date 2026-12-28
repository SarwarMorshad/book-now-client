import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TbCircle, TbCircleCheck, TbCircleX, TbClock } from "react-icons/tb";
import { useAuth } from "../../auth/AuthContext";
import Band from "../../components/Band";
import BookingTicket from "../../components/BookingTicket";
import Button from "../../components/Button";
import { Field } from "../../components/Form";
import Loading from "../../components/Loading";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { getMyBookings } from "../../services/bookings";
import { onDate } from "../../utils/format";
import { isTripCancelled, refundText } from "../../utils/refunds";
import { placesOf } from "../../utils/seats";
import { bookingNumber } from "../../utils/trips";

/** What has happened to a booking, and what comes next: [icon, title, note, still to come]. */
const stepsFor = (booking) => {
  const { status, createdAt, updatedAt, paidAt, cancelledAt } = booking;
  const isOff = isTripCancelled(booking);
  const chosen = [TbCircleCheck, "Seats chosen", onDate(createdAt)];
  const ENDED = {
    expired: [TbCircleX, "Time to pay ran out", "You were not charged."],
    cancelled: [TbCircleX, "Seats let go", "You were not charged."],
    refunded: [TbCircleX, "Paid too late", "Someone else had the seats by then, so we gave your money back."],
  };
  if (status === "paid") {
    return [
      chosen,
      [TbCircleCheck, "Paid", onDate(paidAt ?? updatedAt)],
      ...(booking.changes ?? []).map((change) => [
        TbCircleCheck,
        change.cancelled ? `${placesOf({ ...booking, selectedSeats: change.cancelled })} cancelled` : "Changed",
        onDate(change.paidAt),
      ]),
      [TbCircleCheck, "Ticket ready", "Open it and show it when you board."],
    ];
  }
  if (status === "ticketCancelled") {
    return [
      chosen,
      [TbCircleCheck, "Paid", onDate(paidAt)],
      [TbCircleX, isOff ? "Trip cancelled" : "Ticket cancelled", onDate(cancelledAt)],
      [booking.refund?.status === "waiting" ? TbClock : TbCircleCheck, "Refund", refundText(booking)],
    ];
  }
  if (isOff) {
    const note = status === "refunded" ? "We gave your money back." : "You were not charged.";
    return [chosen, [TbCircleX, "Trip cancelled", note]];
  }
  if (ENDED[status]) return [chosen, ENDED[status]];
  return [
    chosen,
    [TbClock, "Waiting for your payment", "Pay within 15 minutes of choosing your seats."],
    [TbCircle, "Ticket ready", "You can open it after you pay.", true],
  ];
};

const Step = ({ step }) => {
  const [Icon, title, note, later] = step;
  return (
    <li className={`flex gap-3.5 ${later ? "text-mute" : ""}`}>
      <Icon size={26} className="shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        {note && <p className="t-small">{note}</p>}
      </div>
    </li>
  );
};

const History = ({ booking }) => (
  <ol className="flex flex-col gap-5">
    {stepsFor(booking).map((step, i) => (
      <Step key={i} step={step} />
    ))}
  </ol>
);

const Result = ({ number }) => {
  const bookings = useQuery({ queryKey: ["my-bookings"], queryFn: getMyBookings });
  const wanted = `BN-${number.replace(/^BN-?/i, "").toUpperCase()}`;
  return (
    <QueryView query={bookings} loading="Finding your booking">
      {(list) => {
        const booking = list.find((item) => bookingNumber(item) === wanted);
        if (!booking) {
          return (
            <Notice title={`We can't find ${number}`} action={<Button to="/my-bookings">Open my bookings</Button>}>
              Check the number. It must be a booking made with this account.
            </Notice>
          );
        }
        return (
          <>
            <BookingTicket booking={booking} />
            <History booking={booking} />
          </>
        );
      }}
    </QueryView>
  );
};

const Track = () => {
  const { user, loading } = useAuth();
  const [params, setParams] = useSearchParams();
  const number = params.get("number")?.trim() ?? "";

  const find = (event) => {
    event.preventDefault();
    setParams({ number: new FormData(event.currentTarget).get("number").trim() });
  };

  const body = () => {
    if (loading) return <Loading />;
    if (!user) {
      const from = { pathname: "/track", search: number && `?${params}` };
      return (
        <Notice
          title="Log in first"
          action={
            <Button to="/login" state={{ from }}>
              Log in
            </Button>
          }
        >
          Only the person who made a booking can see it.
        </Notice>
      );
    }
    return (
      <>
        <form onSubmit={find} className="flex max-w-[620px] flex-wrap items-end gap-4">
          <Field
            label="Booking number"
            name="number"
            defaultValue={number}
            placeholder="BN-1A2B3C4D"
            required
            autoComplete="off"
            className="flex-[1_1_280px]"
          />
          <Button type="submit" className="min-h-[52px]">
            Find booking
          </Button>
        </form>
        {number && <Result number={number} />}
      </>
    );
  };

  return (
    <>
      <Title>Track a booking</Title>
      <Band title="Track a booking">Use the booking number from your ticket or your bookings page.</Band>
      <div className="page">{body()}</div>
    </>
  );
};

export default Track;
