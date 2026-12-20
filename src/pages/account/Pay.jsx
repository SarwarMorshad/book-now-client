import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { useBooking } from "../../hooks/useBooking";
import { count, longDay, money } from "../../utils/format";
import { seatsOf } from "../../utils/seats";
import { hasLeft, routeOf } from "../../utils/trips";
import CardForm from "./CardForm";

const stripe = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
const FONTS = {
  fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Titillium+Web:wght@400;600&display=swap" }],
};

const Summary = ({ booking }) => {
  const { ticket: trip, quantity, item, totalPrice } = booking;
  return (
    <aside className="flex flex-[0_1_400px] flex-col gap-4 rounded-panel bg-sand p-7 max-[820px]:flex-[1_1_100%]">
      <h2 className="t-route">{routeOf(trip)}</h2>
      <p>
        {longDay(trip.departureDate)}, {trip.departureTime}
        <br />
        {trip.vendorName}
        <br />
        {seatsOf(booking)}
      </p>
      <div className="flex justify-between gap-4 border-t-2 border-dashed border-forest pt-4">
        <span>
          {count(quantity, item ?? "seat")} at {money(totalPrice / quantity)}
        </span>
        <span className="tabular-nums">{money(totalPrice)}</span>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        You pay<span className="t-time">{money(totalPrice)}</span>
      </div>
    </aside>
  );
};

const whyNot = (booking) => {
  if (!booking) return "We can't find this booking";
  if (booking.status === "paid") return "This booking is already paid";
  if (booking.status !== "accepted") return "The vendor has not accepted this booking";
  return hasLeft(booking.ticket) ? "This trip has left" : "";
};

const Pay = () => {
  const { query, booking } = useBooking();
  return (
    <div className="page">
      <Title>Pay for your seats</Title>
      <QueryView query={query} loading="Loading your booking">
        {() => {
          const problem = whyNot(booking);
          if (problem) return <Notice title={problem} action={<Button to="/my-bookings">Open my bookings</Button>} />;
          return (
            <div className="flex flex-wrap items-start justify-between gap-14">
              <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6 max-[480px]:basis-full">
                <h1 className="t-h1">Pay for your seats</h1>
                <Elements stripe={stripe} options={FONTS}>
                  <CardForm booking={booking} />
                </Elements>
              </div>
              <Summary booking={booking} />
            </div>
          );
        }}
      </QueryView>
    </div>
  );
};

export default Pay;
