import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import CancelTrip from "../../components/CancelTrip";
import ClassPrices from "../../components/ClassPrices";
import DataTable, { Actions } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import { TicketStatus } from "../../components/Status";
import TripCell from "../../components/TripCell";
import { seatsIn, useVendorSales } from "../../hooks/useVendorSales";
import DashboardHeading from "../../layouts/DashboardHeading";
import { cancelTrip, deleteTicket } from "../../services/tickets";
import { hasLeft, routeOf } from "../../utils/trips";
import AddButton from "./AddButton";
import TripTabs from "./TripTabs";

const COLUMNS = [
  { label: "Trip", width: 26 },
  { label: "Status", width: 14 },
  { label: "Sold", width: 11, num: true },
  { label: "Price", width: 26 },
  { label: "", width: 23, num: true },
];

const TicketActions = ({ ticket }) => (
  <Actions>
    {ticket.verificationStatus !== "rejected" && (
      <Button
        to={`/dashboard/vendor/tickets/${ticket._id}`}
        variant="quiet"
        small
        aria-label={`Edit ${routeOf(ticket)}`}
      >
        Edit
      </Button>
    )}
    {/* People have booked it, so it can't just disappear: they get their money back. */}
    {ticket.isBooked && !hasLeft(ticket) && (
      <CancelTrip ticket={ticket} run={cancelTrip} refresh={["vendor-tickets", "vendor-bookings", "tickets"]} />
    )}
    {!ticket.isBooked && ticket.verificationStatus !== "rejected" && (
      <ActionButton
        variant="bad"
        small
        run={() => deleteTicket(ticket._id)}
        done="Ticket deleted"
        refresh={["vendor-tickets", "tickets"]}
        confirm={{
          title: "Delete this ticket?",
          body: `${routeOf(ticket)} goes off sale for good.`,
          yes: "Delete ticket",
          no: "Keep it",
        }}
      >
        Delete
      </ActionButton>
    )}
  </Actions>
);

const rowFor = (ticket, paid) => {
  const sold = seatsIn(paid.filter((booking) => booking.ticketId === ticket._id));
  return {
    key: ticket._id,
    cells: [
      <TripCell trip={ticket} showMode />,
      <TicketStatus status={ticket.verificationStatus} />,
      `${sold} of ${ticket.seats}`,
      <ClassPrices classes={ticket.classes} />,
      // The server refuses changes to a cancelled trip, and only lets a rejected one be cancelled.
      ticket.verificationStatus !== "cancelled" && <TicketActions ticket={ticket} />,
    ],
  };
};

const MyTickets = () => {
  const sales = useVendorSales();
  return (
    <>
      <DashboardHeading title="My tickets" action={<AddButton />}>
        Travellers see a ticket once an admin has approved it. If people have booked a trip, you can edit it to stop
        selling, or cancel it and give everyone their money back.
      </DashboardHeading>
      <TripTabs />
      <QueryView query={sales} loading="Loading your tickets">
        {({ tickets, paid }) =>
          tickets.length ? (
            <DataTable label="Your tickets" columns={COLUMNS} rows={tickets.map((ticket) => rowFor(ticket, paid))} />
          ) : (
            <Notice title="No single trips yet">Add a trip. An admin checks it before it goes on sale.</Notice>
          )
        }
      </QueryView>
    </>
  );
};

export default MyTickets;
