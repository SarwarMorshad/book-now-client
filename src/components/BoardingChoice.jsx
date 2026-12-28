/** Where to get on. Only for trips with more than one place to choose from. */
const BoardingChoice = ({ points, value, onChange }) => (
  <fieldset className="flex flex-col gap-3 border-t-2 border-dashed border-edge pt-5">
    <legend className="float-left mb-1 font-display text-2xl">Where will you board?</legend>
    <div className="clear-both flex flex-col gap-1">
      {points.map(({ place, time }) => (
        <label key={place} className="inline-flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="radio"
            name="boarding"
            value={place}
            checked={value === place}
            onChange={() => onChange(place)}
            className="size-[22px] accent-olive"
            required
          />
          <span>
            <span className="font-semibold tabular-nums">{time}</span> {place}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

export default BoardingChoice;
