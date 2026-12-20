import { useQuery } from "@tanstack/react-query";
import DataTable, { TwoLines } from "../../components/DataTable";
import ListFilter from "../../components/ListFilter";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import { BookingStatus } from "../../components/Status";
import { useListFilter } from "../../hooks/useListFilter";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getAllBookings } from "../../services/admin";
import { money, onDate } from "../../utils/format";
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
  ["refunded", "Refunded"],
  ["unpaid", "Not paid"],
];
const is =
  (...statuses) =>
  (booking) =>
    statuses.includes(booking.status);
const TESTS = { held: is("held"), paid: is("paid"), refunded: is("refunded"), unpaid: is("expired", "cancelled") };
const textOf = ({ user, ticket, ...booking }) =>
  [bookingNumber(booking), user?.name, user?.email, routeOf(ticket), ticket?.vendorName].join(" ");

const rowFor = (booking) => ({
  key: booking._id,
  cells: [
    <TwoLines top={bookingNumber(booking)} bottom={onDate(booking.createdAt)} />,
    <TwoLines top={booking.user?.name ?? "Deleted account"} bottom={booking.user?.email} />,
    <TwoLines top={routeOf(booking.ticket)} bottom={booking.ticket?.vendorName} />,
    seatsOf(booking),
    money(booking.totalPrice),
    <BookingStatus status={booking.status} />,
  ],
});

const Bookings = () => {
  const bookings = useQuery({ queryKey: ["all-bookings"], queryFn: getAllBookings });
  const { controls, apply } = useListFilter(textOf, TESTS);
  return (
    <>
      <DashboardHeading title="Bookings">Every booking, newest first.</DashboardHeading>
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
