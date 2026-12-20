import DashboardHeading from "../../layouts/DashboardHeading";
import TicketForm from "./TicketForm";

const NewTicket = () => (
  <>
    <DashboardHeading title="Add a ticket">An admin checks it before it goes on sale.</DashboardHeading>
    <TicketForm />
  </>
);

export default NewTicket;
