import { Field } from "../../components/Form";
import { WEEKDAYS } from "../../utils/regularTrips";

const OFTEN = [
  ["once", "Once", "A single trip on one date"],
  ["weekly", "Every week", "The same days each week"],
];

/** Whether a new trip runs once or every week. */
export const OftenFields = ({ register, often }) => (
  <fieldset>
    <legend className="pb-2 text-base font-semibold">How often does it run?</legend>
    <div className="grid items-start gap-3 min-[700px]:grid-cols-2">
      {OFTEN.map(([value, name, note]) => (
        <div
          key={value}
          className={`rounded-lg border-2 p-4 ${often === value ? "border-forest bg-panel" : "border-edge"}`}
        >
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input type="radio" value={value} className="size-[22px] shrink-0 accent-olive" {...register("often")} />
            <span>
              <span className="block font-semibold leading-tight">{name}</span>
              <span className="t-small text-mute">{note}</span>
            </span>
          </label>
        </div>
      ))}
    </div>
  </fieldset>
);

const isInOrder = (lastDay, { firstDay }) =>
  !lastDay || !firstDay || lastDay >= firstDay || "Choose a day after the first day.";

/** The weekdays of a regular trip, and between which days it runs. */
const RegularFields = ({ register, errors }) => (
  <>
    <fieldset>
      <legend className="pb-2 text-base font-semibold">Days</legend>
      <div className="flex flex-wrap gap-x-7 gap-y-1">
        {WEEKDAYS.map((name, i) => (
          <label key={name} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5">
            <input
              type="checkbox"
              value={i + 1}
              className="size-[22px] accent-olive"
              {...register("days", { validate: (days) => days.length > 0 || "Choose at least one day." })}
            />
            {name}
          </label>
        ))}
      </div>
      {errors.days && (
        <p role="alert" className="t-small pt-2 font-semibold text-bad">
          {errors.days.message}
        </p>
      )}
    </fieldset>
    <div className="flex flex-wrap gap-5">
      <Field
        label="First day"
        type="date"
        className="flex-[1_1_200px]"
        error={errors.firstDay?.message}
        {...register("firstDay", { required: "Choose the first day.", deps: ["lastDay"] })}
      />
      <Field
        label="Last day"
        type="date"
        className="flex-[1_1_200px]"
        hint="Optional. Leave it empty to keep going."
        error={errors.lastDay?.message}
        {...register("lastDay", { validate: isInOrder })}
      />
    </div>
  </>
);

export default RegularFields;
