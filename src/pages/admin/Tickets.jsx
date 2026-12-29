import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import CancelTrip from "../../components/CancelTrip";
import ClassPrices from "../../components/ClassPrices";
import DataTable, { Actions, TwoLines } from "../../components/DataTable";
import ListFilter from "../../components/ListFilter";
import Notice from "../../components/Notice";
import Pages from "../../components/Pages";
import QueryView from "../../components/QueryView";
import Status, { TicketStatus } from "../../components/Status";
import TripCell from "../../components/TripCell";
import { usePagedList } from "../../hooks/usePagedList";
import DashboardHeading from "../../layouts/DashboardHeading";
import {
  approveTicket,
  cancelAnyTrip,
  getTicketPage,
  isRegular,
  rejectTicket,
  toggleOnHome,
} from "../../services/admin";
import { MODES } from "../../utils/modes";
import { periodText, waitingChanges, weekdaysText } from "../../utils/regularTrips";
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
  ["regular", "Regular trips"],
  ["home", "On the home page"],
];
const is = (status) => (ticket) => ticket.verificationStatus === status;
const IS = {
  pending: is("pending"),
  approved: is("approved"),
  rejected: is("rejected"),
  cancelled: is("cancelled"),
};
const REFRESH = ["admin-tickets", "tickets", "regular-trips"];
const HomePageButton = ({ ticket }) => (
  <ActionButton
    variant="quiet"
    small
    run={() => toggleOnHome(ticket)}
    done={ticket.isAdvertised ? "Removed from the home page" : "On the home page now"}
    refresh={REFRESH}
  >
    {ticket.isAdvertised ? "Take off home page" : "Show on home page"}
  </ActionButton>
);

const ApproveButton = ({ ticket }) => (
  <ActionButton small run={() => approveTicket(ticket)} done="Approved. It is on sale now." refresh={REFRESH}>
    Approve
  </ActionButton>
);

const RejectButton = ({ ticket }) => (
  <ActionButton
    variant="quiet"
    small
    run={() => rejectTicket(ticket)}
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

/** For a new route, day or time of a regular trip that is on sale already. */
const ChangeButtons = ({ ticket }) => (
  <>
    <ActionButton
      variant="quiet"
      small
      run={() => rejectTicket(ticket)}
      done="Change rejected"
      refresh={REFRESH}
      confirm={{
        title: "Reject this change?",
        body: `${routeOf(ticket)} from ${ticket.vendorName} stays on sale as it is.`,
        yes: "Reject change",
      }}
    >
      Reject
    </ActionButton>
    <ActionButton small run={() => approveTicket(ticket)} done="Approved. It counts from now on." refresh={REFRESH}>
      Approve
    </ActionButton>
  </>
);

const regularLines = (ticket) => {
  const mode = MODES[ticket.transportType].label;
  if (ticket.change) return [`${mode}, ${weekdaysText(ticket.days)}`, ...waitingChanges(ticket)];
  return [`${mode}, ${weekdaysText(ticket.days)}, ${ticket.departureTime}`, periodText(ticket)];
};

/** A regular trip is one row, for all of its days. */
const regularRowFor = (ticket) => ({
  key: ticket._id,
  cells: [
    <>
      <span className="block break-words">{routeOf(ticket)}</span>
      {regularLines(ticket).map((line) => (
        <span key={line} className="t-small block break-words font-normal text-mute">
          {line}
        </span>
      ))}
    </>,
    <TwoLines top={ticket.vendorName} bottom={ticket.vendorEmail} />,
    <ClassPrices classes={ticket.classes} />,
    ticket.change ? (
      <Status look="waiting">Change to check</Status>
    ) : (
      <TicketStatus status={ticket.verificationStatus} />
    ),
    <Actions>
      {IS.pending(ticket) && <RejectButton ticket={ticket} />}
      {(IS.pending(ticket) || IS.rejected(ticket)) && <ApproveButton ticket={ticket} />}
      {ticket.change && <ChangeButtons ticket={ticket} />}
      {IS.approved(ticket) && !ticket.change && (
        <>
          <Button to={`/dashboard/admin/tickets/regular/${ticket._id}`} variant="quiet" small>
            Open days
          </Button>
          <HomePageButton ticket={ticket} />
        </>
      )}
    </Actions>,
  ],
});

const rowFor = (ticket) => ({
  key: ticket._id,
  cells: [
    <TripCell trip={ticket} showMode />,
    <TwoLines top={ticket.vendorName} bottom={ticket.vendorEmail} />,
    <ClassPrices classes={ticket.classes} />,
    <TicketStatus status={ticket.verificationStatus} />,
    <Actions>
      {IS.pending(ticket) && <RejectButton ticket={ticket} />}
      {IS.approved(ticket) && <HomePageButton ticket={ticket} />}
      {(IS.pending(ticket) || IS.rejected(ticket)) && <ApproveButton ticket={ticket} />}
      {ticket.isBooked && !IS.cancelled(ticket) && !hasLeft(ticket) && (
        <CancelTrip ticket={ticket} run={cancelAnyTrip} refresh={[...REFRESH, "all-bookings"]} />
      )}
    </Actions>,
  ],
});

const headline = (waiting) => {
  if (!waiting) return "Every ticket has been checked.";
  const text = waiting === 1 ? "1 ticket is waiting to be checked." : `${waiting} tickets are waiting to be checked.`;
  return `${text} You check a regular trip once, for all of its days.`;
};

const Tickets = () => {
  const { query, controls, pages } = usePagedList("admin-tickets", getTicketPage);
  return (
    <>
      <DashboardHeading title="Tickets">
        {query.isSuccess ? headline(query.data.waiting) : "Check tickets before they go on sale."}
      </DashboardHeading>
      <ListFilter label="Find a trip or vendor" options={SHOW} {...controls} />
      <QueryView query={query} loading="Loading tickets">
        {({ tickets }) =>
          tickets.length ? (
            <DataTable
              label="Tickets"
              columns={COLUMNS}
              rows={tickets.map((ticket) => (isRegular(ticket) ? regularRowFor(ticket) : rowFor(ticket)))}
            />
          ) : (
            <Notice title="No tickets here">Try another search or show all tickets.</Notice>
          )
        }
      </QueryView>
      <Pages {...pages} />
    </>
  );
};

export default Tickets;
