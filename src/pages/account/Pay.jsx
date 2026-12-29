import { useNavigate } from "react-router-dom";
import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import OrderSummary from "../../components/OrderSummary";
import PayTimer from "../../components/PayTimer";
import QueryView from "../../components/QueryView";
import RefundRules from "../../components/RefundRules";
import Title from "../../components/Title";
import TripSteps from "../../components/TripSteps";
import { useBooking } from "../../hooks/useBooking";
import { clock, useCountdown } from "../../hooks/useCountdown";
import { cancelBooking } from "../../services/bookings";
import { createPaymentIntent, recordPayment } from "../../services/payments";
import { isTripCancelled } from "../../utils/refunds";
import { seatsPage } from "../../utils/returnTrips";
import { dayOf } from "../../utils/trips";
import CardForm from "./CardForm";

const WHY_NOT = {
  paid: "This booking is already paid",
  expired: "Your time to pay ran out",
  cancelled: "You let these seats go",
  ticketCancelled: "This ticket was cancelled",
  refunded: "This payment was given back",
};

/** Where to choose the seats again. A return trip starts with the trip there. */
const againPage = (booking, other) => {
  const [there, back] = booking.pair?.leg === "back" && other ? [other, booking] : [booking, other];
  return seatsPage({ id: there.ticketId, classKey: there.classKey }, back?.ticket && dayOf(back.ticket));
};

/** `legs` is the booking to pay for, or both of a return trip with the trip there first. */
const Paying = ({ legs }) => {
  const [booking, back] = legs;
  const navigate = useNavigate();
  const left = useCountdown(booking.payBy);
  const again = againPage(booking, back);
  return (
    <div className="flex flex-wrap items-start justify-between gap-14">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6 max-[480px]:basis-full">
        <h1 className="t-h1">Pay for your {back ? "return trip" : `${booking.item ?? "seat"}s`}</h1>
        <PayTimer left={left}>
          {left
            ? `We hold your ${booking.item ?? "seat"}s for ${clock(left)} more.`
            : "Your time to pay ran out. The seats may go to someone else."}
        </PayTimer>
        <CardForm
          payment={{
            id: booking._id,
            amount: booking.pair?.total ?? booking.totalPrice,
            start: () => createPaymentIntent(booking._id),
            record: (paymentId) => recordPayment(booking._id, paymentId),
            done: back ? "Paid. Both tickets are ready." : "Paid. Your ticket is ready.",
            unrecorded: "Your card has been charged for this booking. One step is left to get your ticket.",
            finish: "Finish my booking",
          }}
          after={() => navigate(`/my-bookings/${booking._id}/ticket`, { replace: true })}
          timeUp={
            !left && (
              <>
                <p>You were not charged. Choose your seats again to book this trip.</p>
                <Button to={again}>Choose seats again</Button>
              </>
            )
          }
        >
          <ActionButton
            variant="quiet"
            run={() => cancelBooking(booking._id)}
            done="Seats let go"
            refresh={["my-bookings", "tickets", "ticket", "seats"]}
            after={() => navigate(again, { replace: true })}
            confirm={{
              title: "Let these seats go?",
              body: "They go back on sale at once, and you can't undo this.",
              yes: "Let them go",
              no: "Keep them",
            }}
          >
            Let these seats go
          </ActionButton>
        </CardForm>
        <section className="flex flex-col gap-3">
          <h2 className="t-h3">If you cancel later</h2>
          {back && <p>You can cancel each trip on its own. These rules count for each one.</p>}
          <RefundRules />
        </section>
      </div>
      <OrderSummary legs={legs.map((leg) => ({ trip: leg.ticket, booking: leg }))} />
    </div>
  );
};

const Pay = () => {
  const { query, booking, other } = useBooking();
  const legs = [booking, other].filter(Boolean).sort((a) => (a.pair?.leg === "back" ? 1 : -1));
  return (
    <div className="page">
      <Title>Pay for your seats</Title>
      {other && booking.status === "held" && <TripSteps step={4} />}
      <QueryView query={query} loading="Loading your booking">
        {() => {
          if (booking?.status === "held") return <Paying legs={legs} />;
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
            <Button to={againPage(booking, other)}>Choose seats again</Button>
          ) : (
            <Button to="/my-bookings">Open my bookings</Button>
          );
          return (
            <Notice
              title={
                isOff
                  ? other
                    ? "One of these trips was cancelled"
                    : "This trip was cancelled"
                  : (WHY_NOT[booking?.status] ?? "We can't find this booking")
              }
              action={action}
            />
          );
        }}
      </QueryView>
    </div>
  );
};

export default Pay;
