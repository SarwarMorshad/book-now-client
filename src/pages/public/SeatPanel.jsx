import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import ClassPicker from "../../components/ClassPicker";
import { FormError } from "../../components/Form";
import QueryView from "../../components/QueryView";
import SeatPlan from "../../components/SeatPlan";
import { errorText } from "../../services/api";
import { createBooking } from "../../services/bookings";
import { getSeatPlan } from "../../services/tickets";
import { count, money } from "../../utils/format";
import { placesOf } from "../../utils/seats";
import { hasLeft } from "../../utils/trips";

const MOST_SEATS = 10;

const SendButton = ({ trip, plan, seats, onFail }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const request = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      toast.success("Request sent. The vendor will answer soon.");
      for (const key of ["my-bookings", "tickets", "ticket"]) queryClient.invalidateQueries({ queryKey: [key] });
      navigate("/my-bookings");
    },
    onError: onFail,
  });

  if (!user && !loading) {
    // The choice goes along in the address, so it is still there after logging in.
    const search = seats.length ? `?${new URLSearchParams({ class: plan.key, seats: seats.join(",") })}` : "";
    const state = { from: { pathname: `/tickets/${trip._id}`, search } };
    return (
      <div className="flex flex-col gap-3">
        <Button to="/login" state={state}>
          Log in to request
        </Button>
        <p className="t-small">
          New here?{" "}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </p>
      </div>
    );
  }
  return (
    <>
      {request.isError && <FormError>{errorText(request.error)}</FormError>}
      <Button
        disabled={loading || !seats.length || request.isPending}
        onClick={() => request.mutate({ ticketId: trip._id, classKey: plan.key, selectedSeats: seats })}
      >
        {request.isPending ? "Sending…" : seats.length ? `Request ${count(seats.length, plan.item)}` : "Request"}
      </Button>
    </>
  );
};

const Chooser = ({ trip, classes, taken, refresh }) => {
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
      <SendButton trip={trip} plan={plan} seats={seats} onFail={refresh} />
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
  const queryClient = useQueryClient();
  const closed = whyClosed(trip);
  const plan = useQuery({
    queryKey: ["seats", trip._id],
    queryFn: () => getSeatPlan(trip._id),
    staleTime: 0,
    enabled: !closed,
  });
  // A failed request often means someone else just took a seat.
  const refresh = () => {
    for (const key of ["seats", "ticket"]) queryClient.invalidateQueries({ queryKey: [key, trip._id] });
  };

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
      {(data) => <Chooser trip={trip} {...data} refresh={refresh} />}
    </QueryView>
  );
};

export default SeatPanel;
