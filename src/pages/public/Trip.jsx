import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TbCheck } from "react-icons/tb";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { getTicket } from "../../services/tickets";
import { longDay } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { priceOf } from "../../utils/seats";
import { arrivalOf, countriesOf, daysText, journeyOf, routeOf } from "../../utils/trips";
import SeatPanel from "./SeatPanel";

const searchFor = (from, to) => `/tickets?${new URLSearchParams({ from, ...(to && { to }) })}`;

const Fact = ({ name, value, note }) => (
  <div>
    <dt className="mb-2 font-semibold">{name}</dt>
    <dd className="t-time">{value}</dd>
    <dd className="mt-1 text-mute">{note}</dd>
  </div>
);

const Photo = ({ trip }) => {
  const [broken, setBroken] = useState(false);
  if (!trip.imageUrl || broken) return null;
  return (
    <img
      src={trip.imageUrl}
      alt={`Photo from ${trip.vendorName}`}
      loading="lazy"
      className="aspect-[2/1] w-full rounded-panel bg-sunk object-cover"
      onError={() => setBroken(true)}
    />
  );
};

const TripDetails = ({ trip }) => {
  const arrival = arrivalOf(trip);
  return (
    <div className="page !flex-row flex-wrap items-start justify-between !gap-12">
      <Title>{routeOf(trip)}</Title>
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6 max-[480px]:basis-full">
        <p>
          <Link to={searchFor(trip.fromLocation)} className="link">
            All tickets from {trip.fromLocation}
          </Link>
        </p>
        <div>
          <h1 className="t-h1 break-words" style={{ fontSize: "clamp(42px, 6.4vw, 80px)" }}>
            {routeOf(trip)}
          </h1>
          <p className="mt-2 text-xl text-mute">{countriesOf(trip)}</p>
          <p className="mt-3 break-words text-xl">{trip.title}</p>
          <p className="mt-1 text-mute">
            {[MODES[trip.transportType]?.label, trip.serviceNumber].filter(Boolean).join(", ")}
          </p>
        </div>
        <dl className="my-2 flex flex-wrap gap-x-12 gap-y-6 border-y-[3px] border-forest py-6">
          <Fact name="Leaves" value={trip.departureTime} note={longDay(trip.departureDate)} />
          {arrival && (
            <Fact
              name="Arrives"
              value={arrival.time}
              note={[
                daysText(arrival.days),
                arrival.isOtherClock && `${trip.toLocation} time`,
                `takes ${journeyOf(trip)}`,
              ]
                .filter(Boolean)
                .join(", ")}
            />
          )}
          <Fact
            name="Price"
            value={priceOf(trip)}
            note={trip.classes.length > 1 ? "depends on the class" : "per seat"}
          />
          <Fact name="Free" value={trip.quantity} note={`of ${trip.seats} places`} />
        </dl>
        {trip.needsPassport && (
          <p>This flight goes through passport control. You need the passport number of everyone who travels.</p>
        )}
        {trip.boardingPoints?.length > 0 && (
          <>
            <h2 className="t-h3">Where to board</h2>
            <ul className="flex flex-col gap-2">
              {trip.boardingPoints.map(({ place, time }) => (
                <li key={place} className="flex gap-4">
                  <span className="w-[5ch] shrink-0 font-semibold tabular-nums">{time}</span>
                  {place}
                </li>
              ))}
            </ul>
            {trip.boardingPoints.length > 1 && <p className="text-mute">You choose your place when you book.</p>}
          </>
        )}
        {trip.perks?.length > 0 && (
          <>
            <h2 className="t-h3">On board</h2>
            <ul className="flex flex-wrap gap-x-7 gap-y-2">
              {trip.perks.map((perk) => (
                <li key={perk} className="flex items-center gap-2">
                  <TbCheck size={22} aria-hidden />
                  {perk}
                </li>
              ))}
            </ul>
          </>
        )}
        <h2 className="t-h3">Sold by {trip.vendorName}</h2>
        <p className="max-w-[60ch] text-mute">
          Choose your seats, enter who is travelling and pay by card. We hold your seats for 15 minutes while you pay.
        </p>
        <Photo trip={trip} />
      </div>
      <section
        aria-label="Seats"
        className="flex min-w-0 flex-[0_1_400px] flex-col gap-5 rounded-panel bg-panel p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-4"
      >
        <SeatPanel trip={trip} similar={searchFor(trip.fromLocation, trip.toLocation)} />
      </section>
    </div>
  );
};

const Trip = () => {
  const { ticketId } = useParams();
  const trip = useQuery({ queryKey: ["ticket", ticketId], queryFn: () => getTicket(ticketId) });
  if (trip.isSuccess) return <TripDetails trip={trip.data} />;
  return (
    <div className="page">
      <QueryView query={trip} loading="Loading trip" />
    </div>
  );
};

export default Trip;
