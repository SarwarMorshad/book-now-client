import { useNavigate } from "react-router-dom";
import ActionButton from "../../../components/ActionButton";
import Button from "../../../components/Button";
import ChangeSummary from "../../../components/ChangeSummary";
import Notice from "../../../components/Notice";
import PayTimer from "../../../components/PayTimer";
import QueryView from "../../../components/QueryView";
import Title from "../../../components/Title";
import { useBooking } from "../../../hooks/useBooking";
import { clock, useCountdown } from "../../../hooks/useCountdown";
import { confirmChange, payForChange, stopChange } from "../../../services/bookings";
import { differences, dueOf } from "../../../utils/changes";
import CardForm from "../CardForm";

const Paying = ({ booking }) => {
  const navigate = useNavigate();
  const { change } = booking;
  const left = useCountdown(change.payBy);
  const manage = `/my-bookings/${booking._id}/manage`;
  return (
    <div className="flex flex-wrap items-start justify-between gap-14">
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6 max-[480px]:basis-full">
        <h1 className="t-h1">Pay for your change</h1>
        <PayTimer left={left}>
          {left ? `Pay within ${clock(left)} to make this change.` : "Your time to pay ran out."}
        </PayTimer>
        <CardForm
          payment={{
            id: change._id,
            amount: dueOf(change),
            start: () => payForChange(booking._id),
            record: (paymentId) => confirmChange(booking._id, paymentId),
            done: "Paid. Your booking is changed.",
            unrecorded: "Your card has been charged. One step is left to change your booking.",
            finish: "Finish my change",
          }}
          after={() => navigate(`/my-bookings/${booking._id}/ticket`, { replace: true, state: { isChanged: true } })}
          timeUp={
            !left && (
              <>
                <p>You were not charged, and your ticket is as it was.</p>
                <Button to={manage}>Make the change again</Button>
              </>
            )
          }
        >
          <ActionButton
            variant="quiet"
            run={() => stopChange(booking._id)}
            done="Nothing was changed"
            refresh={["my-bookings", "tickets", "ticket", "seats"]}
            after={() => navigate(manage, { replace: true })}
          >
            Keep my ticket as it is
          </ActionButton>
        </CardForm>
      </div>
      <ChangeSummary booking={booking} items={differences(booking, change)} cost={change} />
    </div>
  );
};

/** For a change made on the Manage booking pages. The booking changes once it is paid. */
const PayForChange = () => {
  const { query, booking } = useBooking();
  return (
    <div className="page">
      <Title>Pay for your change</Title>
      <QueryView query={query} loading="Loading your booking">
        {() =>
          booking?.change ? (
            <Paying booking={booking} />
          ) : (
            <Notice
              title="There is no change to pay for"
              action={
                <Button to={booking?.status === "paid" ? `/my-bookings/${booking._id}/ticket` : "/my-bookings"}>
                  {booking?.status === "paid" ? "Open ticket" : "Open my bookings"}
                </Button>
              }
            />
          )
        }
      </QueryView>
    </div>
  );
};

export default PayForChange;
