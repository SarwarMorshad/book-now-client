import { REFUND_RULES } from "../utils/refunds";

/** How much someone gets back, by when they cancel. */
const RefundRules = () => (
  <dl className="flex flex-col">
    {REFUND_RULES.map(([when, back]) => (
      <div key={when} className="flex justify-between gap-6 border-t border-edge py-2.5">
        <dt>{when}</dt>
        <dd className="shrink-0 font-semibold">{back}</dd>
      </div>
    ))}
  </dl>
);

export default RefundRules;
