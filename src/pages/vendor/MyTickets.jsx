import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import DataTable, { Actions } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import { TicketStatus } from "../../components/Status";
import TripCell from "../../components/TripCell";
import { seatsIn, useVendorSales } from "../../hooks/useVendorSales";
import DashboardHeading from "../../layouts/DashboardHeading";
import { deleteTicket } from "../../services/tickets";
import { money } from "../../utils/format";
import { routeOf } from "../../utils/trips";
import AddButton from "./AddButton";

const COLUMNS = [
  { label: "Trip", width: 30 },
  { label: "Status", width: 20 },
  { label: "Sold", width: 13, num: true },
  { label: "Price", width: 12, num: true },
  { label: "", width: 25, num: true },
];

const TicketActions = ({ ticket }) => (
  <Actions>
    <Button
      to={`/dashboard/vendor/tickets/${ticket._id}`}
      variant="quiet"
      small
      aria-label={`Edit ${routeOf(ticket)}`}
    >
      Edit
    </Button>
    <ActionButton
      variant="bad"
      small
      run={() => deleteTicket(ticket._id)}
      done="Ticket deleted"
      refresh={["vendor-tickets", "tickets"]}
      confirm={{
        title: "Delete this ticket?",
        body: `${routeOf(ticket)} goes off sale for good. Bookings already made for it lose their trip details.`,
        yes: "Delete ticket",
        no: "Keep it",
      }}
    >
      Delete
    </ActionButton>
  </Actions>
);

const rowFor = (ticket, paid) => {
  const sold = seatsIn(paid.filter((booking) => booking.ticketId === ticket._id));
  return {
    key: ticket._id,
    cells: [
      <TripCell trip={ticket} showMode />,
      <TicketStatus status={ticket.verificationStatus} />,
      `${sold} of ${sold + ticket.quantity}`,
      money(ticket.price),
      // The server does not let a vendor change or delete a rejected ticket.
      ticket.verificationStatus !== "rejected" && <TicketActions ticket={ticket} />,
    ],
  };
};

const MyTickets = () => {
  const sales = useVendorSales();
  return (
    <>
      <DashboardHeading title="My tickets" action={<AddButton />}>
        Travellers see a ticket once an admin has approved it.
      </DashboardHeading>
      <QueryView query={sales} loading="Loading your tickets">
        {({ tickets, paid }) =>
          tickets.length ? (
            <DataTable label="Your tickets" columns={COLUMNS} rows={tickets.map((ticket) => rowFor(ticket, paid))} />
          ) : (
            <Notice title="No tickets yet">Add your first trip. An admin checks it before it goes on sale.</Notice>
          )
        }
      </QueryView>
    </>
  );
};

export default MyTickets;
