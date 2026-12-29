import { Link } from "react-router-dom";
import Band from "../../components/Band";
import Button from "../../components/Button";
import { Field, TextArea } from "../../components/Form";
import RefundRules from "../../components/RefundRules";
import Steps from "../../components/Steps";
import Title from "../../components/Title";
import { SUPPORT_EMAIL } from "../../utils/business";

const STEPS = [
  ["Choose your seats", "Pick a trip, a class and your seats, then enter who is travelling."],
  ["Pay within 15 minutes", "We hold your seats while you pay by card. If time runs out, they go back on sale."],
  ["Travel", "Your ticket is ready as soon as you pay. Open it and show its QR code when you board."],
];

const QUESTIONS = [
  [
    "When do I pay?",
    "Right after you choose your seats and enter the passengers. We hold the seats for 15 minutes, and nothing is charged until you pay.",
  ],
  [
    "Can I cancel?",
    "Before you pay, choose Let these seats go on the payment page. For a paid ticket, open My bookings and choose Manage booking. You can cancel everyone or only some passengers until the trip leaves, and you see how much you get back before you confirm.",
  ],
  [
    "Can I change my booking?",
    "Yes, until 24 hours before the trip leaves. Open My bookings and choose Manage booking to change the date and time, your class, your seats, where you board, or a name or passport number. Each kind of change costs €3, so a new date and other seats together cost €6. If the new trip or class has another price, you pay the difference or get it back. A new phone number is free.",
  ],
  [
    "Can I book a return trip?",
    "Yes. Choose Return when you search and add the day you come back. You pick the trip there, then the trip back, and pay once. You get two tickets. You can change or cancel each trip on its own.",
  ],
  [
    "Where is my ticket?",
    "In My bookings, under the profile icon at the top. A paid ticket is green and has an Open ticket button.",
  ],
  [
    "Why was my payment given back?",
    "You cancelled the ticket, the trip was cancelled, or you paid after your 15 minutes ran out and someone else had the seats by then. The money goes back to your card.",
  ],
  [
    "How do I sell tickets?",
    "Create an account first. An admin then turns on selling for you, and checks each ticket before travellers can see it.",
  ],
];

/** Opens the message in the person's own email app, ready to send. */
const writeEmail = (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const number = form.get("number");
  const subject = encodeURIComponent(number ? `Help with booking ${number}` : "Help with Book Now");
  const body = encodeURIComponent(form.get("message"));
  window.location.assign(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`);
};

const MessageForm = () => (
  <form onSubmit={writeEmail} className="flex min-w-0 flex-[1_1_340px] flex-col gap-5 rounded-panel bg-panel p-7">
    <h2 className="t-h3">Still stuck? Write to us</h2>
    <Field label="Booking number, if you have one" name="number" autoComplete="off" />
    <TextArea
      label="What happened?"
      name="message"
      required
      placeholder="Tell us the trip and the problem."
      hint="This opens your email app with the message ready to send."
    />
    <Button type="submit">Write the email</Button>
    <p className="t-small">
      Or email{" "}
      <a href={`mailto:${SUPPORT_EMAIL}`} className="link">
        {SUPPORT_EMAIL}
      </a>
    </p>
  </form>
);

const Help = () => (
  <>
    <Title>Help</Title>
    <Band title="How can we help?">Answers about booking, paying and travelling.</Band>
    <section className="wrap flex flex-col gap-8 pt-12">
      <h2 className="t-h2">How booking works</h2>
      <Steps steps={STEPS} />
    </section>
    <div className="page !flex-row flex-wrap items-start !gap-16">
      <section className="min-w-0 flex-[999_1_520px] max-[600px]:basis-full">
        <div className="mb-12 max-w-[64ch]">
          <h2 className="t-h2 mb-6" id="refunds">
            Cancelling and refunds
          </h2>
          <RefundRules />
          <p className="mt-4">
            <Link to="/refunds" className="link">
              Everything about refunds
            </Link>
          </p>
        </div>
        <h2 className="t-h2 mb-6">Common questions</h2>
        {QUESTIONS.map(([question, answer]) => (
          <details key={question} open className="border-t-2 border-forest py-[18px]">
            <summary className="t-h3 cursor-pointer">{question}</summary>
            <p className="mt-2.5 max-w-[64ch]">{answer}</p>
          </details>
        ))}
      </section>
      {SUPPORT_EMAIL && <MessageForm />}
    </div>
  </>
);

export default Help;
