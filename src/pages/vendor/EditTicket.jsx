import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import DashboardHeading from "../../layouts/DashboardHeading";
import { getVendorTickets } from "../../services/tickets";
import TicketForm from "./TicketForm";

const EditTicket = () => {
  const { ticketId } = useParams();
  const tickets = useQuery({ queryKey: ["vendor-tickets"], queryFn: getVendorTickets });
  return (
    <>
      <DashboardHeading title="Change a ticket">
        If you change the route, times or boarding places, an admin checks the trip again before it goes back on sale.
      </DashboardHeading>
      <QueryView query={tickets} loading="Loading the ticket">
        {(list) => {
          const ticket = list.find((item) => item._id === ticketId);
          if (ticket) return <TicketForm ticket={ticket} />;
          return (
            <Notice
              title="We can't find this ticket"
              action={<Button to="/dashboard/vendor/tickets">Open my tickets</Button>}
            />
          );
        }}
      </QueryView>
    </>
  );
};

export default EditTicket;
