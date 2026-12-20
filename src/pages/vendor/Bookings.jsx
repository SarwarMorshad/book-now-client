import { useQuery } from "@tanstack/react-query";
import DataTable, { TwoLines } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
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

/** Seat and name, one per line. Older bookings have no names. */
const Riders = ({ booking }) => (
  <ul className="flex flex-col gap-0.5">
    {booking.selectedSeats.map((seat, i) => (
      <li key={seat} className="flex gap-2">
        <span className="min-w-[3.5ch] font-semibold tabular-nums">{seat}</span>
        <span className="min-w-0 break-words">{booking.passengers?.[i]?.name ?? booking.user?.name ?? ""}</span>
      </li>
    ))}
  </ul>
);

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
    <TwoLines top={bookingNumber(booking)} bottom={booking.className} />,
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
