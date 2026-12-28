import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import {
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
  Elements,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import toast from "react-hot-toast";
import cardFont from "@fontsource/titillium-web/files/titillium-web-latin-400-normal.woff2?inline";
import Agree from "../../components/Agree";
import Button from "../../components/Button";
import { Field, FormError } from "../../components/Form";
import { errorText } from "../../services/api";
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
  key: (id) => `paid:${id}`,
  get: (id) => localStorage.getItem(unrecorded.key(id)),
  set: (id, paymentId) => localStorage.setItem(unrecorded.key(id), paymentId),
  clear: (id) => localStorage.removeItem(unrecorded.key(id)),
};

/**
 * Pays with a card. `payment` says what for: its `id` and `amount`, `start` asks our server for the payment,
 * `record` tells it that Stripe took the money, and `done`, `unrecorded` and `finish` are texts.
 * `after` runs once all is recorded, and `timeUp` replaces the form when it is too late. `children` go next to Pay.
 */
const PaymentForm = ({ payment, after, timeUp, children }) => {
  const stripe = useStripe();
  const elements = useElements();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [paymentId, setPaymentId] = useState(() => unrecorded.get(payment.id));

  const reload = () =>
    Promise.all(["my-bookings", "payments", "seats"].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));

  const finish = async (id) => {
    try {
      await payment.record(id);
    } catch (error) {
      // It came too late, and the server has given the money back.
      if (error.response?.status === 409) {
        unrecorded.clear(payment.id);
        setPaymentId(null);
        toast.error(errorText(error), { duration: 10000 });
        await reload();
        return;
      }
      setFailure("Your card was charged, but we could not finish this. Don't pay again. Finish it below.");
      return;
    }
    unrecorded.clear(payment.id);
    toast.success(payment.done);
    await reload();
    after();
  };

  const pay = async (name) => {
    const secret = await payment.start();
    const { error, paymentIntent } = await stripe.confirmCardPayment(secret, {
      payment_method: { card: elements.getElement(CardNumberElement), billing_details: { name } },
    });
    if (error) {
      setFailure(error.message);
    } else if (paymentIntent.status === "succeeded") {
      unrecorded.set(payment.id, paymentIntent.id);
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
        <p>{payment.unrecorded}</p>
        <FormError>{failure}</FormError>
        <Button type="submit" disabled={busy}>
          {busy ? "One moment…" : payment.finish}
        </Button>
      </form>
    );
  }

  if (timeUp) return <div className="flex flex-col items-start gap-4">{timeUp}</div>;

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
          {busy ? "Paying…" : `Pay ${money(payment.amount)}`}
        </Button>
        {children}
      </div>
      <Agree>
        By paying you agree to the <Agree.To to="/terms">Terms</Agree.To> and the{" "}
        <Agree.To to="/refunds">refund rules</Agree.To>.
      </Agree>
      <p className="t-small text-mute">Card details go straight to Stripe. Book Now does not keep them.</p>
    </form>
  );
};

const stripe = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
// The card fields live in Stripe's own frame, so we hand it the font itself.
const FONTS = { fonts: [{ family: "Titillium Web", src: `url(${cardFont})`, weight: "400" }] };

const CardForm = (props) => (
  <Elements stripe={stripe} options={FONTS}>
    <PaymentForm {...props} />
  </Elements>
);

export default CardForm;
