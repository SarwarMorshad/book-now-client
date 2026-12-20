import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import art from "../../assets/art/hero.jpg";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import SaleTicket from "../../components/SaleTicket";
import SearchForm from "../../components/SearchForm";
import Title from "../../components/Title";
import PosterLayout from "../../layouts/PosterLayout";
import { getTickets } from "../../services/tickets";
import { byDeparture, hasLeft } from "../../utils/trips";

const STEPS = [
  ["Request your seats", "Pick a trip and your seats. You pay nothing yet."],
  ["The vendor accepts", "The stub of your ticket turns gold. Now you can pay."],
  ["Pay and travel", "The whole ticket turns green. Open it and show it when you board."],
];

/** Trips an admin put on the home page, or the next four to leave when there are none. */
const tripsForHome = (trips) => {
  const coming = trips.filter((trip) => !hasLeft(trip) && trip.quantity > 0).sort(byDeparture);
  const picked = coming.filter((trip) => trip.isAdvertised);
  return picked.length ? picked : coming.slice(0, 4);
};

const Poster = () => (
  <>
    <div className="wrap relative z-[1]" style={{ paddingTop: "clamp(24px, 4vw, 48px)" }}>
      <h1 className="t-hero">Get your seat before you get to the counter</h1>
      <p className="mt-6 max-w-[44ch] text-[21px] leading-[1.4]">
        Bus, train, launch and plane tickets from vendors across Bangladesh.
      </p>
      <div className="mt-9">
        <SearchForm />
      </div>
    </div>
    <img
      src={art}
      alt=""
      fetchPriority="high"
      className="art object-[50%_100%]"
      style={{ height: "clamp(300px, 42vw, 720px)", marginTop: "clamp(-150px, -9vw, 0px)" }}
    />
  </>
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
    <PosterLayout poster={<Poster />}>
      <Title />
      <main id="main" tabIndex={-1} className="outline-none">
        <section className="wrap flex flex-col gap-6" style={{ paddingTop: "clamp(48px, 6vw, 80px)" }}>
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

        <section className="wrap flex flex-col gap-8" style={{ paddingBlock: "clamp(48px, 6vw, 80px)" }}>
          <h2 className="t-h2">How booking works</h2>
          <ol className="flex flex-wrap gap-8">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="flex flex-[1_1_260px] flex-col gap-2 border-t-[3px] border-forest pt-5">
                <span aria-hidden className="font-display text-[56px] leading-none text-copper">
                  {i + 1}
                </span>
                <h3 className="t-h3">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="on-dark bg-copper text-cream">
          <div className="wrap flex flex-wrap items-center justify-between gap-6 py-12">
            <h2 className="t-h1">Sell your own seats here</h2>
            <Button to="/register" variant="light">
              Create an account
            </Button>
          </div>
        </section>
      </main>
    </PosterLayout>
  );
};

export default Home;
