import { money } from "../utils/format";

/** Chooses a travel class. `classes` have a name, price, item and how many are `free`. */
const ClassPicker = ({ classes, value, onChange }) => (
  <fieldset className="flex flex-col gap-2">
    <legend className="t-h3 pb-3">Choose a class</legend>
    {classes.map(({ key, name, price, item, free }) => (
      <label
        key={key}
        className={`flex min-h-[60px] items-center gap-3 rounded-lg border-2 px-4 py-2.5 ${
          key === value ? "border-forest bg-cream" : "border-edge"
        } ${free ? "cursor-pointer hover:bg-cream" : "cursor-not-allowed text-mute"}`}
      >
        <input
          type="radio"
          name="class"
          value={key}
          checked={key === value}
          disabled={!free}
          onChange={() => onChange(key)}
          className="size-5 shrink-0 accent-olive"
        />
        <span className="min-w-0 flex-1 font-semibold leading-tight">{name}</span>
        <span className="text-right leading-tight">
          <span className="block text-lg font-semibold tabular-nums">{money(price)}</span>
          <span className="t-small text-mute">
            {free ? `${free} ${item}${free === 1 ? "" : "s"} left` : "Sold out"}
          </span>
        </span>
      </label>
    ))}
  </fieldset>
);

export default ClassPicker;
