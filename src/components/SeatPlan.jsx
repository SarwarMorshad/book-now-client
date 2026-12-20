import { useState } from "react";
import { PLANS } from "../utils/seats";

const FREE = "border-edge bg-cream hover:bg-panel";
const YOURS = "border-forest bg-sand";
const TAKEN = "cursor-not-allowed border-sunk bg-sunk text-mute line-through";

// The outline shows what you are sitting in, with the front at the top.
const HULLS = {
  bus: "rounded-[32px_32px_14px_14px]",
  train: "rounded-[14px]",
  launch: "rounded-[50%_50%_14px_14px/72px_72px_14px_14px] pt-12",
  plane: "rounded-[50%_50%_14px_14px/110px_110px_14px_14px] pt-20",
};

const Key = ({ look, children }) => (
  <span className="inline-flex items-center gap-2">
    <span aria-hidden className={`size-[22px] rounded border-2 ${look}`} />
    {children}
  </span>
);

const Seat = ({ label, isTaken, isYours, column, onClick }) => (
  <button
    type="button"
    disabled={isTaken}
    aria-pressed={isYours}
    aria-label={`Seat ${label}${isTaken ? ", taken" : ""}`}
    onClick={onClick}
    style={{ gridColumn: column }}
    className={`aspect-square w-full rounded-[4px_4px_10px_10px] border-2 text-base font-semibold max-[420px]:text-sm ${
      isTaken ? TAKEN : isYours ? YOURS : FREE
    }`}
  >
    {label}
  </button>
);

const SectionPicker = ({ names, current, onPick }) => (
  <div role="group" aria-label="Part of the seat plan" className="flex flex-wrap gap-2">
    {names.map((name, index) => (
      <button
        key={name}
        type="button"
        aria-pressed={index === current}
        onClick={() => onPick(index)}
        className={`min-h-11 rounded-lg border-2 px-3.5 text-base font-semibold ${
          index === current ? "border-forest bg-forest text-cream" : "border-edge bg-cream hover:bg-panel"
        }`}
      >
        {name}
      </button>
    ))}
  </div>
);

/** The seats of one trip. `seatCount` is how many it has; `taken` and `chosen` are lists of seat numbers. */
const SeatPlan = ({ mode, seatCount, taken, chosen, max, onChange }) => {
  const { row, section, sectionName, label } = PLANS[mode];
  const isFree = (seat) => !taken.includes(seat);
  const allSeats = Array.from({ length: seatCount }, (_, i) => i + 1);
  // Opens on the first part that still has a free seat.
  const [current, setCurrent] = useState(() => Math.floor(Math.max(allSeats.findIndex(isFree), 0) / section));

  const seats = allSeats.slice(current * section, (current + 1) * section);
  const places = [...row];
  const columns = places.flatMap((place, i) => (place === "x" ? [i + 1] : []));
  const template = places.map((place) => (place === "x" ? "minmax(0, 44px)" : row === "x_xxx_x" ? "14px" : "24px"));

  const toggle = (seat) => {
    if (chosen.includes(seat)) onChange(chosen.filter((s) => s !== seat));
    else if (chosen.length < max) onChange([...chosen, seat].sort((a, b) => a - b));
  };

  return (
    <>
      <div className="t-small flex flex-wrap gap-x-5 gap-y-2">
        <Key look="border-edge bg-cream">Free</Key>
        <Key look={YOURS}>Yours</Key>
        <Key look="border-sunk bg-sunk">Taken</Key>
      </div>
      {seatCount > section && (
        <SectionPicker
          names={Array.from({ length: Math.ceil(seatCount / section) }, (_, i) => sectionName(i))}
          current={current}
          onPick={setCurrent}
        />
      )}
      <div className={`self-center border-2 border-forest p-[18px] max-[420px]:px-2.5 ${HULLS[mode]}`}>
        <div className="t-small mb-3 flex justify-between gap-4 border-b-2 border-dashed border-edge pb-3 text-mute">
          <span>{sectionName?.(current) ?? "Door"}</span>
          <span>{sectionName ? `${seats.filter(isFree).length} free` : "Driver"}</span>
        </div>
        <div className="grid gap-2 max-[420px]:gap-1" style={{ gridTemplateColumns: template.join(" ") }}>
          {seats.map((seat, i) => (
            <Seat
              key={seat}
              label={label(seat)}
              isTaken={!isFree(seat)}
              isYours={chosen.includes(seat)}
              column={columns[i % columns.length]}
              onClick={() => toggle(seat)}
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default SeatPlan;
