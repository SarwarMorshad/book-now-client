import { Link } from "react-router-dom";
import LegalPage, { Points } from "../../components/LegalPage";
import RefundRules from "../../components/RefundRules";

const SECTIONS = [
  [
    "What you get back",
    <>
      <RefundRules />
      <p>
        We count from the time the trip leaves, by the local time there. The vendor keeps the part you don't get back.
        Once the trip has left, a ticket can't be cancelled.
      </p>
      <p>
        The rule counts for each seat you cancel. If you changed your booking, it is a part of the price you have now.
        The €3 fees for changes are not given back when you cancel.
      </p>
    </>,
  ],
  [
    "How to cancel",
    <>
      <p>
        Open{" "}
        <Link to="/my-bookings" className="link">
          My bookings
        </Link>{" "}
        and choose Manage booking, then Cancel ticket. You see the exact amount before you confirm.
      </p>
      <Points
        items={[
          "You can cancel everyone or only some of the passengers. The others keep their seats and get a new ticket. The old one no longer works.",
          "It can't be undone. The cancelled seats go back on sale at once.",
          "A ticket that was used to board can't be cancelled.",
        ]}
      />
    </>,
  ],
  [
    "Return trips",
    <p>
      The trip there and the trip back are two tickets. You can cancel one and keep the other. The rules above count for
      each one, from the time that trip leaves.
    </p>,
  ],
  [
    "When you change to a cheaper trip",
    <p>
      You get the price difference back, less the €3 fee for each kind of change. You see the amount before you confirm.
    </p>,
  ],
  [
    "When a trip is cancelled",
    <>
      <p>
        If the vendor or Book Now cancels the trip, everyone who paid gets all of their money back, fees for changes
        included. You don't have to ask for it.
      </p>
      <p>
        If it was one half of a return trip, you can keep the other half, or cancel it before it leaves and get all of
        its money back too.
      </p>
    </>,
  ],
  [
    "When you haven't paid yet",
    <p>
      Letting seats go before you pay costs nothing. If your payment arrives after your 15 minutes ran out and someone
      else has the seats by then, or if you pay twice, we give all of that payment back.
    </p>,
  ],
  [
    "When the money arrives",
    <p>
      We send it to the card you paid with, usually within minutes. Your bank then needs about 5 to 10 days to show it.
      You can follow each refund in My bookings and under Payments.
    </p>,
  ],
];

const Refunds = () => (
  <LegalPage
    title="Refunds"
    intro="How much you get back when you cancel, and when it reaches your card."
    updated="29 December 2026"
    sections={SECTIONS}
  />
);

export default Refunds;
