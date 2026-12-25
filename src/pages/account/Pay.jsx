import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { TbClock } from "react-icons/tb";
import cardFont from "@fontsource/titillium-web/files/titillium-web-latin-400-normal.woff2?inline";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import OrderSummary from "../../components/OrderSummary";
import QueryView from "../../components/QueryView";
import RefundRules from "../../components/RefundRules";
import Title from "../../components/Title";
import { useBooking } from "../../hooks/useBooking";
import { clock, useCountdown } from "../../hooks/useCountdown";
import { isTripCancelled } from "../../utils/refunds";
import CardForm from "./CardForm";

const stripe = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
// The card fields live in Stripe's own frame, so we hand it the font itself.
const FONTS = { fonts: [{ family: "Titillium Web", src: `url(${cardFont})`, weight: "400" }] };

const WHY_NOT = {
  paid: "This booking is already paid",
  expired: "Your time to pay ran out",
  cancelled: "You let these seats go",
  ticketCancelled: "This ticket was cancelled",
  refunded: "This payment was given back",
};

const Paying = ({ booking }) => {
  const left = useCountdown(booking.payBy);
  const again = `/tickets/${booking.ticketId}?class=${booking.classKey}`;
  return (
    <div className="flex flex-wrap items-start justify-between gap-14">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6 max-[480px]:basis-full">
        <h1 className="t-h1">Pay for your {booking.item ?? "seat"}s</h1>
        <p
          role="timer"
          aria-live="off"
          className={`flex items-center gap-2 rounded-control p-3.5 font-semibold ${left ? "bg-panel" : "bg-sand"}`}
        >
          <TbClock size={22} className="shrink-0" aria-hidden />
          {left
            ? `We hold your ${booking.item ?? "seat"}s for ${clock(left)} more.`
            : "Your time to pay ran out. The seats may go to someone else."}
        </p>
        <Elements stripe={stripe} options={FONTS}>
          <CardForm booking={booking} timeUp={!left} again={again} />
        </Elements>
        <section className="flex flex-col gap-3">
          <h2 className="t-h3">If you cancel later</h2>
          <RefundRules />
        </section>
      </div>
      <OrderSummary trip={booking.ticket} booking={booking} />
    </div>
  );
};

const Pay = () => {
  const { query, booking } = useBooking();
  return (
    <div className="page">
      <Title>Pay for your seats</Title>
      <QueryView query={query} loading="Loading your booking">
        {() => {
          if (booking?.status === "held") return <Paying booking={booking} />;
          if (booking?.status === "paid") {
            return (
              <Notice
                title={WHY_NOT.paid}
                action={<Button to={`/my-bookings/${booking._id}/ticket`}>Open ticket</Button>}
              />
            );
          }
          const isOff = isTripCancelled(booking);
          const action = isOff ? (
            <Button to="/tickets">Find another trip</Button>
          ) : booking?.ticket ? (
            <Button to={`/tickets/${booking.ticketId}?class=${booking.classKey}`}>Choose seats again</Button>
          ) : (
            <Button to="/my-bookings">Open my bookings</Button>
          );
          return (
            <Notice
              title={isOff ? "This trip was cancelled" : (WHY_NOT[booking?.status] ?? "We can't find this booking")}
              action={action}
            />
          );
        }}
      </QueryView>
    </div>
  );
};

export default Pay;
