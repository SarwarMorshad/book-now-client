import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import ClassPicker from "../../components/ClassPicker";
import QueryView from "../../components/QueryView";
import SeatPlan from "../../components/SeatPlan";
import { count, money } from "../../utils/format";
import { backPage, bookPage } from "../../utils/returnTrips";
import { placesOf } from "../../utils/seats";
import { hasLeft } from "../../utils/trips";

const MOST_SEATS = 10;

/** Goes on to the trip back or the passenger form. The choice goes along in the address, so it survives logging in. */
const ContinueButton = ({ trip, plan, seats, day, there }) => {
  const { user, loading } = useAuth();
  const choice = { id: trip._id, classKey: plan.key, seats };
  if (day && !there) {
    return (
      <Button to={backPage(choice, day)} variant="light">
        Choose trip back
      </Button>
    );
  }
  if (there && seats.length < there.seats.length) {
    return (
      <Button disabled variant="light">
        Continue
      </Button>
    );
  }
  const page = there ? bookPage(there.choice, day, choice) : bookPage(choice);
  const [pathname, search] = page.split("?");
  if (!user && !loading) {
    return (
      <Button to="/login" state={{ from: { pathname, search: `?${search}` } }} variant="light">
        Log in to continue
      </Button>
    );
  }
  return (
    <Button to={page} variant="light" aria-label={`Continue with ${count(seats.length, plan.item)}`}>
      Continue
    </Button>
  );
};

/** What someone still has to do for the trip back, which needs as many seats as the trip there. */
const stillNeeded = ({ plan, kind, seats, there }) => {
  const wanted = there?.seats.length;
  if (!wanted || seats.length >= wanted) return "";
  if (kind.free < wanted) return `${plan.name} has too few free ${plan.item}s for all of you.`;
  const booked = `You booked ${wanted} for the trip there.`;
  return seats.length
    ? `Choose ${wanted - seats.length} more ${plan.item}${wanted - seats.length > 1 ? "s" : ""}. ${booked}`
    : "";
};

/** One line of the price of a return trip. */
const Line = ({ name, price }) => (
  <p className="flex justify-between gap-4">
    <span>{name}</span>
    <span className="tabular-nums">{money(price)}</span>
  </p>
);

/** What is chosen so far. It stays at the bottom of the screen while people look through the seats. */
const Choice = ({ trip, plan, kind, seats, lost, day, there }) => {
  const price = seats.length * plan.price;
  const total = price + (there?.price ?? 0);
  const needed = stillNeeded({ plan, kind, seats, there });
  return (
    <div className="on-dark sticky bottom-0 z-10 -mx-7 -mb-7 rounded-b-panel bg-forest px-7 py-4 text-cream max-[420px]:-mx-4 max-[420px]:-mb-4 max-[420px]:px-4">
      <p role="status" className={lost.length ? "mb-3 font-semibold text-sand" : "sr-only"}>
        {lost.length > 0 &&
          `${placesOf({ selectedSeats: lost, item: plan.item })} ${lost.length > 1 ? "are" : "is"} no longer free.`}
      </p>
      {needed && (
        <p role="status" className="mb-3 font-semibold text-sand">
          {needed}
        </p>
      )}
      <p aria-live="polite" className="sr-only">
        {seats.length > 0 && `${placesOf({ selectedSeats: seats, item: plan.item })}, ${money(price)}`}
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
          {there && (
            <div className="mt-3 flex flex-col gap-1">
              <Line name={`Trip there, ${count(there.seats.length, there.kind.item)}`} price={there.price} />
              <Line name={`Trip back, ${count(seats.length, plan.item)}`} price={price} />
            </div>
          )}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-4 border-t-2 border-dashed border-edge pt-3.5">
            <p aria-hidden={!there || undefined} className="flex flex-wrap items-baseline gap-x-2.5">
              Total <span className="t-time">{money(total)}</span>
            </p>
            <ContinueButton trip={trip} plan={plan} seats={seats} day={day} there={there} />
          </div>
        </>
      ) : (
        <p className="py-2 font-semibold">
          {kind.free
            ? `Choose ${there ? count(there.seats.length, plan.item) : `your ${plan.item}s`}, ${money(plan.price)} each`
            : `${plan.name} is sold out now. Choose another class.`}
        </p>
      )}
    </div>
  );
};

const Chooser = ({ trip, classes, taken, day, there }) => {
  // Everyone who goes there comes back too.
  const most = there?.seats.length ?? MOST_SEATS;
  const [params] = useSearchParams();
  // Starts on the cheapest class that has room. After that only the person changes it, even if it sells out.
  const [picked, setPicked] = useState(() => {
    const roomy = trip.classes.filter(({ free }) => free >= (there ? most : 1));
    const open = roomy.length ? roomy : trip.classes.filter(({ free }) => free);
    const wanted = open.find(({ key }) => key === params.get("class"));
    return (wanted ?? open.reduce((a, b) => (b.price < a.price ? b : a))).key;
  });
  const [chosen, setChosen] = useState(() => params.get("seats")?.split(",").filter(Boolean) ?? []);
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
  const picks = chosen.filter((name) => names.includes(name)).slice(0, most);
  const seats = names.filter((name) => picks.includes(name));

  const choose = (next) => {
    setChosen(next);
    setLost([]);
  };
  const toggle = (name) => {
    if (picks.includes(name)) choose(picks.filter((other) => other !== name));
    else if (picks.length < most) choose([...picks, name]);
    // They need exactly this many on the trip back, so another seat takes the place of the first one they chose.
    else if (there) choose([...picks.slice(1), name]);
  };
  const pick = (key) => {
    setPicked(key);
    choose([]);
  };

  return (
    <>
      {trip.classes.length > 1 && <ClassPicker classes={trip.classes} value={kind.key} onChange={pick} />}
      <h2 className="t-h3">{there ? `Choose ${count(most, plan.item)}` : `Choose up to ${most} ${plan.item}s`}</h2>
      <SeatPlan key={plan.key} mode={trip.transportType} plan={plan} taken={taken} chosen={seats} onPress={toggle} />
      <Choice trip={trip} plan={plan} kind={kind} seats={seats} lost={lost} day={day} there={there} />
    </>
  );
};

const whyClosed = (trip, isOffSale) => {
  if (hasLeft(trip)) return "This trip has left";
  if (isOffSale) return "This trip is no longer on sale";
  if (trip.isClosed) return "The vendor has stopped selling this trip";
  return trip.quantity < 1 ? "No seats left" : "";
};

/** Where people choose a class and their seats. `seats` is the query for the seat map, and `similar` is the address of other trips on this route. For a return trip, `day` is when they come back and `there` is the trip there, once it is chosen. */
const SeatPanel = ({ trip, seats, isOffSale, similar, day, there }) => {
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
  if (seats.data) return <Chooser trip={trip} {...seats.data} day={day} there={there} />;
  return <QueryView query={seats} loading="Loading seats" />;
};

export default SeatPanel;
