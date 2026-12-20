import { useState } from "react";
import DataTable from "../../components/DataTable";
import { Select } from "../../components/Form";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import TripCell from "../../components/TripCell";
import { moneyIn, seatsIn, useVendorSales } from "../../hooks/useVendorSales";
import DashboardHeading from "../../layouts/DashboardHeading";
import { money } from "../../utils/format";
import { hasLeft } from "../../utils/trips";

const COLUMNS = [
  { label: "Trip", width: 52 },
  { label: "Seats sold", width: 22, num: true },
  { label: "Earned", width: 26, num: true },
];

const paidOn = (booking) => new Date(booking.paidAt ?? booking.updatedAt);
const monthOf = (booking) => paidOn(booking).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

/** One entry per trip, best earner first. */
const byTrip = (bookings) =>
  [...new Set(bookings.map((booking) => booking.ticketId))]
    .map((ticketId) => bookings.filter((booking) => booking.ticketId === ticketId))
    .sort((a, b) => moneyIn(b) - moneyIn(a));

const Big = ({ name, value }) => (
  <div>
    <dt className="font-semibold">{name}</dt>
    <dd className="t-h1 mt-1.5 !font-sans !font-semibold">{value}</dd>
  </div>
);

const SalesReport = ({ tickets, paid }) => {
  const [month, setMonth] = useState("");
  const months = [...new Set([...paid].sort((a, b) => paidOn(b) - paidOn(a)).map(monthOf))];
  const shown = paid.filter((booking) => !month || monthOf(booking) === month);
  const onSale = tickets.filter((ticket) => ticket.verificationStatus === "approved" && !hasLeft(ticket));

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
        <Big name="Seats sold" value={seatsIn(shown)} />
        <Big name="Trips on sale now" value={onSale.length} />
      </dl>
      {shown.length ? (
        <DataTable
          label="Sales by trip"
          columns={COLUMNS}
          rows={byTrip(shown).map((bookings) => ({
            key: bookings[0].ticketId,
            cells: [<TripCell trip={bookings[0].ticket} />, seatsIn(bookings), money(moneyIn(bookings))],
          }))}
          foot={["Total", seatsIn(shown), money(moneyIn(shown))]}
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
      <DashboardHeading title="Sales">Money from tickets that travellers have paid for.</DashboardHeading>
      <QueryView query={sales} loading="Loading your sales">
        {(data) => <SalesReport {...data} />}
      </QueryView>
    </>
  );
};

export default Sales;
