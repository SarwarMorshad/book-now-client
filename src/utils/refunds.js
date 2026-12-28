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

/** What a vendor keeps of a booking: all of it, or the part that was not given back. */
export const keptOf = ({ totalPrice, refund }) => totalPrice - (refund?.amount ?? 0);

/** Where the money of a cancelled ticket is. */
export const refundText = ({ refund }) => {
  if (!refund?.amount) return "No money back.";
  // Fees for changes only come back when the whole trip was cancelled.
  const total = money(refund.amount + (refund.fees ?? 0));
  return refund.status === "sent" ? `${total} sent back to your card.` : `${total} will be sent back to your card.`;
};
