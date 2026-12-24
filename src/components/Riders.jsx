/** Seat and name, one per line, for vendors. Older bookings have no names, so the buyer stands for everyone. */
const Riders = ({ booking }) => (
  <ul className="flex flex-col gap-0.5">
    {booking.selectedSeats?.map((seat, i) => (
      <li key={seat} className="flex gap-2">
        <span className="min-w-[3.5ch] font-semibold tabular-nums">{seat}</span>
        <span className="min-w-0 break-words">{booking.passengers?.[i]?.name ?? booking.user?.name ?? ""}</span>
      </li>
    ))}
  </ul>
);

export default Riders;
