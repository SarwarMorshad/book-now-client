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
import TravelHero from "../../components/TravelHero";
import TripSteps from "../../components/TripSteps";
import { searchTrips } from "../../services/tickets";
import { count, longDay } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { returnDay, seatsPage } from "../../utils/returnTrips";
import { offerText } from "../../utils/trips";

const SORTS = {
  soonest: "Leaving first",
  cheapest: "Lowest price",
  dearest: "Highest price",
};
const TRANSPORT = [["", { label: "All" }], ...Object.entries(MODES)];

const headingFor = (by, from, to) =>
  [by ? `${MODES[by].label} tickets` : "Tickets", from && `from ${from}`, to && `to ${to}`].filter(Boolean).join(" ");

const TripList = ({ trips, back }) => (
  <div className="flex flex-col gap-3">
    {trips.map((trip) => (
      <SaleTicket key={trip._id} trip={trip} to={back ? seatsPage({ id: trip._id }, back) : undefined} />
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
        <TripList trips={gone} />
      </section>
    )}
  </>
);

const Tickets = () => {
  const [params, setParams] = useSearchParams();
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const on = params.get("on") ?? "";
  // The day of a return trip. Then this page is where people choose the trip there.
  const back = returnDay(params);
  const by = Object.hasOwn(MODES, params.get("by")) ? params.get("by") : "";
  const inClass = params.get("class") ?? "";
  const sort = Object.hasOwn(SORTS, params.get("sort")) ? params.get("sort") : "soonest";
  const page = Number.parseInt(params.get("page"), 10) || 1;
  const title = back && from && to ? `${from} to ${to}` : headingFor(by, from, to);

  const journey = { from, to, on, by };
  const tickets = useQuery({
    queryKey: ["tickets", "search", journey, { inClass, sort, page }],
    queryFn: () => searchTrips({ ...journey, inClass, sort, page }),
    // The last trips stay while another page or order loads, but not for another journey.
    placeholderData: (before, { queryKey } = {}) =>
      JSON.stringify(queryKey?.[2]) === JSON.stringify(journey) ? before : undefined,
  });
  const classNames = [...new Set([...(tickets.data?.classes ?? []), ...(inClass ? [inClass] : [])])].sort();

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

  return (
    <>
      <Title>{title}</Title>
      <TravelHero by={by} title={title}>
        {back ? "Return trip. First choose how you get there." : offerText(tickets.data?.offer)}
      </TravelHero>
      <div className="page !pt-0">
        <div className="hero-search rounded-panel border-2 border-forest">
          <SearchForm key={`${from}|${to}|${on}|${back}|${by}`} from={from} to={to} on={on} back={back} by={by} />
        </div>
        {back && (
          <>
            <TripSteps step={1} />
            <div>
              <h2 className="t-h2">Choose your trip there</h2>
              {on && <p className="mt-2 text-xl text-mute">{longDay(on)}</p>}
            </div>
          </>
        )}
        {!back && (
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
            {(classNames.length > 1 || inClass) && (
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
              options={Object.entries(SORTS)}
              className="flex-[0_1_220px]"
              onChange={(event) => change("sort", event.target.value)}
            />
          </div>
        )}
        <p role="status" className="sr-only">
          {tickets.isSuccess && !tickets.isPlaceholderData && `${count(tickets.data.total, "trip")} found`}
        </p>
        <QueryView query={tickets} loading="Finding trips">
          {({ trips, page, pages, gone }) =>
            trips.length ? (
              <>
                {!back && <h2 className="sr-only">Trips</h2>}
                <TripList trips={trips} back={back} />
                <Pages page={page} total={pages} onChange={(n) => change("page", String(n))} />
              </>
            ) : (
              <NothingComing searching={Boolean(from || to || on || by || inClass)} gone={gone} />
            )
          }
        </QueryView>
      </div>
    </>
  );
};

export default Tickets;
