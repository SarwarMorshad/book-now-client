import { capital, periodText, weekdaysText } from "../utils/regularTrips";
import { priceOf } from "../utils/seats";
import { daysText } from "../utils/trips";

/** The main facts of a regular trip in one row. */
const RegularFacts = ({ regular }) => {
  const facts = [
    ["Runs", capital(weekdaysText(regular.days))],
    ["Leaves", regular.departureTime],
    ["Arrives", [regular.arrivalTime, daysText(regular.arrivalDays)].filter(Boolean).join(", ")],
    ["First and last day", periodText(regular)],
    ["Price", priceOf(regular)],
  ];
  return (
    <dl className="mb-7 flex flex-wrap gap-x-12 gap-y-[18px] border-y-[3px] border-forest py-5">
      {facts.map(([name, value]) => (
        <div key={name}>
          <dt className="font-semibold">{name}</dt>
          <dd className="mt-1">{value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default RegularFacts;
