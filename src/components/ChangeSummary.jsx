import { dueOf } from "../utils/changes";
import { money } from "../utils/format";
import BookingBox from "./BookingBox";
import ChangeList from "./ChangeList";
import Sum from "./Sum";

const signed = (amount) => (amount < 0 ? `-${money(-amount)}` : money(amount));

/** The fee, and the price difference when there is one, ending in what someone pays or gets back. */
const Cost = ({ fee, difference = 0 }) => {
  if (!difference) return <Sum lines={[]} total={["Processing fee", money(fee)]} />;
  const due = dueOf({ fee, difference });
  // When money comes back the sum is about that, so the fee is what is taken off.
  const sign = due < 0 ? -1 : 1;
  return (
    <Sum
      lines={[
        ["Price difference", signed(difference * sign)],
        ["Processing fee", signed(fee * sign)],
      ]}
      total={[due < 0 ? "You get back" : "You pay", money(Math.abs(due))]}
    />
  );
};

/** The booking, what changes and what it costs. `children` are the buttons below. */
const ChangeSummary = ({ booking, items, cost, children }) => (
  <BookingBox booking={booking}>
    <div className="flex flex-col gap-4 border-t-2 border-dashed border-forest pt-4">
      {items.length ? <ChangeList items={items} /> : <p>Nothing changed yet.</p>}
    </div>
    {items.length > 0 && <Cost {...cost} />}
    {children}
  </BookingBox>
);

export default ChangeSummary;
