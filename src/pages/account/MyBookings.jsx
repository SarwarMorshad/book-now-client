import { useQuery } from "@tanstack/react-query";
import BookingTicket from "../../components/BookingTicket";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import AccountLayout from "../../layouts/AccountLayout";
import { getMyBookings } from "../../services/bookings";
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

const BookingGroups = ({ bookings }) =>
  ORDER.map((name) => {
    const group = bookings
      .filter((booking) => groupName(booking) === name)
      .sort((a, b) => byDeparture(a.ticket, b.ticket));
    if (name === "Past trips") group.reverse();
    return (
      group.length > 0 && (
        <section key={name} className="flex flex-col gap-3">
          <h2 className="t-h3">{name}</h2>
          {group.map((booking) => (
            <BookingTicket key={booking._id} booking={booking} />
          ))}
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
