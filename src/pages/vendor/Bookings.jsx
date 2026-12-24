import { useQuery } from "@tanstack/react-query";
import DataTable, { TwoLines } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import Riders from "../../components/Riders";
import Status from "../../components/Status";
import TripCell from "../../components/TripCell";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getVendorBookings } from "../../services/bookings";
import { count, money, onDate } from "../../utils/format";
import { bookingNumber, byDeparture, hasLeft } from "../../utils/trips";
import AddButton from "./AddButton";

const COLUMNS = [
  { label: "Trip", width: 22 },
  { label: "Passengers", width: 34 },
  { label: "Phone", width: 16 },
  { label: "Booking", width: 16 },
  { label: "Paid", width: 12, num: true },
];

const rowFor = (booking) => ({
  key: booking._id,
  cells: [
    <TripCell trip={booking.ticket} showMode />,
    <Riders booking={booking} />,
    booking.phone ? (
      <a href={`tel:${booking.phone.replace(/[ -]/g, "")}`} className="link whitespace-nowrap">
        {booking.phone}
      </a>
    ) : (
      booking.user?.email
    ),
    <>
      <TwoLines top={bookingNumber(booking)} bottom={booking.className} />
      {booking.boardedAt && <Status look="done">On board</Status>}
    </>,
    <TwoLines top={money(booking.totalPrice)} bottom={onDate(booking.paidAt)} />,
  ],
});

// Trips still to come first, soonest at the top, then the ones that have left.
const order = (a, b) => hasLeft(a.ticket) - hasLeft(b.ticket) || byDeparture(a.ticket, b.ticket);

const Bookings = () => {
  const bookings = useQuery({ queryKey: ["vendor-bookings"], queryFn: getVendorBookings });
  const coming = bookings.data?.filter((booking) => !hasLeft(booking.ticket)) ?? [];
  return (
    <>
      <DashboardHeading title="Bookings" action={<AddButton />}>
        {bookings.isSuccess
          ? `${count(coming.length, "paid booking")} for trips still to come. Call the number if a trip changes.`
          : "Paid bookings for your trips."}
      </DashboardHeading>
      <QueryView query={bookings} loading="Loading bookings">
        {(list) =>
          list.length ? (
            <DataTable label="Paid bookings" columns={COLUMNS} rows={[...list].sort(order).map(rowFor)} />
          ) : (
            <Notice title="No bookings yet">When a traveller pays for seats on your trips, they appear here.</Notice>
          )
        }
      </QueryView>
    </>
  );
};

export default Bookings;
