import { useState } from "react";
import DataTable from "../../components/DataTable";
import { Select } from "../../components/Form";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import TripCell from "../../components/TripCell";
import { moneyIn, seatsIn, useVendorSales } from "../../hooks/useVendorSales";
import DashboardHeading from "../../layouts/DashboardHeading";
import { money } from "../../utils/format";
import { keptOf } from "../../utils/refunds";
import { hasLeft } from "../../utils/trips";

const COLUMNS = [
  { label: "Trip", width: 36 },
  { label: "Seats sold", width: 14, num: true },
  { label: "From tickets", width: 16, num: true },
  { label: "From cancelled tickets", width: 20, num: true },
  { label: "Earned", width: 14, num: true },
];

const paidOn = (booking) => new Date(booking.paidAt ?? booking.updatedAt);
const monthOf = (booking) => paidOn(booking).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

/** One entry per trip, best earner first. */
const byTrip = (bookings) =>
  [...new Set(bookings.map((booking) => booking.ticketId))]
    .map((ticketId) => bookings.filter((booking) => booking.ticketId === ticketId))
    .sort((a, b) => moneyIn(b) - moneyIn(a));

const isPaid = ({ status }) => status === "paid";
/** Seats sold, then the money from tickets, from cancelled ones, and in all. */
const totals = (bookings) => {
  const paid = bookings.filter(isPaid);
  // Of a paid ticket, some seats can be cancelled. What was kept of those is in `moneyIn`, but not in its price.
  const fromTickets = paid.reduce((sum, { totalPrice }) => sum + totalPrice, 0);
  const kept = moneyIn(bookings) - fromTickets;
  return [seatsIn(paid), money(fromTickets), kept > 0.001 ? money(kept) : "", money(moneyIn(bookings))];
};

const Big = ({ name, value }) => (
  <div>
    <dt className="font-semibold">{name}</dt>
    <dd className="t-h1 mt-1.5 !font-sans !font-semibold">{value}</dd>
  </div>
);

const SalesReport = ({ tickets, regularTrips, paid, cancelled }) => {
  const [month, setMonth] = useState("");
  // Of a cancelled ticket, only what was not given back counts as a sale.
  const sales = [...paid, ...cancelled.filter(keptOf)];
  const months = [...new Set([...sales].sort((a, b) => paidOn(b) - paidOn(a)).map(monthOf))];
  const shown = sales.filter((booking) => !month || monthOf(booking) === month);
  const isApproved = ({ verificationStatus }) => verificationStatus === "approved";
  // A regular trip counts as one, however many days it runs.
  const onSale = [
    ...tickets.filter((ticket) => isApproved(ticket) && !hasLeft(ticket)),
    ...regularTrips.filter(isApproved),
  ];

  return (
    <>
      <Select
        label="Month"
        value={month}
        options={[["", "All time"], ...months.map((name) => [name, name])]}
        className="mb-7 max-w-[220px]"
        onChange={(event) => setMonth(event.target.value)}
      />
      <dl className="mb-8 flex flex-wrap gap-x-16 gap-y-6 border-y-[3px] border-forest py-6">
        <Big name="Earned" value={money(moneyIn(shown))} />
        <Big name="Seats sold" value={seatsIn(shown.filter(isPaid))} />
        <Big name="Trips on sale now" value={onSale.length} />
      </dl>
      {shown.length ? (
        <DataTable
          label="Sales by trip"
          columns={COLUMNS}
          rows={byTrip(shown).map((bookings) => ({
            key: bookings[0].ticketId,
            cells: [<TripCell trip={bookings[0].ticket} />, ...totals(bookings)],
          }))}
          foot={["Total", ...totals(shown)]}
        />
      ) : (
        <Notice title="No sales yet">When a traveller pays for your seats, the sale appears here.</Notice>
      )}
    </>
  );
};

const Sales = () => {
  const sales = useVendorSales();
  return (
    <>
      <DashboardHeading title="Sales">
        Money from paid tickets, and what you keep when a traveller cancels.
      </DashboardHeading>
      <QueryView query={sales} loading="Loading your sales">
        {(data) => <SalesReport {...data} />}
      </QueryView>
    </>
  );
};

export default Sales;
