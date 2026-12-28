import { useQuery } from "@tanstack/react-query";
import DataTable, { TwoLines } from "../../components/DataTable";
import Notice from "../../components/Notice";
import Phone from "../../components/Phone";
import QueryView from "../../components/QueryView";
import Riders from "../../components/Riders";
import Status from "../../components/Status";
import TripCell from "../../components/TripCell";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getVendorBookings } from "../../services/bookings";
import { count, money, onDate } from "../../utils/format";
import { isTripCancelled } from "../../utils/refunds";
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
    <>
      <Riders booking={booking} />
      {booking.changes?.length > 0 && (
        <span className="t-small text-mute">Changed on {onDate(booking.changes.at(-1).paidAt)}</span>
      )}
    </>,
    booking.phone ? <Phone number={booking.phone} /> : booking.user?.email,
    <>
      <TwoLines top={bookingNumber(booking)} bottom={booking.className} />
      {booking.boardedAt && <Status look="done">On board</Status>}
    </>,
    <TwoLines top={money(booking.totalPrice)} bottom={onDate(booking.paidAt)} />,
  ],
});

// Trips still to come first, soonest at the top, then the ones that have left.
const order = (a, b) => hasLeft(a.ticket) - hasLeft(b.ticket) || byDeparture(a.ticket, b.ticket);

/** Shown until the cancelled trip would have left, so nobody waits at the stop for nothing. */
const PeopleToCall = ({ bookings }) => {
  if (!bookings.length) return null;
  return (
    <section className="mb-10 flex flex-col gap-4">
      <div>
        <h2 className="t-h3">Cancelled trips: call these people</h2>
        <p className="max-w-[60ch] text-mute">They get all of their money back, but we don't message them yet.</p>
      </div>
      <DataTable label="People on cancelled trips" columns={COLUMNS} rows={[...bookings].sort(order).map(rowFor)} />
    </section>
  );
};

const Bookings = () => {
  const bookings = useQuery({ queryKey: ["vendor-bookings"], queryFn: getVendorBookings });
  const coming = bookings.data?.paid.filter((booking) => !hasLeft(booking.ticket)) ?? [];
  return (
    <>
      <DashboardHeading title="Bookings" action={<AddButton />}>
        {bookings.isSuccess
          ? `${count(coming.length, "paid booking")} for trips still to come. Call the number if a trip changes.`
          : "Paid bookings for your trips."}
      </DashboardHeading>
      <QueryView query={bookings} loading="Loading bookings">
        {({ paid, cancelled }) => (
          <>
            <PeopleToCall bookings={cancelled.filter((b) => isTripCancelled(b) && !hasLeft(b.ticket))} />
            {paid.length ? (
              <DataTable label="Paid bookings" columns={COLUMNS} rows={[...paid].sort(order).map(rowFor)} />
            ) : (
              <Notice title="No bookings yet">When a traveller pays for seats on your trips, they appear here.</Notice>
            )}
          </>
        )}
      </QueryView>
    </>
  );
};

export default Bookings;
