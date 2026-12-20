import { money } from "../utils/format";

/** Every class of a trip with its price, for tables. */
const ClassPrices = ({ classes = [] }) => (
  <ul className="flex flex-col gap-1">
    {classes.map(({ key, name, price }) => (
      <li key={key} className="flex justify-between gap-3">
        <span>{name}</span>
        <span className="tabular-nums">{money(price)}</span>
      </li>
    ))}
  </ul>
);

export default ClassPrices;
