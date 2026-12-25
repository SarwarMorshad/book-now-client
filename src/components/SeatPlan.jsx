import { useState } from "react";

const FREE = "border-edge bg-cream hover:bg-panel";
const YOURS = "border-forest bg-sand";
const TAKEN = "cursor-not-allowed border-sunk bg-sunk text-mute line-through";

// The outline shows what you are sitting in, with the front at the top.
const HULLS = {
  bus: "rounded-[32px_32px_14px_14px]",
  train: "rounded-[14px]",
  ferry: "rounded-[50%_50%_14px_14px/72px_72px_14px_14px] pt-12",
  plane: "rounded-[50%_50%_14px_14px/110px_110px_14px_14px] pt-20",
};

const Key = ({ look, children }) => (
  <span className="inline-flex items-center gap-2">
    <span aria-hidden className={`size-[22px] rounded border-2 ${look}`} />
    {children}
  </span>
);

const Place = ({ name, item, isTaken, isYours, onClick }) => (
  <button
    type="button"
    disabled={isTaken}
    aria-pressed={isYours}
    aria-label={`${item === "cabin" ? "Cabin" : "Seat"} ${name}${isTaken ? ", taken" : ""}`}
    onClick={onClick}
    className={`h-11 w-full scroll-mb-48 border-2 text-base font-semibold max-[420px]:h-10 max-[420px]:text-sm ${
      item === "cabin" ? "rounded-md" : "rounded-[4px_4px_10px_10px]"
    } ${isTaken ? TAKEN : isYours ? YOURS : FREE}`}
  >
    {name}
  </button>
);

const SectionPicker = ({ sections, current, freeIn, onPick }) => (
  <div role="group" aria-label="Part of the seat plan" className="flex flex-wrap gap-2">
    {sections.map((section, index) => {
      const free = freeIn(section);
      return (
        <button
          key={section.name}
          type="button"
          aria-pressed={index === current}
          onClick={() => onPick(index)}
          className={`min-h-11 rounded-lg border-2 px-3 py-1.5 text-left text-base font-semibold leading-tight ${
            index === current ? "border-forest bg-forest text-cream" : "border-edge bg-cream hover:bg-panel"
          }`}
        >
          {section.name}
          <span className="block text-sm font-normal">{free ? `${free} free` : "Full"}</span>
        </button>
      );
    })}
  </div>
);

/** How wide each column is. An aisle is narrow, unless the bench at the back fills it. */
const columnsFor = (rows, item) =>
  rows[0]
    .map((_, column) => {
      if (rows[0][column]) return `minmax(0, ${item === "cabin" ? 60 : 44}px)`;
      return rows.some((row) => row[column]) ? "minmax(0, 44px)" : rows[0].length > 6 ? "14px" : "24px";
    })
    .join(" ");

/** The seats or cabins of one class, as the server drew them. `taken` and `chosen` are lists of names. */
const SeatPlan = ({ mode, plan, taken, chosen, max, onChange }) => {
  const { sections, item } = plan;
  const isFree = (name) => !taken.includes(name);
  const freeIn = ({ rows }) => rows.flat().filter((name) => name && isFree(name)).length;
  // Opens on the part with the chosen seats, or the first one that still has room.
  const [current, setCurrent] = useState(() => {
    const picked = sections.findIndex(({ rows }) => rows.flat().some((name) => chosen.includes(name)));
    return Math.max(0, picked >= 0 ? picked : sections.findIndex(freeIn));
  });
  const section = sections[current];

  const toggle = (name) => {
    if (chosen.includes(name)) onChange(chosen.filter((other) => other !== name));
    else if (chosen.length < max) {
      const order = sections.flatMap(({ rows }) => rows.flat());
      onChange([...chosen, name].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
    }
  };

  return (
    <>
      <div className="t-small flex flex-wrap gap-x-5 gap-y-2">
        <Key look="border-edge bg-cream">Free</Key>
        <Key look={YOURS}>Yours</Key>
        <Key look="border-sunk bg-sunk">Taken</Key>
      </div>
      {sections.length > 1 && (
        <SectionPicker sections={sections} current={current} freeIn={freeIn} onPick={setCurrent} />
      )}
      <div className={`max-w-full self-center border-2 border-forest p-[18px] max-[420px]:px-2.5 ${HULLS[mode]}`}>
        <div className="t-small mb-3 flex justify-between gap-4 border-b-2 border-dashed border-edge pb-3 text-mute">
          <span>{section.name ?? "Door"}</span>
          <span>{section.name ? `${freeIn(section)} free` : "Driver"}</span>
        </div>
        <div className="grid gap-2 max-[420px]:gap-1" style={{ gridTemplateColumns: columnsFor(section.rows, item) }}>
          {section.rows.flatMap((row, r) =>
            row.map((name, i) =>
              name ? (
                <Place
                  key={name}
                  name={name}
                  item={item}
                  isTaken={!isFree(name)}
                  isYours={chosen.includes(name)}
                  onClick={() => toggle(name)}
                />
              ) : (
                <span key={`${r}-${i}`} aria-hidden />
              ),
            ),
          )}
        </div>
      </div>
      {plan.sleeps && (
        <p className="t-small text-mute">
          Each cabin sleeps {plan.sleeps === 1 ? "1 person" : `${plan.sleeps} people`}.
        </p>
      )}
    </>
  );
};

export default SeatPlan;
