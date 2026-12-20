import { count } from "../utils/format";
import Button from "./Button";

const BUS_SEATS = 40;
const COLUMNS = [1, 2, 4, 5];

const Key = ({ look, children }) => (
  <span className="inline-flex items-center gap-2">
    <span aria-hidden className={`size-[22px] rounded border-2 ${look}`} />
    {children}
  </span>
);

const FREE = "border-edge bg-cream hover:bg-panel";
const YOURS = "border-forest bg-sand";
const TAKEN = "cursor-not-allowed border-sunk bg-sunk text-mute line-through";

/** Buses have numbered seats. `chosen` is a list of seat numbers. */
export const BusSeats = ({ taken, chosen, max, onChange }) => {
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
      <div className="self-center rounded-[32px_32px_14px_14px] border-2 border-forest p-[18px]">
        <div className="t-small mb-3 flex justify-between border-b-2 border-dashed border-edge pb-3 text-mute">
          <span>Door</span>
          <span>Driver</span>
        </div>
        <div className="grid grid-cols-[44px_44px_28px_44px_44px] gap-2 max-[380px]:grid-cols-[44px_44px_8px_44px_44px] max-[380px]:gap-1">
          {Array.from({ length: BUS_SEATS }, (_, i) => i + 1).map((seat) => {
            const isTaken = taken.includes(seat);
            const isYours = chosen.includes(seat);
            return (
              <button
                key={seat}
                type="button"
                disabled={isTaken}
                aria-pressed={isYours}
                aria-label={`Seat ${seat}${isTaken ? ", taken" : ""}`}
                onClick={() => toggle(seat)}
                style={{ gridColumn: COLUMNS[(seat - 1) % 4] }}
                className={`size-11 rounded-[4px_4px_10px_10px] border-2 text-base font-semibold ${
                  isTaken ? TAKEN : isYours ? YOURS : FREE
                }`}
              >
                {seat}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

/** Trains, launches and planes: the vendor gives out the seats, so people choose how many. */
export const SeatCount = ({ value, max, onChange }) => (
  <div className="flex items-center gap-4" role="group" aria-label="Number of seats">
    <Button variant="quiet" className="!px-5 text-xl" aria-label="One seat fewer" disabled={value <= 1} onClick={() => onChange(value - 1)}>
      −
    </Button>
    <span className="t-time min-w-24 text-center" aria-live="polite">
      {count(value, "seat")}
    </span>
    <Button variant="quiet" className="!px-5 text-xl" aria-label="One seat more" disabled={value >= max} onClick={() => onChange(value + 1)}>
      +
    </Button>
  </div>
);
