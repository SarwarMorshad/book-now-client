import QueryView from "../../../components/QueryView";
import SeatPlan from "../../../components/SeatPlan";
import { ownSeats, useChange } from "../../../hooks/useChange";
import { useSeats } from "../../../hooks/useSeats";

/** The seat plan of the trip and class someone wants, with their own seats free to keep or give up. */
const SeatChoice = () => {
  const { booking, trip, classKey, chosen, item, chooseSeats } = useChange();
  const { seats, isOffSale } = useSeats(trip);
  const own = ownSeats(booking, trip);
  if (trip.isClosed || isOffSale) {
    return <p>The vendor has stopped selling this trip, so {item}s can't be changed.</p>;
  }
  return (
    <QueryView query={seats} loading="Loading seats">
      {({ classes, taken }) => (
        <div className="flex w-full max-w-[400px] flex-col gap-4 rounded-panel bg-panel p-7 max-[420px]:p-4">
          {chosen.length > 0 && booking.quantity > 1 && (
            <p>Press a {item} of yours to give it up, then choose another.</p>
          )}
          <SeatPlan
            key={`${trip._id}-${classKey}`}
            mode={trip.transportType}
            plan={classes.find(({ key }) => key === classKey)}
            taken={taken.filter((name) => !own.includes(name))}
            chosen={chosen}
            max={booking.quantity}
            onChange={chooseSeats}
          />
        </div>
      )}
    </QueryView>
  );
};

export default SeatChoice;
