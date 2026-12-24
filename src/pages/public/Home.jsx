import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import hero from "../../assets/art/hero.jpg";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import SaleTicket from "../../components/SaleTicket";
import SearchForm from "../../components/SearchForm";
import SellBanner from "../../components/SellBanner";
import Title from "../../components/Title";
import PosterLayout from "../../layouts/PosterLayout";
import { getTickets } from "../../services/tickets";
import { count, money } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { byDeparture, hasLeft } from "../../utils/trips";

/** Trips an admin put on the home page, or the next four to leave when there are none. */
const tripsForHome = (trips) => {
  const coming = trips.filter((trip) => !hasLeft(trip) && trip.quantity > 0).sort(byDeparture);
  const picked = coming.filter((trip) => trip.isAdvertised);
  return picked.length ? picked : coming.slice(0, 4);
};

const Hero = () => (
  <div className="hero">
    <div className="wrap relative z-[1] pt-7 min-[821px]:pb-24 min-[821px]:pt-10">
      <h1 className="hero-title max-w-[4em]">Skip the counter</h1>
      <p className="mt-4 max-w-[32ch] text-xl font-semibold leading-[1.35]">
        Choose your seat now. Pay by card and your ticket is ready at once.
      </p>
    </div>
    <img src={hero} alt="" fetchPriority="high" className="hero-art" />
  </div>
);

/** How many trips there are for one way to travel, and the lowest price. */
const summary = (trips, mode) => {
  const prices = trips
    .filter((trip) => trip.transportType === mode && !hasLeft(trip) && trip.quantity > 0)
    .map((trip) => trip.price);
  return prices.length ? `${count(prices.length, "trip")} from ${money(Math.min(...prices))}` : "";
};

const WaysToTravel = ({ trips }) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-4 min-[821px]:grid-cols-4">
    {Object.keys(MODES).map((mode) => {
      const { label, Icon } = MODES[mode];
      return (
        <li key={mode}>
          <Link to={`/tickets?by=${mode}`} className="group flex items-start gap-2.5 py-2 sm:gap-3.5">
            <Icon size={34} strokeWidth={1.5} aria-hidden className="shrink-0 text-copper" />
            <span>
              <span className="t-h2 block !leading-[34px] underline-offset-4 group-hover:underline">{label}</span>
              <span className="t-small mt-1 block min-h-[21px] text-mute">{summary(trips, mode)}</span>
            </span>
          </Link>
        </li>
      );
    })}
  </ul>
);

const LeavingSoon = ({ trips }) => {
  const shown = tripsForHome(trips);
  if (!shown.length) {
    return <Notice title="No trips on sale right now">Vendors add new trips often. Look again soon.</Notice>;
  }
  return (
    <div className="flex flex-col gap-3">
      {shown.map((trip) => (
        <SaleTicket key={trip._id} trip={trip} />
      ))}
    </div>
  );
};

const Home = () => {
  const tickets = useQuery({ queryKey: ["tickets"], queryFn: getTickets });
  return (
    <PosterLayout poster={<Hero />}>
      <Title />
      <main id="main" tabIndex={-1} className="outline-none">
        <div className="wrap hero-search">
          <div className="rounded-panel border-2 border-forest">
            <SearchForm />
          </div>
        </div>

        <section aria-label="Ways to travel" className="wrap pt-10">
          <WaysToTravel trips={tickets.data ?? []} />
        </section>

        <section
          className="wrap flex flex-col gap-6"
          style={{ paddingBlock: "clamp(36px, 4vw, 56px) clamp(56px, 7vw, 96px)" }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="t-h2">Leaving soon</h2>
            <Link to="/tickets" className="link">
              See all tickets
            </Link>
          </div>
          <QueryView query={tickets} loading="Finding trips">
            {(trips) => <LeavingSoon trips={trips} />}
          </QueryView>
        </section>

        <SellBanner title="Fill your empty seats" text="Sell tickets for your bus, train, launch or plane here.">
          <Button to="/sell" variant="light">
            See how selling works
          </Button>
        </SellBanner>
      </main>
    </PosterLayout>
  );
};

export default Home;
