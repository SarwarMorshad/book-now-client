import { useQuery } from "@tanstack/react-query";
import ActionButton from "../../components/ActionButton";
import DataTable, { TwoLines } from "../../components/DataTable";
import ListFilter from "../../components/ListFilter";
import Notice from "../../components/Notice";
import Phone from "../../components/Phone";
import QueryView from "../../components/QueryView";
import { BookingStatus } from "../../components/Status";
import { useListFilter } from "../../hooks/useListFilter";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getAllBookings, sendRefunds } from "../../services/admin";
import { count, money, onDate } from "../../utils/format";
import { seatsOf } from "../../utils/seats";
import { bookingNumber, routeOf } from "../../utils/trips";

const COLUMNS = [
  { label: "Booking", width: 17 },
  { label: "Traveller", width: 22 },
  { label: "Trip", width: 24 },
  { label: "Seats", width: 12 },
  { label: "Total", width: 10, num: true },
  { label: "Status", width: 15 },
];
const SHOW = [
  ["all", "All bookings"],
  ["held", "Waiting for payment"],
  ["paid", "Paid"],
  ["refunded", "Cancelled and refunded"],
  ["waiting", "Refund waiting"],
  ["unpaid", "Not paid"],
];
const is =
  (...statuses) =>
  (booking) =>
    statuses.includes(booking.status);
const TESTS = {
  held: is("held"),
  paid: is("paid"),
  refunded: is("ticketCancelled", "refunded"),
  waiting: (booking) => booking.refund?.status === "waiting",
  unpaid: is("expired", "cancelled"),
};
const textOf = ({ user, ticket, ...booking }) =>
  [bookingNumber(booking), user?.name, user?.email, routeOf(ticket), ticket?.vendorName].join(" ");

const noteFor = (booking) => {
  if (TESTS.waiting(booking)) return "Refund waiting";
  return booking.cancelledBy && `By the ${booking.cancelledBy}`;
};

/** Stripe did not take these the first time. Sending again never pays anyone twice. */
const WaitingRefunds = ({ bookings }) => {
  const waiting = bookings.filter(TESTS.waiting).length;
  if (!waiting) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-sand p-5">
      <p className="font-semibold">
        {count(waiting, "refund")} could not be sent. If this keeps happening, look at Stripe.
      </p>
      <ActionButton small run={sendRefunds} done={({ data }) => data.message} refresh={["all-bookings"]}>
        Send again
      </ActionButton>
    </div>
  );
};

const rowFor = (booking) => ({
  key: booking._id,
  cells: [
    <TwoLines top={bookingNumber(booking)} bottom={onDate(booking.createdAt)} />,
    <>
      <TwoLines top={booking.user?.name ?? "Deleted account"} bottom={booking.user?.email} />
      {booking.phone && <Phone number={booking.phone} />}
    </>,
    <TwoLines top={routeOf(booking.ticket)} bottom={booking.ticket?.vendorName} />,
    seatsOf(booking),
    booking.refund?.amount ? (
      <TwoLines top={money(booking.totalPrice)} bottom={`${money(booking.refund.amount)} back`} />
    ) : (
      money(booking.totalPrice)
    ),
    <>
      <BookingStatus status={booking.status} />
      {noteFor(booking) && <span className="t-small block text-mute">{noteFor(booking)}</span>}
    </>,
  ],
});

const Bookings = () => {
  const bookings = useQuery({ queryKey: ["all-bookings"], queryFn: getAllBookings });
  const { controls, apply } = useListFilter(textOf, TESTS);
  return (
    <>
      <DashboardHeading title="Bookings">Every booking, newest first.</DashboardHeading>
      {bookings.isSuccess && <WaitingRefunds bookings={bookings.data} />}
      <ListFilter label="Find a booking number or name" options={SHOW} {...controls} />
      <QueryView query={bookings} loading="Loading bookings">
        {(list) => {
          const shown = apply(list);
          if (!shown.length) return <Notice title="No bookings here">Try another search or show all bookings.</Notice>;
          return <DataTable label="All bookings" columns={COLUMNS} rows={shown.map(rowFor)} />;
        }}
      </QueryView>
    </>
  );
};

export default Bookings;
