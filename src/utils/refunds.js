import { money } from "./format";

// The server decides each refund, in its services/refundRules.js. Change both together.
export const REFUND_RULES = [
  ["More than 24 hours before the trip leaves", "90% back"],
  ["6 to 24 hours before", "50% back"],
  ["Less than 6 hours before", "Nothing back"],
  ["The trip itself is cancelled", "100% back"],
];

/** True when the whole trip was cancelled, by its vendor or an admin, and not just this ticket. */
export const isTripCancelled = ({ cancelledBy } = {}) => Boolean(cancelledBy) && cancelledBy !== "traveller";

/** What a number of seats of a paid booking cost, and what comes back for them now. The server works it out the same way. */
export const refundFor = ({ totalPrice, quantity, refundNow }, seats) => {
  const price = Math.round((totalPrice * seats * 100) / quantity) / 100;
  return { ...refundNow, price, amount: Math.round(price * refundNow.percent) / 100 };
};

/** What a vendor keeps of a booking: what was not given back, also of seats that were cancelled on their own. */
export const keptOf = ({ totalPrice, refund, keptFees = 0 }) => totalPrice - (refund?.amount ?? 0) + keptFees;

/** Where the money of a cancelled ticket is. */
export const refundText = ({ refund }) => {
  if (!refund?.amount) return "No money back.";
  // Fees for changes only come back when the whole trip was cancelled.
  const total = money(refund.amount + (refund.fees ?? 0));
  return refund.status === "sent" ? `${total} sent back to your card.` : `${total} will be sent back to your card.`;
};

/** Where the money of cancelled seats is, when the rest of the ticket stays. */
export const backText = ({ amount, isWaiting }) => {
  if (!amount) return "No money comes back.";
  return isWaiting
    ? `We could not send your ${money(amount)} yet, but it is on our list.`
    : `${money(amount)} goes back to your card in about 5 to 10 days.`;
};
