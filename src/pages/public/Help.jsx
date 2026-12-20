import Band from "../../components/Band";
import Button from "../../components/Button";
import { Field, TextArea } from "../../components/Form";
import Steps from "../../components/Steps";
import Title from "../../components/Title";

// Set VITE_SUPPORT_EMAIL to show the message form.
const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL;

const STEPS = [
  ["Request your seats", "Pick a trip and your seats. You pay nothing yet."],
  ["The vendor accepts", "The stub of your ticket turns gold. Now you can pay."],
  ["Pay and travel", "The whole ticket turns green. Open it and show it when you board."],
];

const QUESTIONS = [
  ["When do I pay?", "After the vendor accepts your request. Until then you are not charged."],
  [
    "Can I cancel?",
    "Yes, until the vendor accepts your request. Open My bookings from the profile icon at the top and choose Cancel request.",
  ],
  [
    "Where is my ticket?",
    "In My bookings, under the profile icon at the top. A paid ticket is green and has an Open ticket button.",
  ],
  [
    "Why was my request declined?",
    "The vendor could not give you those seats. You were not charged, so you can choose another trip.",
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
