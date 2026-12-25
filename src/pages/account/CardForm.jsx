import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { CardCvcElement, CardExpiryElement, CardNumberElement, useElements, useStripe } from "@stripe/react-stripe-js";
import toast from "react-hot-toast";
import Agree from "../../components/Agree";
import ActionButton from "../../components/ActionButton";
import Button from "../../components/Button";
import { Field, FormError } from "../../components/Form";
import { errorText } from "../../services/api";
import { cancelBooking } from "../../services/bookings";
import { createPaymentIntent, recordPayment } from "../../services/payments";
import { TEST_MODE } from "../../utils/business";
import { money } from "../../utils/format";

const STYLE = {
  style: {
    base: {
      fontSize: "17px",
      color: "#283618",
      fontFamily: "'Titillium Web', sans-serif",
      "::placeholder": { color: "#545c34" },
    },
    invalid: { color: "#8a3d10" },
  },
};

/** A box around one of Stripe's own inputs, which keep the card number away from our code. */
const CardField = ({ label, className = "", children }) => (
  <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
    <span className="text-base font-semibold leading-tight">{label}</span>
    <div className="control py-[13px]">{children}</div>
  </div>
);

// A payment Stripe took but our server has not recorded yet. Kept in the browser so that
// loading the page again finishes that payment instead of charging the card twice.
const unrecorded = {
  key: (bookingId) => `paid:${bookingId}`,
  get: (bookingId) => localStorage.getItem(unrecorded.key(bookingId)),
  set: (bookingId, paymentId) => localStorage.setItem(unrecorded.key(bookingId), paymentId),
  clear: (bookingId) => localStorage.removeItem(unrecorded.key(bookingId)),
};

/** `timeUp` is true once the seats are no longer held. `again` is where to choose seats again. */
const CardForm = ({ booking, timeUp, again }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [paymentId, setPaymentId] = useState(() => unrecorded.get(booking._id));

  const finish = async (id) => {
    try {
      await recordPayment(booking._id, id);
    } catch {
      setFailure("Your card was charged, but we could not mark the booking as paid. Don't pay again. Finish it below.");
      return;
    }
    unrecorded.clear(booking._id);
    toast.success("Paid. Your ticket is ready.");
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] }),
      queryClient.invalidateQueries({ queryKey: ["payments"] }),
    ]);
    navigate(`/my-bookings/${booking._id}/ticket`, { replace: true });
  };

  const pay = async (name) => {
    const secret = await createPaymentIntent(booking._id);
    const { error, paymentIntent } = await stripe.confirmCardPayment(secret, {
      payment_method: { card: elements.getElement(CardNumberElement), billing_details: { name } },
    });
    if (error) {
      setFailure(error.message);
    } else if (paymentIntent.status === "succeeded") {
      unrecorded.set(booking._id, paymentIntent.id);
      setPaymentId(paymentIntent.id);
      await finish(paymentIntent.id);
    } else {
      setFailure("Your bank has not finished this payment. Check with your bank before you try again.");
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name")?.trim();
    setBusy(true);
    setFailure("");
    try {
      await (paymentId ? finish(paymentId) : pay(name));
    } catch (error) {
      setFailure(errorText(error));
    } finally {
      setBusy(false);
    }
  };

  if (paymentId) {
    return (
      <form onSubmit={submit} className="flex flex-col items-start gap-6">
        <p>Your card has been charged for this booking. One step is left to get your ticket.</p>
        <FormError>{failure}</FormError>
        <Button type="submit" disabled={busy}>
          {busy ? "One moment…" : "Finish my booking"}
        </Button>
      </form>
    );
  }

  if (timeUp) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p>You were not charged. Choose your seats again to book this trip.</p>
        <Button to={again}>Choose seats again</Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <Field label="Name on card" name="name" autoComplete="cc-name" required />
      <CardField label="Card number">
        <CardNumberElement options={{ ...STYLE, placeholder: "1234 1234 1234 1234" }} />
      </CardField>
      <div className="flex flex-wrap gap-4">
        <CardField label="Expiry date" className="flex-[1_1_140px]">
          <CardExpiryElement options={STYLE} />
        </CardField>
        <CardField label="Security code" className="flex-[1_1_140px]">
          <CardCvcElement options={{ ...STYLE, placeholder: "3 digits" }} />
        </CardField>
      </div>
      {TEST_MODE && (
        <p className="t-small rounded-control border-2 border-dashed border-edge p-3.5">
          Test mode: no real money moves. Use card 4242 4242 4242 4242, any later date and any 3 digits.
        </p>
      )}
      <FormError>{failure}</FormError>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={!stripe || busy}>
          {busy ? "Paying…" : `Pay ${money(booking.totalPrice)}`}
        </Button>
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
      </div>
      <Agree>
        By paying you agree to the <Agree.To to="/terms">Terms</Agree.To> and the{" "}
        <Agree.To to="/refunds">refund rules</Agree.To>.
      </Agree>
      <p className="t-small text-mute">Card details go straight to Stripe. Book Now does not keep them.</p>
    </form>
  );
};

export default CardForm;
