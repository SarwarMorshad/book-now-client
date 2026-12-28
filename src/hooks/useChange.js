import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changeBooking } from "../services/bookings";
import { differences, dueOf, feeWith, minus, priceFor, reseat } from "../utils/changes";
import { count } from "../utils/format";
import { useSeats } from "./useSeats";

const PASSPORT = /^[A-Za-z0-9]{6,12}$/;

const startOf = (booking) => ({
  // Another trip. Null while the booking stays on its own.
  trip: null,
  classKey: booking.classKey,
  seats: booking.selectedSeats,
  boarding: booking.boardingPoint?.place,
  people: booking.passengers.map(({ name }) => ({ name, passport: "" })),
});

/** This booking's own seats on a trip, also those held by a change that waits. They show as taken, but not for them. */
export const ownSeats = ({ ticket, selectedSeats, change }, trip) => [
  ...(trip._id === ticket._id ? selectedSeats : []),
  ...(change && (change.ticketId ?? ticket._id) === trip._id ? (change.selectedSeats ?? []) : []),
];

/** Of the chosen seats, those that this person can have on the trip, and those `lost` to someone else. */
const checkSeats = (names, plan, taken) => {
  const all = plan?.sections.flatMap(({ rows }) => rows.flat()) ?? [];
  const isFree = (name) => all.includes(name) && !taken.includes(name);
  return { chosen: names.filter(isFree), lost: names.filter((name) => !isFree(name)) };
};

const problemWith = ({ isOffSale, missing, item, needsBoarding, people }) => {
  if (isOffSale) return "This trip is no longer on sale. Choose another one.";
  if (missing) return `Choose ${count(missing, `more ${item}`)} first.`;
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
  const { chosen, lost } =
    checksSeats && seatMap.data ? checkSeats(draft.seats, plan, taken) : { chosen: draft.seats, lost: [] };
  const missing = quantity - chosen.length;
  // Their own seats that they could keep on the trip.
  const kept = checksSeats && seatMap.data ? checkSeats(booking.selectedSeats, plan, taken).chosen : [];
  const item = plan?.item ?? booking.item ?? "seat";

  const points = trip.boardingPoints ?? [];
  const chosenPoint = points.find(({ place }) => place === draft.boarding);
  const boardingPoint = chosenPoint ?? (isMoving && points.length === 1 ? points[0] : null);
  const needsBoarding = isMoving && points.length > 0 && !boardingPoint;

  const kind = trip.classes?.find(({ key }) => key === classKey);
  const price = plan?.price ?? kind?.price;
  const difference = hasNewPrice ? minus(priceFor(price, quantity), booking.totalPrice) : 0;

  const seats = isOtherClass ? chosen : reseat(booking.selectedSeats, chosen);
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
    seats: isOtherClass || booking.selectedSeats.every((name, i) => name === seats[i] || !kept.includes(name)),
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
    chosen,
    lost,
    kept,
    taken,
    missing,
    item,
    points,
    boardingPoint,
    needsBoarding,
    people,
    items,
    cost,
    due: changeFee ? dueOf(cost) : 0,
    problem: problemWith({ isOffSale: isMoving && isOffSale, missing, item, needsBoarding, people }),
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
    chooseClass: (key) => set({ classKey: key, seats: key === booking.classKey ? booking.selectedSeats : [] }),
    chooseSeats: (names) => set({ seats: names }),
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
