import { useQuery } from "@tanstack/react-query";
import ActionButton from "../../components/ActionButton";
import CancelTrip from "../../components/CancelTrip";
import ClassPrices from "../../components/ClassPrices";
import DataTable, { Actions, TwoLines } from "../../components/DataTable";
import ListFilter from "../../components/ListFilter";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import { TicketStatus } from "../../components/Status";
import TripCell from "../../components/TripCell";
import { useListFilter } from "../../hooks/useListFilter";
import DashboardHeading from "../../layouts/DashboardHeading";
import { approveTicket, cancelAnyTrip, getAllTickets, rejectTicket, toggleOnHome } from "../../services/admin";
import { hasLeft, routeOf } from "../../utils/trips";

const COLUMNS = [
  { label: "Trip", width: 23 },
  { label: "Sold by", width: 18 },
  { label: "Price", width: 24 },
  { label: "Status", width: 12 },
  { label: "", width: 23, num: true },
];
const SHOW = [
  ["all", "All tickets"],
  ["pending", "Waiting"],
  ["approved", "Approved"],
  ["rejected", "Rejected"],
  ["cancelled", "Cancelled"],
  ["home", "On the home page"],
];
const is = (status) => (ticket) => ticket.verificationStatus === status;
const TESTS = {
  pending: is("pending"),
  approved: is("approved"),
  rejected: is("rejected"),
  cancelled: is("cancelled"),
  home: (ticket) => ticket.isAdvertised,
};
const REFRESH = ["admin-tickets", "tickets"];
const textOf = (ticket) => `${routeOf(ticket)} ${ticket.title} ${ticket.vendorName} ${ticket.vendorEmail}`;

const HomePageButton = ({ ticket }) => (
  <ActionButton
    variant="quiet"
    small
    run={() => toggleOnHome(ticket._id)}
    done={ticket.isAdvertised ? "Removed from the home page" : "On the home page now"}
    refresh={REFRESH}
  >
    {ticket.isAdvertised ? "Take off home page" : "Show on home page"}
  </ActionButton>
);

const ApproveButton = ({ ticket }) => (
  <ActionButton small run={() => approveTicket(ticket._id)} done="Approved. It is on sale now." refresh={REFRESH}>
    Approve
  </ActionButton>
);

const RejectButton = ({ ticket }) => (
  <ActionButton
    variant="quiet"
    small
    run={() => rejectTicket(ticket._id)}
    done="Ticket rejected"
    refresh={REFRESH}
    confirm={{
      title: "Reject this ticket?",
      body: `${routeOf(ticket)} from ${ticket.vendorName} will not go on sale. You can approve it later.`,
      yes: "Reject ticket",
    }}
  >
    Reject
  </ActionButton>
);

const rowFor = (ticket) => ({
  key: ticket._id,
  cells: [
    <TripCell trip={ticket} showMode />,
    <TwoLines top={ticket.vendorName} bottom={ticket.vendorEmail} />,
    <ClassPrices classes={ticket.classes} />,
    <TicketStatus status={ticket.verificationStatus} />,
    <Actions>
      {TESTS.pending(ticket) && <RejectButton ticket={ticket} />}
      {TESTS.approved(ticket) && <HomePageButton ticket={ticket} />}
      {(TESTS.pending(ticket) || TESTS.rejected(ticket)) && <ApproveButton ticket={ticket} />}
      {ticket.isBooked && !TESTS.cancelled(ticket) && !hasLeft(ticket) && (
        <CancelTrip ticket={ticket} run={cancelAnyTrip} refresh={[...REFRESH, "all-bookings"]} />
      )}
    </Actions>,
  ],
});

const headline = (waiting) => {
  if (!waiting) return "Every ticket has been checked.";
  return waiting === 1 ? "1 ticket is waiting to be checked." : `${waiting} tickets are waiting to be checked.`;
};

const Tickets = () => {
  const tickets = useQuery({ queryKey: ["admin-tickets"], queryFn: getAllTickets });
  const { controls, apply } = useListFilter(textOf, TESTS);
  return (
    <>
      <DashboardHeading title="Tickets">
        {tickets.isSuccess
          ? headline(tickets.data.filter(TESTS.pending).length)
          : "Check tickets before they go on sale."}
      </DashboardHeading>
      <ListFilter label="Find a trip or vendor" options={SHOW} {...controls} />
      <QueryView query={tickets} loading="Loading tickets">
        {(list) => {
          const shown = apply(list).sort((a, b) => TESTS.pending(b) - TESTS.pending(a));
          if (!shown.length) return <Notice title="No tickets here">Try another search or show all tickets.</Notice>;
          return <DataTable label="Tickets" columns={COLUMNS} rows={shown.map(rowFor)} />;
        }}
      </QueryView>
    </>
  );
};

export default Tickets;
