import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
  const search = `?${new URLSearchParams({ class: plan.key, seats: seats.join(",") })}`;
  const next = `/tickets/${trip._id}/book${search}`;

  if (!user && !loading) {
    // Without seats, logging in comes back here to choose them.
    const from = seats.length
      ? { pathname: `/tickets/${trip._id}/book`, search }
      : { pathname: `/tickets/${trip._id}` };
    return (
      <div className="flex flex-col gap-3">
        <Button to="/login" state={{ from }}>
          Log in to continue
        </Button>
        <p className="t-small">
          New here?{" "}
          <Link to="/register" state={{ from }} className="link">
            Create an account
          </Link>
        </p>
      </div>
    );
  }
  if (!seats.length) return <Button disabled>Continue</Button>;
  return <Button to={next}>Continue with {count(seats.length, plan.item)}</Button>;
};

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
      <div aria-live="polite">
        <p className="font-semibold">
          {seats.length ? placesOf({ selectedSeats: seats, item: plan.item }) : `No ${plan.item}s chosen`}
        </p>
        <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="t-time">{money(seats.length * plan.price)}</span>
          <span className="t-small text-mute">
            {plan.name}, {money(plan.price)} each
          </span>
        </p>
      </div>
      <ContinueButton trip={trip} plan={plan} seats={seats} />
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
