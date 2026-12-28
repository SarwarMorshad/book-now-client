import { useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import { Field, FormError } from "../../components/Form";
import OrderSummary from "../../components/OrderSummary";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { useSeats } from "../../hooks/useSeats";
import { errorText } from "../../services/api";
import { createBooking } from "../../services/bookings";
import { tripQuery } from "../../services/tripQueries";
import { placesOf } from "../../utils/seats";

const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
// Kept in this browser only, so the next booking can start with it.
const PHONE = "book-now-phone";

/** Where to get on. Shown only when there is more than one place to choose from. */
const BoardingChoice = ({ points, value, onChange }) => (
  <fieldset className="flex flex-col gap-3 border-t-2 border-dashed border-edge pt-5">
    <legend className="float-left mb-1 font-display text-2xl">Where will you board?</legend>
    <div className="clear-both flex flex-col gap-1">
      {points.map(({ place, time }) => (
        <label key={place} className="inline-flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="radio"
            name="boarding"
            value={place}
            checked={value === place}
            onChange={() => onChange(place)}
            className="size-[22px] accent-olive"
            required
          />
          <span>
            <span className="font-semibold tabular-nums">{time}</span> {place}
          </span>
        </label>
      ))}
    </div>
  </fieldset>
);

/** Says it early when someone else takes a chosen seat, so nobody fills in the form for nothing. */
const LostSeats = ({ trip, kind, seats }) => {
  const taken = useSeats(trip).seats.data?.taken ?? [];
  const lost = seats.filter((name) => taken.includes(name));
  if (!lost.length) return null;
  const left = seats.filter((name) => !lost.includes(name));
  const search = new URLSearchParams({ class: kind.key, ...(left.length && { seats: left.join(",") }) });
  return (
    <FormError>
      {placesOf({ selectedSeats: lost, item: kind.item })} {lost.length > 1 ? "are" : "is"} no longer free.{" "}
      <Link to={`/tickets/${trip._id}?${search}`} className="link">
        Choose other {kind.item}s
      </Link>
    </FormError>
  );
};

const PassengerForm = ({ trip, kind, seats, boarding, setBoarding }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(() => localStorage.getItem(PHONE) ?? "");
  const abroad = trip.needsPassport;
  const back = `/tickets/${trip._id}?${new URLSearchParams({ class: kind.key, seats: seats.join(",") })}`;

  const book = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      localStorage.setItem(PHONE, phone.trim());
      for (const key of ["my-bookings", "tickets", "ticket", "seats"])
        queryClient.invalidateQueries({ queryKey: [key] });
      queryClient.setQueryData(["my-bookings"], (list) => (list ? [booking, ...list] : list));
      navigate(`/my-bookings/${booking._id}/pay`, { replace: true });
    },
  });

  const submit = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    book.mutate({
      ticketId: trip._id,
      classKey: kind.key,
      selectedSeats: seats,
      passengers: seats.map((_, i) => ({
        name: form.get(`name-${i}`).trim(),
        ...(abroad && { passport: form.get(`passport-${i}`).trim() }),
      })),
      phone: phone.trim(),
      ...(boarding && { boardingPoint: boarding }),
    });
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="t-h1">Who is travelling?</h1>
        <p className="max-w-[52ch] text-xl">
          Enter each name as it is on their {abroad ? "passport" : "ID card"}. We hold your {kind.item}s for 15 minutes
          once you continue.
        </p>
        {abroad && (
          <p className="max-w-[60ch] text-mute">
            We lock passport numbers and only show them to the vendor who checks your ticket. We delete them 7 days
            after the flight leaves, or at once if you cancel your ticket.
          </p>
        )}
      </div>
      {/* Only before the booking goes out. After that these are the seats of this person, or the message below says why not. */}
      {book.isIdle && <LostSeats trip={trip} kind={kind} seats={seats} />}
      {seats.map((seat, i) => (
        <fieldset key={seat} className="flex flex-col gap-4 border-t-2 border-dashed border-edge pt-5">
          <legend className="float-left mb-1 font-display text-2xl">
            {capital(kind.item)} {seat}
          </legend>
          <div className="clear-both grid gap-4 min-[620px]:grid-cols-2">
            <Field
              label="Full name"
              name={`name-${i}`}
              defaultValue={i === 0 ? user?.name : ""}
              autoComplete={i === 0 ? "name" : "off"}
              maxLength={80}
              required
            />
            {abroad && (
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
      ))}
      {trip.boardingPoints?.length > 1 && (
        <BoardingChoice points={trip.boardingPoints} value={boarding} onChange={setBoarding} />
      )}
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
          hint="The vendor calls this number if the trip changes."
          className="max-w-[360px]"
          required
        />
      </div>
      {book.isError && (
        <FormError>
          {errorText(book.error)}{" "}
          <Link to={`/tickets/${trip._id}?class=${kind.key}`} className="link">
            Choose other {kind.item}s
          </Link>
        </FormError>
      )}
      <div className="flex flex-wrap items-center gap-5">
        <Button type="submit" disabled={book.isPending}>
          {book.isPending ? "Holding your seats…" : "Continue to payment"}
        </Button>
        <Link to={back} className="link">
          Change {kind.item}s
        </Link>
      </div>
    </form>
  );
};

/** Between choosing seats and paying. The class and seats come in the address from the trip page. */
const Passengers = () => {
  const { ticketId } = useParams();
  const [params] = useSearchParams();
  const trip = useQuery(tripQuery(ticketId));
  const seats = params.get("seats")?.split(",").filter(Boolean).slice(0, 10) ?? [];
  // With one place to board there is nothing to choose, so it is taken as the choice.
  const [picked, setBoarding] = useState("");

  return (
    <div className="page">
      <Title>Who is travelling</Title>
      <QueryView query={trip} loading="Loading your trip">
        {(data) => {
          const kind = data.classes.find(({ key }) => key === params.get("class"));
          if (!kind || !seats.length) return <Navigate to={`/tickets/${ticketId}`} replace />;
          const points = data.boardingPoints ?? [];
          const boarding = points.length === 1 ? points[0].place : picked;
          const draft = {
            boardingPoint: points.find(({ place }) => place === boarding),
            selectedSeats: seats,
            item: kind.item,
            className: kind.name,
            quantity: seats.length,
            totalPrice: kind.price * seats.length,
          };
          return (
            <div className="flex flex-wrap items-start justify-between gap-14">
              <div className="min-w-0 flex-[1_1_420px] max-[480px]:basis-full">
                <PassengerForm trip={data} kind={kind} seats={seats} boarding={boarding} setBoarding={setBoarding} />
              </div>
              <OrderSummary trip={data} booking={draft} />
            </div>
          );
        }}
      </QueryView>
    </div>
  );
};

export default Passengers;
