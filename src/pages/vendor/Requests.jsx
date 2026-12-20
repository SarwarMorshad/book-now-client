import { useQuery } from "@tanstack/react-query";
import ActionButton from "../../components/ActionButton";
import DataTable, { Actions, TwoLines } from "../../components/DataTable";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import { BookingStatus } from "../../components/Status";
import TripCell from "../../components/TripCell";
import DashboardHeading from "../../layouts/DashboardHeading";
import { acceptBooking, declineBooking, getRequests } from "../../services/bookings";
import { money } from "../../utils/format";
import { seatsOf } from "../../utils/seats";
import { hasLeft, routeOf } from "../../utils/trips";
import AddButton from "./AddButton";

const COLUMNS = [
  { label: "Traveller", width: 22 },
  { label: "Trip", width: 25 },
  { label: "Seats", width: 13 },
  { label: "Total", width: 11, num: true },
  { label: "", width: 29, num: true },
];
const REFRESH = ["requests"];

const isWaiting = (booking) => booking.status === "pending" && !hasLeft(booking.ticket);

const headline = (waiting) => {
  if (!waiting) return "No one is waiting for your answer.";
  return waiting === 1
    ? "1 traveller is waiting for your answer."
    : `${waiting} travellers are waiting for your answer.`;
};

const Answer = ({ booking }) => {
  if (booking.status !== "pending") return <BookingStatus status={booking.status} />;
  if (hasLeft(booking.ticket)) return <span className="text-mute">The trip has left</span>;
  return (
    <>
      <ActionButton
        variant="quiet"
        small
        run={() => declineBooking(booking._id)}
        done="Request declined"
        refresh={REFRESH}
        confirm={{
          title: `Decline ${booking.user?.name ?? "this traveller"}?`,
          body: `${routeOf(booking.ticket)}, ${seatsOf(booking)}. You can't undo this.`,
          yes: "Decline request",
        }}
      >
        Decline
      </ActionButton>
      <ActionButton small run={() => acceptBooking(booking._id)} done="Accepted. They can pay now." refresh={REFRESH}>
        Accept
      </ActionButton>
    </>
  );
};

const rowFor = (booking) => ({
  key: booking._id,
  cells: [
    <TwoLines top={booking.user?.name ?? "Deleted account"} bottom={booking.user?.email} />,
    <TripCell trip={booking.ticket} />,
    seatsOf(booking),
    money(booking.totalPrice),
    <Actions>
      <Answer booking={booking} />
    </Actions>,
  ],
});

const Requests = () => {
  const requests = useQuery({ queryKey: ["requests"], queryFn: getRequests });
  return (
    <>
      <DashboardHeading title="Requests" action={<AddButton />}>
        {requests.isSuccess ? headline(requests.data.filter(isWaiting).length) : "Travellers asking for your seats."}
      </DashboardHeading>
      <QueryView query={requests} loading="Loading requests">
        {(list) =>
          list.length ? (
            <DataTable
              label="Booking requests"
              columns={COLUMNS}
              rows={[...list].sort((a, b) => isWaiting(b) - isWaiting(a)).map(rowFor)}
            />
          ) : (
            <Notice title="No requests yet">When a traveller asks for your seats, the request appears here.</Notice>
          )
        }
      </QueryView>
    </>
  );
};

export default Requests;
