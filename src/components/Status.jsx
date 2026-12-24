import { TbCircleCheck, TbClock, TbX } from "react-icons/tb";

const LOOK = {
  done: [TbCircleCheck, "text-good"],
  waiting: [TbClock, "text-forest"],
  off: [TbX, "text-mute"],
};

const Status = ({ look, className, children }) => {
  const [Icon, color] = LOOK[look];
  return (
    <span className={`inline-flex items-center gap-1.5 text-base font-semibold leading-tight ${className ?? color}`}>
      <Icon size={22} className="shrink-0" aria-hidden />
      {children}
    </span>
  );
};

const BOOKING = {
  held: ["waiting", "Waiting for payment"],
  paid: ["done", "Paid"],
  expired: ["off", "Time ran out"],
  cancelled: ["off", "Let go"],
  ticketCancelled: ["off", "Cancelled"],
  refunded: ["off", "Refunded"],
};
export const BookingStatus = ({ status }) => {
  const [look, label] = BOOKING[status] ?? ["waiting", status];
  return <Status look={look}>{label}</Status>;
};

const TICKET = {
  pending: ["waiting", "Being checked"],
  approved: ["done", "Approved"],
  rejected: ["off", "Rejected"],
  cancelled: ["off", "Cancelled"],
};
export const TicketStatus = ({ status }) => {
  const [look, label] = TICKET[status] ?? ["waiting", status];
  return <Status look={look}>{label}</Status>;
};

export default Status;
