import { useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TbCheck } from "react-icons/tb";
import ChosenTrip from "../../components/ChosenTrip";
import OtherDays from "../../components/OtherDays";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import TripSteps from "../../components/TripSteps";
import { useSeats } from "../../hooks/useSeats";
import { tripQuery } from "../../services/tripQueries";
import { longDay } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { backPage, choiceIn, legOf, returnDay, seatsPage } from "../../utils/returnTrips";
import { priceOf } from "../../utils/seats";
import { arrivalOf, countriesOf, dayOf, daysText, journeyOf, routeOf } from "../../utils/trips";
import SeatPanel from "./SeatPanel";

const searchFor = (fields) => `/tickets?${new URLSearchParams(fields)}`;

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

/** The list this trip comes from: its address and the name of the link. */
const listFor = (trip, day, there) => {
  const { fromLocation: from, toLocation: to } = trip;
  if (there) return [backPage(there.choice, day), "All trips back"];
  if (day) return [searchFor({ from, to, on: dayOf(trip), return: day }), "All trips there"];
  return [searchFor({ from }), `All tickets from ${from}`];
};

/** `day` is when someone comes back, and `there` is their trip there when this one is the trip back. */
const TripDetails = ({ trip: loaded, day, there }) => {
  const { trip, seats, isOffSale } = useSeats(loaded);
  const arrival = arrivalOf(trip);
  const [list, listName] = listFor(trip, day, there);
  return (
    <div className="page !flex-row flex-wrap items-start justify-between !gap-12">
      <Title>{routeOf(trip)}</Title>
      {day && (
        <div className="-mb-5 w-full">
          <TripSteps step={there ? 2 : 1} />
        </div>
      )}
      <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-6 max-[480px]:basis-full">
        <p>
          <Link to={list} className="link">
            {listName}
          </Link>
        </p>
        <div>
          <h1 className="t-h1 break-words" style={{ fontSize: "clamp(42px, 6.4vw, 80px)" }}>
            {routeOf(trip)}
          </h1>
          <p className="mt-2 text-xl text-mute">{countriesOf(trip)}</p>
          <p className="mt-3 break-words text-xl">{trip.title}</p>
          <p className="mt-1 text-mute">
            {[MODES[trip.transportType]?.label, trip.serviceNumber].filter(Boolean).join(" ")}, sold by{" "}
            {trip.vendorName}
          </p>
        </div>
        <OtherDays trip={trip} day={day} there={there} />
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
        {there && <ChosenTrip leg={there} day={day} />}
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
        <Photo trip={trip} />
      </div>
      <section
        aria-label="Seats"
        className="flex min-w-0 flex-[0_1_400px] flex-col gap-5 rounded-panel bg-panel p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-4"
      >
        <SeatPanel
          trip={trip}
          seats={seats}
          isOffSale={isOffSale}
          similar={day ? list : searchFor({ from: trip.fromLocation, to: trip.toLocation })}
          day={day}
          there={there}
        />
      </section>
    </div>
  );
};

const Trip = () => {
  const { ticketId } = useParams();
  const [params] = useSearchParams();
  const day = returnDay(params);
  const chosen = day ? choiceIn(params, "there") : null;
  const trip = useQuery(tripQuery(ticketId));
  const tripThere = useQuery({ ...tripQuery(chosen?.id), enabled: Boolean(chosen) });
  const waitsFor = trip.isSuccess && chosen ? tripThere : trip;
  if (waitsFor.isSuccess) {
    const there = chosen ? legOf(tripThere.data, chosen) : null;
    // The address is not complete, so start again with the trip there.
    if (chosen && !there) return <Navigate to={seatsPage({ id: chosen.id }, day)} replace />;
    return <TripDetails key={ticketId} trip={trip.data} day={day} there={there} />;
  }
  return (
    <div className="page">
      <QueryView query={waitsFor} loading="Loading trip" />
    </div>
  );
};

export default Trip;
