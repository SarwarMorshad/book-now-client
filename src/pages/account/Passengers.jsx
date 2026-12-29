import { useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/AuthContext";
import BoardingChoice from "../../components/BoardingChoice";
import Button from "../../components/Button";
import { Field, FormError, Select } from "../../components/Form";
import OrderSummary from "../../components/OrderSummary";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import TripSteps from "../../components/TripSteps";
import { useSeats } from "../../hooks/useSeats";
import { errorText } from "../../services/api";
import { createBooking } from "../../services/bookings";
import { tripQuery } from "../../services/tripQueries";
import { longDay } from "../../utils/format";
import { backPage, choiceIn, legOf, mainChoice, returnDay, seatsPage } from "../../utils/returnTrips";
import { capital, placesOf } from "../../utils/seats";

// Kept in this browser only, so the next booking can start with it.
const PHONE = "book-now-phone";

/** Says it early when someone else takes a chosen seat, so nobody fills in the form for nothing. */
const LostSeats = ({ leg: { trip, kind, seats, pageFor }, isReturn }) => {
  const taken = useSeats(trip).seats.data?.taken ?? [];
  const lost = seats.filter((name) => taken.includes(name));
  if (!lost.length) return null;
  return (
    <FormError>
      {placesOf({ selectedSeats: lost, item: kind.item })}
      {isReturn && ` from ${trip.fromLocation} to ${trip.toLocation}`} {lost.length > 1 ? "are" : "is"} no longer free.{" "}
      <Link to={pageFor(seats.filter((name) => !lost.includes(name)))} className="link">
        Choose other {kind.item}s
      </Link>
    </FormError>
  );
};

/** One traveller. `where` says which seat they have, or both of a return trip. */
const Traveller = ({ i, title, where, defaultName, needsPassport }) => (
  <fieldset className="flex flex-col gap-4 border-t-2 border-dashed border-edge pt-5">
    <legend className="float-left mb-1 font-display text-2xl">{title}</legend>
    {where && <p className="clear-both -mt-2 text-mute">{where}</p>}
    <div className="clear-both grid gap-4 min-[620px]:grid-cols-2">
      <Field
        label="Full name"
        name={`name-${i}`}
        defaultValue={defaultName}
        autoComplete={i === 0 ? "name" : "off"}
        maxLength={80}
        required
      />
      {needsPassport && (
        <Field
          label="Passport number"
          name={`passport-${i}`}
          autoComplete="off"
          pattern="[A-Za-z0-9]{6,12}"
          title="6 to 12 letters and numbers, as printed in the passport"
          required
        />
      )}
    </div>
  </fieldset>
);

/** Where to get on, for each trip of a return trip that has more than one place. */
const BoardingBothWays = ({ legs, onChoose }) => (
  <fieldset className="flex flex-col gap-4 border-t-2 border-dashed border-edge pt-5">
    <legend className="float-left mb-1 font-display text-2xl">Where you board</legend>
    <div className="clear-both grid gap-4 min-[620px]:grid-cols-2">
      {legs.map(({ trip, points, boarding }, i) =>
        points.length > 1 ? (
          <Select
            key={trip._id}
            label={`In ${trip.fromLocation}, ${longDay(trip.departureDate)}`}
            value={boarding}
            options={[["", "Choose a place"], ...points.map(({ place, time }) => [place, `${time}, ${place}`])]}
            onChange={(event) => onChoose(i, event.target.value)}
            required
          />
        ) : null,
      )}
    </div>
  </fieldset>
);

const wantedFor = ({ trip, kind, seats, boarding }) => ({
  ticketId: trip._id,
  classKey: kind.key,
  selectedSeats: seats,
  ...(boarding && { boardingPoint: boarding }),
});

/** `legs` is the trip, or the trip there and the trip back. */
const PassengerForm = ({ legs, onBoarding }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(() => localStorage.getItem(PHONE) ?? "");
  const [first, back] = legs;
  const { kind, seats } = first;
  const abroad = legs.some(({ trip }) => trip.needsPassport);

  const book = useMutation({
    mutationFn: createBooking,
    onSuccess: (made) => {
      localStorage.setItem(PHONE, phone.trim());
      for (const key of ["my-bookings", "tickets", "ticket", "seats"])
        queryClient.invalidateQueries({ queryKey: [key] });
      queryClient.setQueryData(["my-bookings"], (list) => (list ? [...made, ...list] : list));
      navigate(`/my-bookings/${made[0]._id}/pay`, { replace: true });
    },
  });

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    book.mutate({
      ...wantedFor(first),
      ...(back && { back: wantedFor(back) }),
      passengers: seats.map((_, i) => ({
        name: form.get(`name-${i}`).trim(),
        ...(abroad && { passport: form.get(`passport-${i}`).trim() }),
      })),
      phone: phone.trim(),
    });
  };

  const names = `Enter each name as it is on their ${abroad ? "passport" : "ID card"}.`;
  const onlyFirst = first.points.length > 1 && !back;
  return (
    <form onSubmit={submit} className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="t-h1">Who is travelling?</h1>
        <p className="max-w-[52ch] text-xl">
          {back
            ? `The same people travel both ways. ${names} We hold all seats for 15 minutes once you continue.`
            : `${names} We hold your ${kind.item}s for 15 minutes once you continue.`}
        </p>
        {abroad && (
          <p className="max-w-[60ch] text-mute">
            We lock passport numbers and only show them to the vendor who checks your ticket. We delete them 7 days
            after the flight leaves, or at once if you cancel your ticket.
          </p>
        )}
      </div>
      {/* Only before the booking goes out. After that these are the seats of this person, or the message below says why not. */}
      {book.isIdle && legs.map((leg) => <LostSeats key={leg.trip._id} leg={leg} isReturn={Boolean(back)} />)}
      {seats.map((seat, i) => (
        <Traveller
          key={seat}
          i={i}
          title={back ? `Traveller ${i + 1}` : `${capital(kind.item)} ${seat}`}
          where={back && `${capital(kind.item)} ${seat} there, ${back.kind.item} ${back.seats[i]} back`}
          defaultName={i === 0 ? user?.name : ""}
          needsPassport={abroad}
        />
      ))}
      {onlyFirst && (
        <BoardingChoice points={first.points} value={first.boarding} onChange={(place) => onBoarding(0, place)} />
      )}
      {back && legs.some(({ points }) => points.length > 1) && <BoardingBothWays legs={legs} onChoose={onBoarding} />}
      <div className="flex flex-col gap-4 border-t-2 border-dashed border-edge pt-5">
        <h2 className="font-display text-2xl">Contact</h2>
        <Field
          label="Phone number"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          pattern="\+?[0-9][0-9 \-]{6,18}"
          title="A phone number, for example +49 151 23456789"
          hint={`The vendor calls this number if ${back ? "a" : "the"} trip changes.`}
          className="max-w-[360px]"
          required
        />
      </div>
      {book.isError && (
        <FormError>
          {errorText(book.error)}{" "}
          <Link to={first.pageFor([])} className="link">
            Choose other {kind.item}s
          </Link>
        </FormError>
      )}
      <div className="flex flex-wrap items-center gap-5">
        <Button type="submit" disabled={book.isPending}>
          {book.isPending ? "Holding your seats…" : "Continue to payment"}
        </Button>
        <Link to={(back ?? first).pageFor((back ?? first).seats)} className="link">
          Change {back ? `${back.kind.item}s of the trip back` : `${kind.item}s`}
        </Link>
      </div>
    </form>
  );
};

/** What the summary shows of a leg that is not booked yet. */
const draftOf = ({ kind, seats, price, points, boarding }) => ({
  boardingPoint: points.find(({ place }) => place === boarding),
  selectedSeats: seats,
  item: kind.item,
  className: kind.name,
  quantity: seats.length,
  totalPrice: price,
});

const Booking = ({ legs: chosen }) => {
  const [places, setPlaces] = useState([]);
  const legs = chosen.map((leg, i) => {
    const points = leg.trip.boardingPoints ?? [];
    // With one place to board there is nothing to choose, so it is taken as the choice.
    return { ...leg, points, boarding: points.length === 1 ? points[0].place : (places[i] ?? "") };
  });
  const choosePlace = (at, place) => setPlaces(legs.map((_, i) => (i === at ? place : places[i])));
  return (
    <div className="flex flex-wrap items-start justify-between gap-14">
      <div className="min-w-0 flex-[1_1_420px] max-[480px]:basis-full">
        <PassengerForm legs={legs} onBoarding={choosePlace} />
      </div>
      <OrderSummary legs={legs.map((leg) => ({ trip: leg.trip, booking: draftOf(leg) }))} />
    </div>
  );
};

/** Between choosing seats and paying. What was chosen comes in the address, for a return trip both trips. */
const Passengers = () => {
  const { ticketId } = useParams();
  const [params] = useSearchParams();
  const there = mainChoice(ticketId, params);
  const day = returnDay(params);
  const back = day ? choiceIn(params, "back") : null;
  const trip = useQuery(tripQuery(ticketId));
  const tripBack = useQuery({ ...tripQuery(back?.id), enabled: Boolean(back) });

  const show = () => {
    const first = legOf(trip.data, there);
    if (!first) return <Navigate to={seatsPage({ id: ticketId }, day)} replace />;
    first.pageFor = (seats) => seatsPage({ ...there, seats }, day);
    if (!back) return <Booking legs={[first]} />;
    const second = legOf(tripBack.data, back);
    if (second?.seats.length !== first.seats.length) return <Navigate to={backPage(there, day)} replace />;
    second.pageFor = (seats) => seatsPage({ ...back, seats }, day, there);
    return <Booking legs={[first, second]} />;
  };

  return (
    <div className="page">
      <Title>Who is travelling</Title>
      {back && <TripSteps step={3} />}
      <QueryView query={back && trip.isSuccess ? tripBack : trip} loading="Loading your trip">
        {show}
      </QueryView>
    </div>
  );
};

export default Passengers;
