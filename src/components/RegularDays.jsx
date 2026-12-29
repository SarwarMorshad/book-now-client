import { useState } from "react";
import { cancelAnyTrip } from "../services/admin";
import { cancelTrip, updateTicket } from "../services/tickets";
import { count, longDay } from "../utils/format";
import { dayName } from "../utils/regularTrips";
import { routeOf } from "../utils/trips";
import ActionButton from "./ActionButton";
import Button from "./Button";
import CancelDetails from "./CancelDetails";
import DataTable, { Actions } from "./DataTable";
import Status from "./Status";

const AT_ONCE = 8;
const COLUMNS = [
  { label: "Day", width: 32 },
  { label: "Status", width: 22 },
  { label: "Sold", width: 18, num: true },
  { label: "", width: 28, num: true },
];
const REFRESH = ["regular-trips", "vendor-tickets", "vendor-bookings", "tickets", "ticket", "admin-tickets"];

const CancelDay = ({ day, isAdmin }) => (
  <ActionButton
    variant="bad"
    small
    run={() => (isAdmin ? cancelAnyTrip(day._id) : cancelTrip(day._id))}
    done={({ data }) => data.message}
    refresh={[...REFRESH, "all-bookings"]}
    confirm={{
      title: "Cancel this day?",
      body: (
        <CancelDetails
          trip={day}
          when={`${longDay(day.departureDate)} at ${day.departureTime}, ${count(day.sold, "seat")} sold`}
          notes={[
            "Everyone who booked this day gets all of their money back.",
            "We don't message them yet, so call them. Their numbers stay in Bookings.",
            "All other days keep running.",
            "You can't undo this.",
          ]}
        />
      ),
      yes: "Cancel day",
      no: "Keep it",
    }}
  >
    Cancel day
  </ActionButton>
);

const SaleButton = ({ day }) => (
  <ActionButton
    variant="quiet"
    small
    run={() => updateTicket(day._id, { isClosed: !day.isClosed })}
    done={`${longDay(day.departureDate)} is ${day.isClosed ? "on" : "off"} sale now`}
    refresh={REFRESH}
  >
    {day.isClosed ? "Put on sale" : "Take off sale"}
  </ActionButton>
);

const DayStatus = ({ day }) => {
  if (day.verificationStatus === "cancelled") return <Status look="off">Cancelled</Status>;
  if (day.isClosed) return <Status look="off">Not on sale</Status>;
  return <Status look="done">On sale</Status>;
};

const rowFor = (day, regular, isAdmin) => ({
  key: day._id,
  cells: [
    dayName(day, regular),
    <DayStatus day={day} />,
    `${day.sold} of ${day.seats}`,
    day.verificationStatus === "cancelled" || (isAdmin && !day.isBooked) ? (
      ""
    ) : (
      <Actions>
        {!isAdmin && (day.isClosed || !day.isBooked) && <SaleButton day={day} />}
        {day.isBooked && <CancelDay day={day} isAdmin={isAdmin} />}
      </Actions>
    ),
  ],
});

/** The coming days of a regular trip. A vendor can take one off sale. One that people have booked can be cancelled. */
const RegularDays = ({ regular, days, isAdmin }) => {
  const [shown, setShown] = useState(AT_ONCE);
  if (!days.length) return null;
  return (
    <section className="flex flex-col gap-4">
      <h2 className="t-h3">Coming days</h2>
      <DataTable
        label={`Days of ${routeOf(regular)}`}
        columns={COLUMNS}
        rows={days.slice(0, shown).map((day) => rowFor(day, regular, isAdmin))}
      />
      {days.length > shown && (
        <div className="mt-1 flex flex-wrap items-center gap-4">
          <Button variant="quiet" onClick={() => setShown(shown + 2 * AT_ONCE)}>
            Show more days
          </Button>
          <p className="text-mute">
            {shown} of {days.length} days
          </p>
        </div>
      )}
    </section>
  );
};

export default RegularDays;
