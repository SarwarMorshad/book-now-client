import { TbPlus } from "react-icons/tb";
import Button from "../../components/Button";

const AddButton = () => (
  <Button to="/dashboard/vendor/tickets/new">
    <TbPlus size={22} aria-hidden />
    Add a ticket
  </Button>
);

export default AddButton;
