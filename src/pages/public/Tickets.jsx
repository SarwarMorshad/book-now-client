import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button";
import { Select } from "../../components/Form";
import Notice from "../../components/Notice";
import Pages from "../../components/Pages";
import QueryView from "../../components/QueryView";
import SaleTicket from "../../components/SaleTicket";
import SearchForm from "../../components/SearchForm";
import Title from "../../components/Title";
import { getTickets } from "../../services/tickets";
import { MODES } from "../../utils/modes";
import { byDeparture, dayOf, hasLeft, placeMatches } from "../../utils/trips";

const PER_PAGE = 10;
const SORTS = {
  soonest: ["Leaving first", byDeparture],
  cheapest: ["Lowest price", (a, b) => a.price - b.price],
  dearest: ["Highest price", (a, b) => b.price - a.price],
};
const SORT_OPTIONS = Object.entries(SORTS).map(([value, [label]]) => [value, label]);
const TRANSPORT = [["", { label: "All" }], ...Object.entries(MODES)];

const headingFor = (from, to) => {
  if (from && to) return `Tickets from ${from} to ${to}`;
  if (from) return `Tickets from ${from}`;
  return to ? `Tickets to ${to}` : "Tickets";
};

const TripList = ({ trips }) => (
  <div className="flex flex-col gap-3">
    {trips.map((trip) => (
      <SaleTicket key={trip._id} trip={trip} />
    ))}
  </div>
);

const NothingComing = ({ searching, gone }) => (
  <>
    <Notice
      title={searching ? "No trips match your search" : "No trips on sale right now"}
      action={searching && <Button to="/tickets">Show every trip</Button>}
    >
      {searching ? "Try another day, city or way to travel." : "Vendors add new trips often. Look again soon."}
    </Notice>
    {gone.length > 0 && (
      <section className="flex flex-col gap-4">
        <h2 className="t-h3">Trips that have left</h2>
        <TripList trips={gone.slice(0, 5)} />
      </section>
    )}
  </>
);

const Tickets = () => {
  const [params, setParams] = useSearchParams();
  const tickets = useQuery({ queryKey: ["tickets"], queryFn: getTickets });
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const on = params.get("on") ?? "";
  const by = params.get("by") ?? "";
  const inClass = params.get("class") ?? "";
  const sort = Object.hasOwn(SORTS, params.get("sort")) ? params.get("sort") : "soonest";
  const title = headingFor(from, to);

  // Changing a filter goes back to page 1.
  const change = (name, value) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    // Each way to travel has its own classes.
    if (name === "by") next.delete("class");
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { preventScrollReset: name !== "page" });
  };

  const classNames = [
    ...new Set(
      (tickets.data ?? [])
        .filter((trip) => trip.transportType === by)
        .flatMap((trip) => trip.classes.map(({ name }) => name)),
    ),
  ].sort();

  const results = (trips) => {
    const found = trips.filter(
      (trip) =>
        placeMatches(trip.fromLocation, trip.fromCountry, from) &&
        placeMatches(trip.toLocation, trip.toCountry, to) &&
        (!on || dayOf(trip) === on) &&
        (!by || trip.transportType === by) &&
        (!inClass || trip.classes.some(({ name, free }) => name === inClass && free)),
    );
    const coming = found.filter((trip) => !hasLeft(trip)).sort(SORTS[sort][1]);
    if (!coming.length) {
      return (
        <NothingComing
          searching={Boolean(from || to || on || by || inClass)}
          gone={found.sort((a, b) => byDeparture(b, a))}
        />
      );
    }
    const total = Math.ceil(coming.length / PER_PAGE);
    const page = Math.min(Math.max(1, Number.parseInt(params.get("page"), 10) || 1), total);
    return (
      <>
        <TripList trips={coming.slice((page - 1) * PER_PAGE, page * PER_PAGE)} />
        <Pages page={page} total={total} onChange={(n) => change("page", String(n))} />
      </>
    );
  };

  return (
    <div className="page">
      <Title>{title}</Title>
      <h1 className="t-h1 break-words">{title}</h1>
      <div className="rounded-panel border-[1.5px] border-edge">
        <SearchForm key={`${from}|${to}|${on}|${by}`} from={from} to={to} on={on} by={by} />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div role="group" aria-label="Transport" className="flex flex-wrap gap-2">
          {TRANSPORT.map(([value, { label, Icon }]) => (
            <Button
              key={value}
              variant={by === value ? "dark" : "quiet"}
              aria-pressed={by === value}
              className="!px-4"
              onClick={() => change("by", value)}
            >
              {Icon && <Icon size={22} aria-hidden />}
              {label}
            </Button>
          ))}
        </div>
        {by && classNames.length > 1 && (
          <Select
            label="Class"
            value={inClass}
            options={[["", "Any class"], ...classNames.map((name) => [name, name])]}
            className="flex-[0_1_220px]"
            onChange={(event) => change("class", event.target.value)}
          />
        )}
        <Select
          label="Sort by"
          value={sort}
          options={SORT_OPTIONS}
          className="flex-[0_1_220px]"
          onChange={(event) => change("sort", event.target.value)}
        />
      </div>
      <QueryView query={tickets} loading="Finding trips">
        {results}
      </QueryView>
    </div>
  );
};

export default Tickets;
