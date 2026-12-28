import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import ClassPicker from "../../components/ClassPicker";
import QueryView from "../../components/QueryView";
import SeatPlan from "../../components/SeatPlan";
import { count, money } from "../../utils/format";
import { placesOf } from "../../utils/seats";
import { hasLeft } from "../../utils/trips";

const MOST_SEATS = 10;

/** Goes on to the passenger form. The choice goes along in the address, so it survives logging in. */
const ContinueButton = ({ trip, plan, seats }) => {
  const { user, loading } = useAuth();
  const pathname = `/tickets/${trip._id}/book`;
  const search = `?${new URLSearchParams({ class: plan.key, seats: seats.join(",") })}`;
  if (!user && !loading) {
    return (
      <Button to="/login" state={{ from: { pathname, search } }} variant="light">
        Log in to continue
      </Button>
    );
  }
  return (
    <Button to={pathname + search} variant="light" aria-label={`Continue with ${count(seats.length, plan.item)}`}>
      Continue
    </Button>
  );
};

/** What is chosen so far. It stays at the bottom of the screen while people look through the seats. */
const Choice = ({ trip, plan, seats, lost, isSoldOut }) => (
  <div className="on-dark sticky bottom-0 z-10 -mx-7 -mb-7 rounded-b-panel bg-forest px-7 py-4 text-cream max-[420px]:-mx-4 max-[420px]:-mb-4 max-[420px]:px-4">
    <p role="status" className={lost.length ? "mb-3 font-semibold text-sand" : "sr-only"}>
      {lost.length > 0 &&
        `${placesOf({ selectedSeats: lost, item: plan.item })} ${lost.length > 1 ? "are" : "is"} no longer free.`}
    </p>
    <p aria-live="polite" className="sr-only">
      {seats.length > 0 &&
        `${placesOf({ selectedSeats: seats, item: plan.item })}, ${money(seats.length * plan.price)}`}
    </p>
    {seats.length ? (
      <>
        <div aria-hidden className="flex items-start justify-between gap-5">
          <span className="shrink-0 leading-[30px]">{count(seats.length, plan.item)}</span>
          <span className="flex flex-wrap justify-end gap-1.5">
            {seats.map((name) => (
              <span
                key={name}
                className="min-w-[38px] rounded bg-sand px-1.5 text-center text-[15px] font-semibold leading-[30px] text-forest"
              >
                {name}
              </span>
            ))}
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between gap-4 border-t-2 border-dashed border-edge pt-3.5">
          <p aria-hidden className="flex flex-wrap items-baseline gap-x-2.5">
            Total <span className="t-time">{money(seats.length * plan.price)}</span>
          </p>
          <ContinueButton trip={trip} plan={plan} seats={seats} />
        </div>
      </>
    ) : (
      <p className="py-2 font-semibold">
        {isSoldOut
          ? `${plan.name} is sold out now. Choose another class.`
          : `Choose your ${plan.item}s, ${money(plan.price)} each`}
      </p>
    )}
  </div>
);

const Chooser = ({ trip, classes, taken }) => {
  const [params] = useSearchParams();
  // Starts on the cheapest class that has room. After that only the person changes it, even if it sells out.
  const [picked, setPicked] = useState(() => {
    const open = trip.classes.filter(({ free }) => free);
    const wanted = open.find(({ key }) => key === params.get("class"));
    return (wanted ?? open.reduce((a, b) => (b.price < a.price ? b : a))).key;
  });
  const [chosen, setChosen] = useState(() => params.get("seats")?.split(",") ?? []);
  const [lost, setLost] = useState([]);

  // Someone else took a chosen seat. It leaves the choice for good, and the person is told.
  const gone = chosen.filter((name) => taken.includes(name));
  if (gone.length) {
    setLost(gone);
    setChosen(chosen.filter((name) => !taken.includes(name)));
  }

  const kind = trip.classes.find(({ key }) => key === picked) ?? trip.classes[0];
  const plan = classes.find(({ key }) => key === kind.key);
  const names = plan.sections.flatMap(({ rows }) => rows.flat());
  const seats = chosen.filter((name) => names.includes(name)).slice(0, MOST_SEATS);

  const choose = (next) => {
    setChosen(next);
    setLost([]);
  };
  const toggle = (name) => {
    if (seats.includes(name)) choose(seats.filter((other) => other !== name));
    else if (seats.length < MOST_SEATS) {
      choose([...seats, name].sort((a, b) => names.indexOf(a) - names.indexOf(b)));
    }
  };
  const pick = (key) => {
    setPicked(key);
    choose([]);
  };

  return (
    <>
      {trip.classes.length > 1 && <ClassPicker classes={trip.classes} value={kind.key} onChange={pick} />}
      <h2 className="t-h3">
        Choose up to {MOST_SEATS} {plan.item}s
      </h2>
      <SeatPlan key={plan.key} mode={trip.transportType} plan={plan} taken={taken} chosen={seats} onPress={toggle} />
      <Choice trip={trip} plan={plan} seats={seats} lost={lost} isSoldOut={!kind.free} />
    </>
  );
};

const whyClosed = (trip, isOffSale) => {
  if (hasLeft(trip)) return "This trip has left";
  if (isOffSale) return "This trip is no longer on sale";
  if (trip.isClosed) return "The vendor has stopped selling this trip";
  return trip.quantity < 1 ? "No seats left" : "";
};

/** Where people choose a class and their seats. `seats` is the query for the seat map, and `similar` is the address of other trips on this route. */
const SeatPanel = ({ trip, seats, isOffSale, similar }) => {
  const closed = whyClosed(trip, isOffSale);

  if (closed) {
    return (
      <>
        <h2 className="t-h3">{closed}</h2>
        <p>Look for another trip on the same route.</p>
        <Button to={similar}>Find another trip</Button>
      </>
    );
  }
  // When one refresh fails, the last seat map stays until the next one works.
  if (seats.data) return <Chooser trip={trip} {...seats.data} />;
  return <QueryView query={seats} loading="Loading seats" />;
};

export default SeatPanel;
