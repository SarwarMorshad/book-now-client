import ActionButton from "../../components/ActionButton";
import DataTable, { TwoLines } from "../../components/DataTable";
import ListFilter from "../../components/ListFilter";
import Notice from "../../components/Notice";
import Phone from "../../components/Phone";
import Pages from "../../components/Pages";
import QueryView from "../../components/QueryView";
import { BookingStatus } from "../../components/Status";
import { usePagedList } from "../../hooks/usePagedList";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getBookingPage, sendRefunds } from "../../services/admin";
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
const noteFor = (booking) => {
  const changes = booking.changes ?? [];
  if ([booking.refund, ...changes.map(({ back }) => back)].some((refund) => refund?.status === "waiting"))
    return "Refund waiting";
  return booking.cancelledBy && `By the ${booking.cancelledBy}`;
};

/** Stripe did not take these the first time. Sending again never pays anyone twice. */
const WaitingRefunds = ({ waiting }) => {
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
  const { query, controls, pages } = usePagedList("all-bookings", getBookingPage);
  return (
    <>
      <DashboardHeading title="Bookings">Every booking, newest first.</DashboardHeading>
      {query.isSuccess && <WaitingRefunds waiting={query.data.waitingRefunds} />}
      <ListFilter label="Find a booking number or name" options={SHOW} {...controls} />
      <QueryView query={query} loading="Loading bookings">
        {({ bookings }) =>
          bookings.length ? (
            <DataTable label="All bookings" columns={COLUMNS} rows={bookings.map(rowFor)} />
          ) : (
            <Notice title="No bookings here">Try another search or show all bookings.</Notice>
          )
        }
      </QueryView>
      <Pages {...pages} />
    </>
  );
};

export default Bookings;
