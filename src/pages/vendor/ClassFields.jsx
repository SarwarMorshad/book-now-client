import { useWatch } from "react-hook-form";
import { Field } from "../../components/Form";
import { count } from "../../utils/format";

const many = (n, unit) => (unit === "coach" ? `${n} coach${n === 1 ? "" : "es"}` : count(n, unit));
const LABELS = { coach: "Coaches", row: "Rows", cabin: "Cabins" };

const priceRules = {
  required: "Enter the price.",
  min: { value: 1, message: "At least $1." },
  shouldUnregister: true,
};
const unitRules = (kind) => ({
  required: "Enter how many.",
  min: { value: 1, message: "1 or more." },
  max: { value: kind.most, message: `${kind.most} at most.` },
  validate: (value) => Number.isInteger(Number(value)) || "Use a whole number.",
  shouldUnregister: true,
});

const ClassRow = ({ kind, picker, isOn, register, control, errors }) => {
  const units = Number(useWatch({ control, name: `classes.${kind.key}.units` })) || 0;
  const total = kind.unit ? units * kind.perUnit : kind.perUnit;
  const details = [
    kind.layout && `${kind.layout} in a row`,
    kind.unit === "coach" && `${kind.perUnit} seats in a coach`,
  ];
  return (
    <div className={`rounded-lg border-2 p-4 ${isOn ? "border-forest bg-panel" : "border-edge"}`}>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        {picker}
        <span>
          <span className="block font-semibold leading-tight">{kind.name}</span>
          <span className="t-small text-mute">{details.filter(Boolean).join(", ")}</span>
        </span>
      </label>
      {isOn && (
        <div className="mt-3 flex flex-wrap items-start gap-4">
          <Field
            label={`Price per ${kind.item}, US dollars`}
            type="number"
            inputMode="decimal"
            step="0.01"
            className="flex-[1_1_180px]"
            error={errors?.price?.message}
            {...register(`classes.${kind.key}.price`, priceRules)}
          />
          {kind.unit && (
            <Field
              label={LABELS[kind.unit]}
              type="number"
              inputMode="numeric"
              className="flex-[1_1_120px]"
              hint={units > 0 && kind.unit !== "cabin" ? `${many(units, kind.unit)}, ${total} seats` : undefined}
              error={errors?.units?.message}
              {...register(`classes.${kind.key}.units`, unitRules(kind))}
            />
          )}
        </div>
      )}
    </div>
  );
};

/** The classes a trip sells. A bus is one type; anything else can have several classes. */
const ClassFields = ({ kinds, isBus, register, control, errors }) => {
  const picked = useWatch({ control, name: "picked" });
  const input = isBus ? "radio" : "checkbox";
  return (
    <fieldset>
      <legend className="pb-1 text-base font-semibold">{isBus ? "Type of bus" : "Classes for sale"}</legend>
      <p className="t-small pb-3 text-mute">
        {isBus ? "Choose the bus that runs this trip." : "Choose every class this trip has. Each has its own price."}
      </p>
      <div className="grid items-start gap-3 min-[700px]:grid-cols-2">
        {kinds.map((kind) => (
          <ClassRow
            key={kind.key}
            kind={kind}
            isOn={[picked].flat().includes(kind.key)}
            picker={
              <input
                type={input}
                value={kind.key}
                className="size-[22px] shrink-0 accent-olive"
                {...register("picked", {
                  validate: (value) => [value].flat().some(Boolean) || "Choose at least one.",
                })}
              />
            }
            register={register}
            control={control}
            errors={errors.classes?.[kind.key]}
          />
        ))}
      </div>
      {errors.picked && (
        <p role="alert" className="t-small pt-2 font-semibold text-bad">
          {errors.picked.message}
        </p>
      )}
    </fieldset>
  );
};

export default ClassFields;
