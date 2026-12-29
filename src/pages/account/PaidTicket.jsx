import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import Notice from "../../components/Notice";
import { HalfName, HalfNote } from "../../components/OtherHalf";
import QueryView from "../../components/QueryView";
import TicketQr from "../../components/TicketQr";
import Title from "../../components/Title";
import { useBooking } from "../../hooks/useBooking";
import { boardedOn, longDay, money, onDate } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { backText, refundText } from "../../utils/refunds";
import { halfName } from "../../utils/returnTrips";
import { placesOf } from "../../utils/seats";
import { arrivesText, bookingNumber, routeOf } from "../../utils/trips";

const Detail = ({ name, children }) => (
  <div className="min-w-0">
    <dt className="t-small">{name}</dt>
    <dd className="break-words text-xl font-semibold">{children}</dd>
  </div>
);

/** Who sits where. Older bookings have no names, so the account holder stands for everyone. */
const Passengers = ({ booking, fallback }) => {
  const names = booking.passengers ?? [];
  return (
    <div className="flex flex-col gap-3 border-t-2 border-dashed border-cream pt-8">
      <h2 className="t-small">{names.length > 1 ? "Passengers" : "Passenger"}</h2>
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-x-6 gap-y-2">
        {(names.length ? names : [{ name: fallback }]).map(({ name }, i) => (
          <li key={booking.selectedSeats[i] ?? i} className="flex gap-3 text-xl font-semibold">
            {booking.selectedSeats[i] && <span className="min-w-[3ch] tabular-nums">{booking.selectedSeats[i]}</span>}
            <span className="min-w-0 break-words">{name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Says why this ticket is a new one: a change, or `cancelled` seats with their `title` and refund. */
const NewTicket = ({ cancelled }) => (
  <div role="status" className="no-print flex flex-col gap-1 rounded-control bg-panel p-3.5">
    <p className="break-words font-semibold">{cancelled?.title ?? "Your booking is changed."}</p>
    <p>
      {cancelled && `${backText(cancelled)} `}
      If you printed the old ticket, print this one. The old code no longer works.
    </p>
  </div>
);

/** Each half of a return trip has its own code, so say which one this is. */
const WhichHalf = ({ booking, other }) => (
  <HalfNote
    title={`This is your ${halfName(booking)}`}
    action={
      <Button to={`/my-bookings/${other._id}/ticket`} variant="quiet">
        Open ticket {other.pair.leg}
      </Button>
    }
  >
    The {halfName(other)}, <HalfName booking={other} />, has its own ticket.
  </HalfNote>
);

/** The ticket to show when boarding. It can be printed or saved as a PDF from the browser. */
const PaidTicket = () => {
  const { user } = useAuth();
  const { query, booking, other } = useBooking();
  const trip = booking?.ticket;
  const { state } = useLocation();

  return (
    <div className="page">
      <Title>Your ticket</Title>
      <QueryView query={query} loading="Loading your ticket">
        {() =>
          booking?.status !== "paid" ? (
            <Notice
              title={booking?.status === "ticketCancelled" ? "This ticket was cancelled" : "No ticket here yet"}
              action={<Button to="/my-bookings">Open my bookings</Button>}
            >
              {booking?.status === "ticketCancelled"
                ? refundText(booking)
                : "A ticket appears after you pay for the booking."}
            </Notice>
          ) : (
            <>
              {(state?.isChanged || state?.cancelled) && <NewTicket cancelled={state.cancelled} />}
              {other?.status === "paid" && other.ticket && <WhichHalf booking={booking} other={other} />}
              <article className="print-exact flex flex-col gap-8 rounded-panel bg-olive p-8 text-cream max-[480px]:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                  <span className="font-display text-[29px] leading-none">Book Now</span>
                  <span className="text-xl font-semibold">{bookingNumber(booking)}</span>
                </div>
                <h1 className="t-h1 break-words">{routeOf(trip)}</h1>
                <dl className="grid grid-cols-[repeat(auto-fit,minmax(190px,1fr))] gap-6 border-t-2 border-dashed border-cream pt-8">
                  <Detail name="Leaves">
                    {trip ? `${longDay(trip.departureDate)}, ${trip.departureTime}` : "Ask the vendor"}
                  </Detail>
                  {trip?.durationMinutes > 0 && <Detail name="Arrives">{arrivesText(trip)}</Detail>}
                  {booking.boardingPoint && (
                    <Detail name="Board at">
                      {booking.boardingPoint.place}, {booking.boardingPoint.time}
                    </Detail>
                  )}
                  {trip?.serviceNumber && (
                    <Detail name={MODES[trip.transportType]?.number}>{trip.serviceNumber}</Detail>
                  )}
                  {booking.className && <Detail name="Class">{booking.className}</Detail>}
                  <Detail name="Place">{placesOf(booking)}</Detail>
                  <Detail name="Travel by">{MODES[trip?.transportType]?.label ?? "Ask the vendor"}</Detail>
                  <Detail name="Sold by">{trip?.vendorName ?? "Trip no longer listed"}</Detail>
                  <Detail name="Paid">
                    {money(booking.totalPrice)}, {onDate(booking.paidAt ?? booking.updatedAt)}
                  </Detail>
                </dl>
                <Passengers booking={booking} fallback={user.name} />
                {booking.ticketCode && (
                  <div className="flex flex-wrap items-center gap-6 border-t-2 border-dashed border-cream pt-8">
                    <div className="w-[220px] max-w-full shrink-0">
                      <TicketQr code={booking.ticketCode} />
                    </div>
                    <p className="max-w-[34ch] flex-[1_1_200px] text-xl">
                      {booking.boardedAt
                        ? `Used to board on ${boardedOn(booking.boardedAt, trip?.fromZone)}.`
                        : "Show this code when you board. It works once, for everyone on this ticket, so don't share it."}
                    </p>
                  </div>
                )}
              </article>
              <div className="no-print flex flex-wrap items-center gap-5">
                <Button onClick={() => window.print()}>Print or save as PDF</Button>
                {booking.refundNow && (
                  <Button to={`/my-bookings/${booking._id}/manage`} variant="quiet">
                    Manage booking
                  </Button>
                )}
                <Link to="/my-bookings" className="link">
                  Back to my bookings
                </Link>
              </div>
            </>
          )
        }
      </QueryView>
    </div>
  );
};

export default PaidTicket;
