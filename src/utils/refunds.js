import { money } from "./format";

// The server decides each refund, in its services/refundRules.js. Change both together.
export const REFUND_RULES = [
  ["More than 24 hours before the trip leaves", "90% back"],
  ["6 to 24 hours before", "50% back"],
  ["Less than 6 hours before", "Nothing back"],
  ["The vendor cancels the trip", "100% back"],
];

/** Where the money of a cancelled ticket is. */
export const refundText = ({ refund }) => {
  if (!refund?.amount) return "No money back.";
  return refund.status === "sent"
    ? `${money(refund.amount)} sent back to your card.`
    : `${money(refund.amount)} will be sent back to your card.`;
};
