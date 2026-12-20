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
import { longDay, onDate } from "../../utils/format";
import { bookingNumber, hasLeft } from "../../utils/trips";

/** What has happened to a booking, and what comes next: [icon, title, note, still to come]. */
const stepsFor = ({ status, createdAt, updatedAt, paidAt, ticket: trip }) => {
  const vendor = trip?.vendorName ?? "the vendor";
  const sent = [TbCircleCheck, "Request sent", onDate(createdAt)];
  const accepted = [TbCircleCheck, `Accepted by ${vendor}`, ""];
  const ready = [TbCircle, "Ticket ready", "You can open it after you pay.", true];

  if (status === "rejected") return [sent, [TbCircleX, `Declined by ${vendor}`, "You were not charged."]];
  if (status === "paid") {
    return [
      sent,
      accepted,
      [TbCircleCheck, "Paid", onDate(paidAt ?? updatedAt)],
      [TbCircleCheck, "Ticket ready", "Open it and show it when you board."],
    ];
  }
  if (hasLeft(trip)) return [sent, [TbCircleX, "The trip has left", "You were not charged."]];
  if (status === "accepted") {
    const by = `Pay before it leaves on ${longDay(trip.departureDate)}, ${trip.departureTime}.`;
    return [sent, accepted, [TbClock, "Waiting for your payment", by], ready];
  }
  return [sent, [TbClock, `Waiting for ${vendor}`, "You can still cancel the request."], ready];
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
    {stepsFor(booking).map((step) => (
      <Step key={step[1]} step={step} />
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
        <Notice title="Log in first" action={<Button to="/login" state={{ from }}>Log in</Button>}>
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
