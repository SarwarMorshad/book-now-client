import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import ClassPicker from "../../components/ClassPicker";
import QueryView from "../../components/QueryView";
import SeatPlan from "../../components/SeatPlan";
import { getSeatPlan } from "../../services/tickets";
import { count, money } from "../../utils/format";
import { placesOf } from "../../utils/seats";
import { hasLeft } from "../../utils/trips";

const MOST_SEATS = 10;

/** Goes on to the passenger form. The choice goes along in the address, so it survives logging in. */
const ContinueButton = ({ trip, plan, seats }) => {
  const { user, loading } = useAuth();
  if (!seats.length) return null;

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
const Choice = ({ trip, plan, seats }) => (
  <div className="on-dark sticky bottom-0 z-10 -mx-7 -mb-7 flex min-h-[92px] items-center justify-between gap-4 rounded-b-panel bg-forest px-7 py-4 text-cream max-[420px]:-mx-4 max-[420px]:-mb-4 max-[420px]:px-4">
    <div aria-live="polite" className="min-w-0">
      {seats.length ? (
        <>
          <p className="font-semibold leading-tight">{placesOf({ selectedSeats: seats, item: plan.item })}</p>
          <p className="t-time mt-1.5">{money(seats.length * plan.price)}</p>
        </>
      ) : (
        <p className="font-semibold">
          Choose your {plan.item}s, {money(plan.price)} each
        </p>
      )}
    </div>
    <ContinueButton trip={trip} plan={plan} seats={seats} />
  </div>
);

const Chooser = ({ trip, classes, taken }) => {
  const [params] = useSearchParams();
  const open = trip.classes.filter(({ free }) => free);
  const [picked, setPicked] = useState(params.get("class"));
  const [chosen, setChosen] = useState(() => params.get("seats")?.split(",") ?? []);

  // Starts on the cheapest class that has room.
  const kind = open.find(({ key }) => key === picked) ?? open.reduce((a, b) => (b.price < a.price ? b : a));
  const plan = classes.find(({ key }) => key === kind.key);
  const names = plan.sections.flatMap(({ rows }) => rows.flat());
  const seats = chosen.filter((name) => names.includes(name) && !taken.includes(name)).slice(0, MOST_SEATS);

  const pick = (key) => {
    setPicked(key);
    setChosen([]);
  };

  return (
    <>
      {trip.classes.length > 1 && <ClassPicker classes={trip.classes} value={kind.key} onChange={pick} />}
      <h2 className="t-h3">
        Choose up to {MOST_SEATS} {plan.item}s
      </h2>
      <SeatPlan
        key={plan.key}
        mode={trip.transportType}
        plan={plan}
        taken={taken}
        chosen={seats}
        max={MOST_SEATS}
        onChange={setChosen}
      />
      <Choice trip={trip} plan={plan} seats={seats} />
    </>
  );
};

const whyClosed = (trip) => {
  if (hasLeft(trip)) return "This trip has left";
  if (trip.isClosed) return "The vendor has stopped selling this trip";
  return trip.quantity < 1 ? "No seats left" : "";
};

/** Where people choose a class and their seats. `similar` is the address of other trips on this route. */
const SeatPanel = ({ trip, similar }) => {
  const closed = whyClosed(trip);
  const plan = useQuery({
    queryKey: ["seats", trip._id],
    queryFn: () => getSeatPlan(trip._id),
    staleTime: 0,
    enabled: !closed,
  });

  if (closed) {
    return (
      <>
        <h2 className="t-h3">{closed}</h2>
        <p>Look for another trip on the same route.</p>
        <Button to={similar}>Find another trip</Button>
      </>
    );
  }
  return (
    <QueryView query={plan} loading="Loading seats">
      {(data) => <Chooser trip={trip} {...data} />}
    </QueryView>
  );
};

export default SeatPanel;
