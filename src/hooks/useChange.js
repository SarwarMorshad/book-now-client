import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changeBooking } from "../services/bookings";
import { differences, dueOf, feeWith, minus, priceFor } from "../utils/changes";
import { useSeats } from "./useSeats";

const PASSPORT = /^[A-Za-z0-9]{6,12}$/;

const startOf = (booking) => ({
  // Another trip. Null while the booking stays on its own.
  trip: null,
  classKey: booking.classKey,
  // One for each passenger, in the same order. Null while someone has none yet.
  seats: booking.selectedSeats,
  boarding: booking.boardingPoint?.place,
  people: booking.passengers.map(({ name }) => ({ name, passport: "" })),
});

/** This booking's own seats on a trip, also those held by a change that waits. They show as taken, but not for them. */
export const ownSeats = ({ ticket, selectedSeats, change }, trip) => [
  ...(trip._id === ticket._id ? selectedSeats : []),
  ...(change && (change.ticketId ?? ticket._id) === trip._id ? (change.selectedSeats ?? []) : []),
];

/** Tells whether they can have a seat on the trip. */
const freeOn = (plan, taken) => {
  const all = plan?.sections.flatMap(({ rows }) => rows.flat()) ?? [];
  return (name) => all.includes(name) && !taken.includes(name);
};

/** What someone has to do while a passenger has no seat. */
const requestFor = ({ quantity, missing, nextSeatFor, item }) => {
  if (!missing) return "";
  if (quantity === 1) return `Choose another ${item}.`;
  return missing === 1 ? `Choose a new ${item} for ${nextSeatFor}.` : `Choose new ${item}s.`;
};

const problemWith = ({ isOffSale, nextSeatFor, item, needsBoarding, people }) => {
  if (isOffSale) return "This trip is no longer on sale. Choose another one.";
  if (nextSeatFor !== undefined) return `Choose a ${item}${nextSeatFor && ` for ${nextSeatFor}`} first.`;
  if (needsBoarding) return "Choose where you board first.";
  if (people.some(({ name }) => !name.trim())) return "Enter every name first.";
  if (people.some(({ passport }) => passport.trim() && !PASSPORT.test(passport.trim()))) {
    return "A passport number has 6 to 12 letters and numbers.";
  }
  return "";
};

/**
 * What someone wants to change about a booking, kept while they go from one Manage booking page to another, and
 * what it costs. Nothing changes until `save`.
 */
export const useChangeDraft = (booking) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState(() => startOf(booking));
  const set = (fields) => setDraft((now) => ({ ...now, ...fields }));

  const { ticket, quantity, changeFee } = booking;
  const { classKey, people } = draft;
  const trip = draft.trip ?? ticket;
  const isMoving = Boolean(draft.trip);
  const isOtherClass = classKey !== booking.classKey;
  const hasNewPrice = isMoving || isOtherClass;

  const checksSeats = hasNewPrice || draft.seats !== booking.selectedSeats;
  const { seats: seatMap, isOffSale } = useSeats(checksSeats ? trip : undefined);
  const plan = seatMap.data?.classes.find(({ key }) => key === classKey);
  const taken = seatMap.data?.taken.filter((name) => !ownSeats(booking, trip).includes(name)) ?? [];
  const isFree = checksSeats && seatMap.data ? freeOn(plan, taken) : () => true;
  const seats = draft.seats.map((name) => (name && isFree(name) ? name : null));
  const chosen = seats.filter(Boolean);
  const lost = draft.seats.filter((name) => name && !isFree(name));
  const missing = quantity - chosen.length;
  const item = plan?.item ?? booking.item ?? "seat";
  // Who sits where. Someone who travels alone needs no name for that.
  const nameOf = (i) => (quantity > 1 ? people[i]?.name.trim() || `Passenger ${i + 1}` : "");
  const nextSeatFor = missing ? nameOf(seats.indexOf(null)) : undefined;

  const points = trip.boardingPoints ?? [];
  const chosenPoint = points.find(({ place }) => place === draft.boarding);
  const boardingPoint = chosenPoint ?? (isMoving && points.length === 1 ? points[0] : null);
  const needsBoarding = isMoving && points.length > 0 && !boardingPoint;

  const kind = trip.classes?.find(({ key }) => key === classKey);
  const price = plan?.price ?? kind?.price;
  const difference = hasNewPrice ? minus(priceFor(price, quantity), booking.totalPrice) : 0;

  const passengers = people.map(({ name }) => ({ name: name.trim() }));
  const items = differences(booking, {
    trip: draft.trip,
    className: isOtherClass ? (plan?.name ?? kind?.name) : undefined,
    item,
    selectedSeats: missing ? undefined : seats,
    boardingPoint,
    passengers,
    newPassports: people.some(({ passport }) => passport.trim()),
  });

  // Another date or class can force them to take other seats or to board elsewhere. Only what they choose costs a fee.
  const isForced = {
    seats: isOtherClass || booking.selectedSeats.every((name, i) => name === seats[i] || !isFree(name)),
    boarding: !points.some(({ place }) => place === booking.boardingPoint?.place),
  };
  const feeFor = [...new Set(items.map(({ part }) => part))].filter((part) => !isForced[part]);
  const cost = { fee: changeFee && feeWith(feeFor.length * changeFee, difference), feeFor, difference };

  const save = useMutation({
    mutationFn: () =>
      changeBooking(booking._id, {
        fee: cost.fee,
        difference,
        ...(isMoving && { ticketId: trip._id }),
        classKey,
        selectedSeats: seats,
        ...(boardingPoint && { boardingPoint: boardingPoint.place }),
        passengers: passengers.map(({ name }, i) => {
          const passport = people[i].passport.trim();
          return { name, ...(passport && { passport }) };
        }),
      }),
    onSuccess: (changed) => {
      const page = `/my-bookings/${booking._id}`;
      if (changed.change) navigate(`${page}/manage/pay`);
      else navigate(`${page}/ticket`, { replace: true, state: { isChanged: true } });
      queryClient.setQueryData(["my-bookings"], (list) => list?.map((b) => (b._id === changed._id ? changed : b)));
      const lists = ["seats", "other-trips", ...(changed.change ? [] : ["payments", "tickets", "ticket"])];
      lists.forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
    },
    // It often fails because something changed meanwhile, so show how things are now.
    onError: () =>
      ["my-bookings", "seats", "other-trips"].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  });

  return {
    booking,
    trip,
    isMoving,
    classKey,
    isOtherClass,
    seats,
    chosen,
    lost,
    taken,
    missing,
    nameOf,
    seatRequest: requestFor({ quantity, missing, nextSeatFor, item }),
    item,
    points,
    boardingPoint,
    needsBoarding,
    people,
    items,
    isForced,
    cost,
    due: changeFee ? dueOf(cost) : 0,
    problem: problemWith({ isOffSale: isMoving && isOffSale, nextSeatFor, item, needsBoarding, people }),
    isChecking: checksSeats && !seatMap.data && !isOffSale,
    save,
    chooseTrip: (next) =>
      set({
        trip: next._id === ticket._id ? null : next,
        boarding: next.boardingPoints?.some(({ place }) => place === draft.boarding)
          ? draft.boarding
          : booking.boardingPoint?.place,
        // They get their own seats back where they can. In another class they had none, so what they chose stays.
        ...(!isOtherClass && { seats: booking.selectedSeats }),
      }),
    chooseClass: (key) =>
      set({
        classKey: key,
        seats: key === booking.classKey ? booking.selectedSeats : Array(quantity).fill(null),
      }),
    /** Gives the passenger at `at` another seat. Their old one is free again. */
    moveTo: (at, name) => set({ seats: seats.map((now, i) => (i === at ? name : (now ?? draft.seats[i]))) }),
    chooseBoarding: (place) => set({ boarding: place }),
    setPeople: (list) => set({ people: list }),
    undo: () => {
      save.reset();
      setDraft(startOf(booking));
    },
  };
};

/** The same, on the pages inside Manage booking. */
export const useChange = () => useOutletContext();
