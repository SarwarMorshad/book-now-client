import { TbClock } from "react-icons/tb";

/** Above a card form: how long there is to pay, or `children` when it is over. */
const PayTimer = ({ left, children }) => (
  <p
    role="timer"
    aria-live="off"
    className={`flex items-center gap-2 rounded-control p-3.5 font-semibold ${left ? "bg-panel" : "bg-sand"}`}
  >
    <TbClock size={22} className="shrink-0" aria-hidden />
    {children}
  </p>
);

export default PayTimer;
