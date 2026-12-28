import { useState } from "react";
import QueryView from "../../../components/QueryView";
import ChoiceCard, { ChoiceCards } from "../../../components/ChoiceCard";
import SeatPlan from "../../../components/SeatPlan";
import { ownSeats, useChange } from "../../../hooks/useChange";
import { useSeats } from "../../../hooks/useSeats";

/** Everyone in the booking with their seat. The one who is picked gets the next seat that is pressed. */
const People = ({ who, onPick }) => {
  const { booking, seats, taken, item, isOtherClass, nameOf } = useChange();
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-3">
      <p id="who" className="font-semibold">
        Who is this {item} for?
      </p>
      <ChoiceCards aria-labelledby="who">
        {booking.selectedSeats.map((before, i) => {
          const isTaken = !seats[i] && !isOtherClass && taken.includes(before);
          return (
            <ChoiceCard
              key={before}
              name="who"
              title={nameOf(i)}
              side={seats[i] ?? `No ${item} yet`}
              sideNote={seats[i] !== before && (isTaken ? `${before} is taken` : `Was ${before}`)}
              checked={i === who}
              onChange={() => onPick(i)}
            />
          );
        })}
      </ChoiceCards>
    </div>
  );
};

const Choice = ({ plan, taken }) => {
  const { booking, trip, seats, item, nameOf, moveTo } = useChange();
  const [picked, setPicked] = useState(null);
  const isTogether = booking.quantity > 1;
  // Whoever has no seat goes first, until someone picks a person.
  const who = picked ?? Math.max(0, seats.indexOf(null));
  const others = seats.filter((name, i) => name && i !== who);

  const press = (name) => {
    const owner = seats.indexOf(name);
    if (owner >= 0) return setPicked(owner);
    moveTo(who, name);
    // On to the next one without a seat, or it stays with this person.
    const isLast = seats.every((seat, i) => seat || i === who);
    setPicked(isLast ? who : null);
  };

  const target = isTogether && nameOf(who);
  const text = () => {
    if (!target) return `Press a free ${item} to move there.`;
    return seats[who] ? `Press a free ${item} to move ${target}.` : `Press a free ${item} for ${target}.`;
  };
  return (
    <div className="flex w-full flex-col items-start gap-5">
      {isTogether && <People who={who} onPick={setPicked} />}
      <div className="flex w-full max-w-[400px] flex-col gap-4 rounded-panel bg-panel p-7 max-[420px]:p-4">
        <p className="break-words font-semibold">{text()}</p>
        <SeatPlan
          mode={trip.transportType}
          plan={plan}
          taken={taken}
          chosen={others}
          active={seats[who]}
          activeLabel={target || `Your ${item}`}
          chosenLabel={others.length > 0 && `Your other ${item}${others.length > 1 ? "s" : ""}`}
          owners={isTogether ? Object.fromEntries(seats.map((name, i) => [name, nameOf(i)])) : undefined}
          onPress={press}
        />
      </div>
    </div>
  );
};

/** Where people choose other seats on the trip and class they want. One press moves a passenger. */
const SeatChoice = () => {
  const { booking, trip, classKey, item } = useChange();
  const { seats: seatMap, isOffSale } = useSeats(trip);
  const own = ownSeats(booking, trip);
  if (trip.isClosed || isOffSale) {
    return <p>The vendor has stopped selling this trip, so {item}s can't be changed.</p>;
  }
  return (
    <QueryView query={seatMap} loading="Loading seats">
      {({ classes, taken }) => (
        <Choice
          key={`${trip._id}-${classKey}`}
          plan={classes.find(({ key }) => key === classKey)}
          taken={taken.filter((name) => !own.includes(name))}
        />
      )}
    </QueryView>
  );
};

export default SeatChoice;
