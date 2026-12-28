import { useId, useRef, useState } from "react";

const FREE = "border-edge bg-cream hover:bg-panel";
const YOURS = "border-forest bg-sand";
const ACTIVE = "border-forest bg-forest text-cream";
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

const Place = ({ name, item, owner, isTaken, look, isStop, onFocus, onClick }) => (
  <button
    type="button"
    data-place={name}
    tabIndex={isStop ? 0 : -1}
    onFocus={onFocus}
    disabled={isTaken}
    aria-pressed={look !== FREE && !isTaken}
    aria-label={`${item === "cabin" ? "Cabin" : "Seat"} ${name}${isTaken ? ", taken" : owner ? `, ${owner}` : ""}`}
    onClick={onClick}
    className={`h-11 w-full scroll-mb-48 border-2 text-base font-semibold max-[420px]:h-10 max-[420px]:text-sm ${
      item === "cabin" ? "rounded-md" : "rounded-[4px_4px_10px_10px]"
    } ${isTaken ? TAKEN : look}`}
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

/** The nearest free place when someone presses an arrow key: sideways along the rows, up and down in the column. */
const nextPlace = (rows, isFree, from, key) => {
  const flat = rows.flat().filter(Boolean);
  const column = rows.find((row) => row.includes(from)).indexOf(from);
  const line = key === "ArrowLeft" || key === "ArrowRight" ? flat : rows.map((row) => row[column]).filter(Boolean);
  const at = line.indexOf(from);
  if (key === "ArrowRight" || key === "ArrowDown") return line.slice(at + 1).find(isFree);
  if (key === "ArrowLeft" || key === "ArrowUp") return line.slice(0, at).findLast(isFree);
  return undefined;
};

const partOf = (sections, names) => sections.findIndex(({ rows }) => rows.flat().some((name) => names.includes(name)));

/**
 * The seats or cabins of one class, as the server drew them. `taken` and `chosen` are lists of names. `active` is the
 * one that the next press moves, when people change their seats, and `owners` says whose each chosen one is.
 */
const SeatPlan = ({ mode, plan, taken, chosen, active, activeLabel, chosenLabel = "Yours", owners, onPress }) => {
  const { sections, item } = plan;
  const isFree = (name) => !taken.includes(name);
  const freeIn = ({ rows }) => rows.flat().filter((name) => name && isFree(name)).length;
  // Opens on the part with the chosen seats, or the first one that still has room.
  const [current, setCurrent] = useState(() => {
    const picked = partOf(sections, active ? [active] : chosen);
    return Math.max(0, picked >= 0 ? picked : sections.findIndex(freeIn));
  });
  // Follows to the part of the active seat, for example when it is someone else's turn.
  const [followed, setFollowed] = useState(active);
  if (active !== followed) {
    setFollowed(active);
    if (active) setCurrent(Math.max(0, partOf(sections, [active])));
  }
  const section = sections[current];
  // Tab stops once in the plan, and the arrow keys move inside it. Otherwise it takes 50 presses to get past.
  const id = useId();
  const grid = useRef(null);
  const [last, setLast] = useState(null);
  const free = section.rows.flat().filter((name) => name && isFree(name));
  const stop = free.includes(last) ? last : (free.find((name) => name === active || chosen.includes(name)) ?? free[0]);

  const onKeyDown = (event) => {
    if (!event.key.startsWith("Arrow")) return;
    event.preventDefault();
    const next = nextPlace(section.rows, isFree, event.target.dataset.place, event.key);
    if (next) grid.current.querySelector(`[data-place="${next}"]`).focus();
  };

  const lookOf = (name) => (name === active ? ACTIVE : chosen.includes(name) ? YOURS : FREE);

  return (
    <>
      <div className="t-small flex flex-wrap gap-x-5 gap-y-2">
        <Key look="border-edge bg-cream">Free</Key>
        {active && <Key look={ACTIVE}>{activeLabel}</Key>}
        {chosenLabel && <Key look={YOURS}>{chosenLabel}</Key>}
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
        <div
          ref={grid}
          role="group"
          aria-label={item === "cabin" ? "Cabins" : "Seats"}
          aria-describedby={`${id}-keys`}
          onKeyDown={onKeyDown}
          className="peer grid gap-2 max-[420px]:gap-1"
          style={{ gridTemplateColumns: columnsFor(section.rows, item) }}
        >
          {section.rows.flatMap((row, r) =>
            row.map((name, i) =>
              name ? (
                <Place
                  key={name}
                  name={name}
                  item={item}
                  isTaken={!isFree(name)}
                  look={lookOf(name)}
                  owner={owners?.[name]}
                  isStop={name === stop}
                  onFocus={() => setLast(name)}
                  onClick={() => onPress(name)}
                />
              ) : (
                <span key={`${r}-${i}`} aria-hidden />
              ),
            ),
          )}
        </div>
        <p
          id={`${id}-keys`}
          className="t-small sr-only text-center text-mute peer-has-[:focus-visible]:not-sr-only peer-has-[:focus-visible]:!mt-3"
        >
          Use the arrow keys to move between {item}s.
        </p>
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
