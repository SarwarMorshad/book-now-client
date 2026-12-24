/** Seat and name, one per line, for vendors. Passport numbers only come with a checked ticket. Older bookings have no names, so the buyer stands for everyone. */
const Riders = ({ booking }) => (
  <ul className="flex flex-col gap-0.5">
    {booking.selectedSeats?.map((seat, i) => (
      <li key={seat} className="flex gap-2">
        <span className="min-w-[3.5ch] font-semibold tabular-nums">{seat}</span>
        <span className="min-w-0 break-words">
          {booking.passengers?.[i]?.name ?? booking.user?.name ?? ""}
          {booking.passengers?.[i]?.passport && (
            <span className="t-small block text-mute">Passport {booking.passengers[i].passport}</span>
          )}
        </span>
      </li>
    ))}
  </ul>
);

export default Riders;
