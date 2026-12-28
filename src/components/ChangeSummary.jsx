import { dueOf } from "../utils/changes";
import { money } from "../utils/format";
import BookingBox from "./BookingBox";
import ChangeList from "./ChangeList";
import Sum from "./Sum";

const signed = (amount) => (amount < 0 ? `-${money(-amount)}` : money(amount));

const PLAIN = { boarding: "boarding place", names: "names" };

/** The fee for each kind of change, and the price difference when there is one, ending in what someone pays or gets back. */
const Cost = ({ items, fee, feeFor = [], difference = 0 }) => {
  const isOneFee = feeFor.length < 2;
  if (!difference && isOneFee) return <Sum lines={[]} total={["Processing fee", money(fee)]} />;
  const due = dueOf({ fee, difference });
  // When money comes back the sum is about that, so the fees are what is taken off.
  const sign = due < 0 ? -1 : 1;
  const nameOf = (part) => PLAIN[part] ?? items.find((item) => item.part === part).what.toLowerCase();
  const fees = isOneFee
    ? [["Processing fee", signed(fee * sign)]]
    : feeFor.map((part) => [`Fee for ${nameOf(part)}`, signed((fee / feeFor.length) * sign)]);
  return (
    <Sum
      lines={[...(difference ? [["Price difference", signed(difference * sign)]] : []), ...fees]}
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
    {items.length > 0 && <Cost items={items} {...cost} />}
    {children}
  </BookingBox>
);

export default ChangeSummary;
