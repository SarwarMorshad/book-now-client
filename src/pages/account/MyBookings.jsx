import { useQuery } from "@tanstack/react-query";
import BookingTicket from "../../components/BookingTicket";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import ReturnTicket from "../../components/ReturnTicket";
import AccountLayout from "../../layouts/AccountLayout";
import { getMyBookings } from "../../services/bookings";
import { otherHalf } from "../../utils/returnTrips";
import { byDeparture, hasLeft } from "../../utils/trips";

const ENDED = "Cancelled and refunded";

/** The first group whose test passes gets the booking. */
// Seats that were let go or not paid for in time are left out: nothing was bought.
const GROUPS = [
  ["Waiting for payment", (booking) => booking.status === "held"],
  ["Past trips", (booking) => booking.status === "paid" && hasLeft(booking.ticket)],
  ["Ready to travel", (booking) => booking.status === "paid"],
  [ENDED, (booking) => ["ticketCancelled", "refunded"].includes(booking.status)],
];
const ORDER = ["Waiting for payment", "Ready to travel", ENDED, "Past trips"];

const groupName = (booking) => GROUPS.find(([, test]) => test(booking))?.[0];

// A return trip stays together. It goes where the half that needs the most attention belongs.
const ATTENTION = ["Waiting for payment", "Ready to travel", "Past trips", ENDED];
const groupOf = (legs) => ATTENTION.find((name) => legs.some((booking) => groupName(booking) === name));

/** Each booking in a list of its own, or with the other half of a return trip, the trip there first. */
const together = (bookings) => {
  const shown = bookings.filter(groupName);
  return shown.flatMap((booking) => {
    const other = otherHalf(shown, booking);
    if (!other) return [[booking]];
    return booking.pair.leg === "there" ? [[booking, other]] : [];
  });
};

/** When to go next: the first half that can still be used. */
const nextOf = (legs) => (legs.find((booking) => groupName(booking) === "Ready to travel") ?? legs[0]).ticket;

const BookingGroups = ({ bookings }) =>
  ORDER.map((name) => {
    const group = together(bookings)
      .filter((legs) => groupOf(legs) === name)
      .sort((a, b) => byDeparture(nextOf(a), nextOf(b)));
    if (name === "Past trips") group.reverse();
    return (
      group.length > 0 && (
        <section key={name} className="flex flex-col gap-3">
          <h2 className="t-h3">{name}</h2>
          {group.map((legs) =>
            legs.length > 1 ? (
              <ReturnTicket key={legs[0]._id} legs={legs} />
            ) : (
              <BookingTicket key={legs[0]._id} booking={legs[0]} />
            ),
          )}
        </section>
      )
    );
  });

const MyBookings = () => {
  const bookings = useQuery({ queryKey: ["my-bookings"], queryFn: getMyBookings });
  return (
    <AccountLayout title="My bookings">
      <QueryView query={bookings} loading="Loading your bookings">
        {(list) =>
          list.some(groupName) ? (
            <BookingGroups bookings={list} />
          ) : (
            <Notice title="No bookings yet" action={<Button to="/tickets">Find tickets</Button>}>
              When you book seats, the trip appears here.
            </Notice>
          )
        }
      </QueryView>
    </AccountLayout>
  );
};

export default MyBookings;
