import { useId } from "react";
import { useFieldArray } from "react-hook-form";
import { TbPlus, TbTrash } from "react-icons/tb";
import Button from "../../components/Button";
import { Field } from "../../components/Form";
import { MODES } from "../../utils/modes";

const MOST = 8;

/** Places where people get on, each with a time. Travellers choose one when they book. `stops` are suggestions. */
const BoardingFields = ({ mode, stops, register, control, errors }) => {
  const listId = useId();
  const { fields, append, remove } = useFieldArray({ control, name: "boardingPoints" });
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="pb-1 text-base font-semibold">Where people board</legend>
      <p className="t-small -mt-1 text-mute">
        {MODES[mode].board}. With more than one, travellers choose theirs when they book.
      </p>
      <datalist id={listId}>
        {stops.map((stop) => (
          <option key={stop} value={stop} />
        ))}
      </datalist>
      {fields.map((field, i) => (
        <div key={field.id} className="flex flex-wrap items-end gap-3">
          <Field
            label={`Place ${i + 1}`}
            className="flex-[1_1_260px]"
            maxLength={60}
            list={listId}
            error={errors.boardingPoints?.[i]?.place?.message}
            {...register(`boardingPoints.${i}.place`, {
              validate: (value) => value.trim() !== "" || "Enter the place.",
            })}
          />
          <Field
            label="Time"
            type="time"
            className="flex-[0_1_160px]"
            error={errors.boardingPoints?.[i]?.time?.message}
            {...register(`boardingPoints.${i}.time`, { required: "Choose the time." })}
          />
          <Button
            variant="quiet"
            className="min-h-[52px]"
            aria-label={`Remove place ${i + 1}`}
            onClick={() => remove(i)}
          >
            <TbTrash size={20} aria-hidden />
          </Button>
        </div>
      ))}
      {fields.length < MOST && (
        <Button variant="quiet" className="self-start" onClick={() => append({ place: "", time: "" })}>
          <TbPlus size={20} aria-hidden /> Add a place
        </Button>
      )}
    </fieldset>
  );
};

export default BoardingFields;
