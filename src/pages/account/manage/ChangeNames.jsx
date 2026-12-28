import { Field } from "../../../components/Form";
import { useChange } from "../../../hooks/useChange";
import Option from "./Option";

const ChangeNames = () => {
  const { trip, people, chosen, item, setPeople } = useChange();
  const { needsPassport } = trip;
  return (
    <Option title="Change passenger names" isPossible={people.length > 0}>
      <div className="flex flex-col gap-4">
        {needsPassport && <p>We don't show saved passport numbers. Enter one only if it was wrong.</p>}
        {people.map(({ name, passport }, i) => {
          const who = chosen[i] ? `${item === "cabin" ? "Cabin" : "Seat"} ${chosen[i]}` : `Passenger ${i + 1}`;
          const set = (field) => (event) =>
            setPeople(people.map((person, at) => (at === i ? { ...person, [field]: event.target.value } : person)));
          return (
            <div key={i} className="grid w-full gap-4 min-[620px]:grid-cols-2">
              <Field
                label={`${who}: full name`}
                value={name}
                onChange={set("name")}
                maxLength={80}
                autoComplete="off"
                required
              />
              {needsPassport && (
                <Field
                  label={`${who}: new passport number`}
                  value={passport}
                  onChange={set("passport")}
                  maxLength={14}
                  autoComplete="off"
                />
              )}
            </div>
          );
        })}
      </div>
    </Option>
  );
};

export default ChangeNames;
