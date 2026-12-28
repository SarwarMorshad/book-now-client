import LegalPage, { Facts, Points } from "../../components/LegalPage";
import { SUPPORT_EMAIL, TEST_MODE } from "../../utils/business";

const PROJECT = [
  "Before you try it",
  <p>
    Book Now is a personal project, not a business. It really does save what you enter, so please use made-up passenger
    names, phone numbers and passport numbers.
  </p>,
];

const SECTIONS = [
  [
    "What we keep",
    <>
      <Facts
        items={[
          ["Your account", "Name, email address, picture if you add one, and when you joined."],
          ["Your bookings", "The trip, seats, passenger names, phone number and boarding point."],
          [
            "Passport numbers",
            "Only for flights through passport control, such as Berlin to London. We lock them with encryption and delete them on their own, as described below.",
          ],
          ["Payments", "The amount, the date, Stripe's number for the payment, and any refund."],
        ]}
      />
      <p>
        We never see your card number: it goes straight to Stripe. We never see your password either: Google's Firebase
        checks it for us. If you book for other people, tell them that you gave us their details.
      </p>
    </>,
  ],
  [
    "Why we need it",
    <Points
      items={[
        "To sell you the ticket, let you board and give your money back. We can't do that without these details.",
        "To keep the website safe, for example by limiting how often one internet address can try something.",
        "To keep a record of bookings and payments.",
      ]}
    />,
  ],
  [
    "Who can see it",
    <>
      <Points
        items={[
          "The vendor of your trip sees your name, email address and phone number, and the passengers. When they check your ticket for such a flight, they also see the passport numbers.",
          "Our admins see accounts and bookings, but never passport numbers.",
        ]}
      />
      <p>We don't sell your details, show adverts or follow you around the web.</p>
    </>,
  ],
  [
    "Companies that work for us",
    <>
      <Facts
        items={[
          ["Stripe", "Takes card payments and sends refunds."],
          ["Google", "Firebase looks after logins."],
          ["MongoDB Atlas", "Holds our database, in Frankfurt, Germany."],
          ["Vercel", "Runs our server, in Frankfurt, Germany."],
          ["Netlify", "Delivers the website to your browser."],
          ["ImgBB", "Holds pictures people upload. Anyone who has a picture's address can open it."],
        ]}
      />
      <p>
        They see what they need for that job, including your internet address when your browser talks to them. Some of
        them, such as Google and Stripe, also work outside the European Union, for example in the United States.
      </p>
    </>,
  ],
  [
    "How long we keep it",
    <Points
      items={[
        "Passport numbers: until 7 days after the trip leaves. If a passenger or the whole ticket is cancelled, we delete theirs at once. If you never pay, after 3 days.",
        "Your account: until you ask us to delete it.",
        "Bookings and payments: as long as we need them for your trip, refunds and our accounts.",
      ]}
    />,
  ],
  [
    "What stays in your browser",
    <>
      <p>
        We don't use cookies for adverts or statistics. Your browser keeps your login, your name and email, and the
        phone number you last booked with, so that you don't have to enter them again. Logging out removes the login,
        name and email. The phone number stays until you clear this website's data in your browser.
      </p>
      <p>Stripe sets its own cookies when you open the payment page. It uses them to stop card fraud.</p>
    </>,
  ],
  [
    "Your rights",
    <>
      <p>You can ask us to:</p>
      <Points
        items={[
          "show you what we keep about you, or send you a copy",
          "correct it (you can change your name and picture yourself, in your profile)",
          "delete it, unless the law says we must keep it",
          "stop or limit how we use it",
        ]}
      />
      <p>
        {SUPPORT_EMAIL && "Write to us from the email address of your account. "}If you are not happy with our answer,
        you can complain to the data protection authority where you live.
      </p>
    </>,
  ],
];

const Privacy = () => (
  <LegalPage
    title="Privacy"
    intro="What we know about you, why we need it, and who else can see it."
    updated="28 December 2026"
    sections={TEST_MODE ? [PROJECT, ...SECTIONS] : SECTIONS}
  />
);

export default Privacy;
