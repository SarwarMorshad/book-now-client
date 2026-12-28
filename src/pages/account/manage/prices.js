import { minus, priceFor } from "../../../utils/changes";
import { money } from "../../../utils/format";

/** What another price per seat means for a whole booking: "€10 more", "€8 less" or "Same price". */
export const priceText = ({ totalPrice, quantity }, price) => {
  const difference = minus(priceFor(price, quantity), totalPrice);
  if (!difference) return "Same price";
  return difference > 0 ? `${money(difference)} more` : `${money(-difference)} less`;
};
