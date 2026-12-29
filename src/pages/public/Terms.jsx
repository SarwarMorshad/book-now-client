import { Link } from "react-router-dom";
import LegalPage, { Points } from "../../components/LegalPage";
import { BUSINESS_NAME, TEST_MODE } from "../../utils/business";

const PRACTICE = [
  "This is a project, not a shop",
  <p>
    Book Now is a personal project that shows how a ticket website works. The trips are examples, payments are in test
    mode and no real money moves. A ticket from here is not valid for travel. The rest of this page describes how the
    website would work with real trips.
  </p>,
];

const SECTIONS = [
  [
    "What Book Now does",
    <>
      <p>
        Book Now is a website where vendors sell bus, train, ferry and plane tickets
        {BUSINESS_NAME && `. It is run by ${BUSINESS_NAME}`}. We show the trips, take the payment and give you the
        ticket.
      </p>
      <p>
        The vendor named on your ticket runs the trip and carries you. The vendor sets the route, times, seats and
        price, and we check each trip before it goes on sale.
      </p>
    </>,
  ],
  [
    "Your account",
    <Points
      items={[
        "You need an account and a confirmed email address to book.",
        "Give your real name, and keep your password to yourself.",
        "Tell us if you think someone else is using your account.",
      ]}
    />,
  ],
  [
    "Booking and paying",
    <Points
      items={[
        "We hold your seats for 15 minutes, or until the trip leaves if that is sooner. If you don't pay in time, they go back on sale.",
        "A return trip is two tickets with one payment. You get both trips or none. After that you can change or cancel each one on its own.",
        "The seats are yours once your payment has gone through. That is when the ticket contract begins.",
        "You see the full price before you pay. Prices are in euros, and we add no fees.",
        "Enter each passenger's name as it is on their ID. Flights through passport control also need passport numbers.",
      ]}
    />,
  ],
  [
    "Your ticket",
    <Points
      items={[
        "Show the QR code when you board. It works once, for everyone in the booking.",
        "Don't share it: whoever shows it first can use it.",
        "Be at your boarding point on time, with the ID or passport your trip needs.",
      ]}
    />,
  ],
  [
    "Changes and cancelling",
    <>
      <p>
        Once someone has booked, a vendor can't change the route, times or boarding points on Book Now. If the trip
        can't run as sold, it must be cancelled, and everyone gets all of their money back.
      </p>
      <p>
        You can change your class, seats, boarding point, and passengers' names and passport numbers until 24 hours
        before the trip leaves. You can also move to another date or time of the same company on the same route, if it
        leaves more than 24 hours from then. Each kind of change costs €3, also when you make several at once. If a new
        date or class forces you to take other seats or board somewhere else, that part is free. Correcting your phone
        number is free.
      </p>
      <p>
        If the new trip or class costs more, you pay the difference too. If it costs less, we give you the difference
        back, less the fees. The new seats are yours once the change is paid. Until then you keep your old ones.
      </p>
      <p>
        You can cancel a paid ticket, or only some of its passengers, until the trip leaves. How much you get back is on
        the{" "}
        <Link to="/refunds" className="link">
          Refunds
        </Link>{" "}
        page.
      </p>
    </>,
  ],
  [
    "If you sell tickets",
    <Points
      items={[
        "Sell only trips you are allowed to run, and describe them truthfully.",
        "Honour every paid ticket. If a trip can't run, cancel it on Book Now so that people get their money back.",
        "Use passengers' names, phone numbers and passport numbers only for the trip they booked.",
        "We can refuse or cancel a trip, and block a vendor who cheats or lets passengers down.",
      ]}
    />,
  ],
  [
    "What is not allowed",
    <Points
      items={[
        "Booking for someone who doesn't know about it, or with a card you may not use.",
        "Holding seats you don't mean to buy.",
        "Copying or changing tickets.",
        "Trying to break into the website or other people's accounts.",
      ]}
    />,
  ],
  [
    "Your rights and changes to this page",
    <p>
      Nothing here takes away rights the law gives you as a customer. If we change these terms, the date on this page
      changes too. The terms that were here when you paid stay the ones for that booking.
    </p>,
  ],
];

const Terms = () => (
  <LegalPage
    title="Terms"
    intro="What you can expect from us, and what we ask of you, when you book or sell on Book Now."
    updated="29 December 2026"
    sections={TEST_MODE ? [PRACTICE, ...SECTIONS] : SECTIONS}
  />
);

export default Terms;
