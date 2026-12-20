import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import SellBanner from "../../components/SellBanner";
import Steps from "../../components/Steps";
import Title from "../../components/Title";

const STEPS = [
  ["Create an account", "It is the same account travellers use. Confirm your email address."],
  ["Get selling turned on", "An admin does this for your account. Your dashboard appears after that."],
  ["Add your tickets", "Enter the route, time, price and seats. An admin checks each ticket before it goes on sale."],
  ["Get paid bookings", "Travellers pay when they book. You see who sits where and a phone number for each booking."],
];

const YOURS = [
  ["Your prices", "You set the price of a seat, and you can change the ticket later."],
  ["Your passengers", "The name on every seat, ready before the trip leaves."],
  ["Your numbers", "The sales page shows your paid bookings and what they add up to."],
];

/** What someone can do next depends on whether they can sell already. */
const NextStep = () => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) {
    return (
      <Button to="/register" variant="light">
        Create an account
      </Button>
    );
  }
  if (user.role === "user") {
    return <p className="text-2xl font-semibold">You have an account. Next, an admin turns on selling.</p>;
  }
  return (
    <Button to="/dashboard" variant="light">
      Open your dashboard
    </Button>
  );
};

const Sell = () => (
  <>
    <Title>Sell tickets</Title>
    <SellBanner as="h1" title="Fill your empty seats" text="Put your trips in front of travellers across Bangladesh.">
      <NextStep />
    </SellBanner>
    <div className="page !gap-16">
      <section className="flex flex-col gap-8">
        <h2 className="t-h2">How selling works</h2>
        <Steps steps={STEPS} />
      </section>
      <section className="flex flex-col gap-6">
        <h2 className="t-h2">You stay in charge</h2>
        <dl className="rounded-panel bg-panel px-7">
          {YOURS.map(([name, text]) => (
            <div key={name} className="flex flex-wrap gap-x-8 gap-y-1 border-b border-line py-5 last:border-0">
              <dt className="t-h3 flex-[0_0_220px]">{name}</dt>
              <dd className="flex-[1_1_300px]">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  </>
);

export default Sell;
