import { useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import BookingBox from "../../../components/BookingBox";
import Button from "../../../components/Button";
import { HalfName } from "../../../components/OtherHalf";
import QueryView from "../../../components/QueryView";
import ChoiceCard, { ChoiceCards } from "../../../components/ChoiceCard";
import { useChange } from "../../../hooks/useChange";
import { getOtherTrips } from "../../../services/bookings";
import { count, longDay, money } from "../../../utils/format";
import { halfName } from "../../../utils/returnTrips";
import { placesOf } from "../../../utils/seats";
import { arrivesText, byDeparture } from "../../../utils/trips";
import BoardingCards from "./BoardingCards";
import Option, { Section } from "./Option";
import { priceText } from "./prices";
import SeatChoice from "./SeatChoice";

const useOtherTrips = (booking, classKey) =>
  useInfiniteQuery({
    queryKey: ["other-trips", booking._id, classKey],
    queryFn: ({ pageParam }) => getOtherTrips(booking._id, { classKey, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ hasMore }, pages) => (hasMore ? pages.length + 1 : undefined),
    select: ({ pages }) => pages.flatMap(({ trips }) => trips),
  });

const TripCard = ({ option }) => {
  const { booking, trip, classKey, chooseTrip } = useChange();
  const { price, free, item = booking.item ?? "seat" } = option.classes.find(({ key }) => key === classKey);
  const isNow = option._id === booking.ticket._id;
  const isFull = !isNow && free < booking.quantity;
  const left = free ? `${count(free, item)} left` : "Sold out";
  // What they paid counts, even when the vendor sells their own trip for another price now.
  const paid = isNow && classKey === booking.classKey ? booking.totalPrice / booking.quantity : price;
  return (
    <ChoiceCard
      name="trip"
      title={longDay(option.departureDate)}
      note={[option.departureTime, arrivesText(option)].filter(Boolean).join(" to ")}
      side={isNow ? "Your trip now" : isFull ? `Not enough ${item}s` : priceText(booking, price)}
      sideNote={isFull ? left : `${money(paid)} per ${item}`}
      checked={option._id === trip._id}
      disabled={isFull}
      onChange={() => chooseTrip(option)}
    />
  );
};

/** Whether their seats are free on the new trip, and the seat plan when one is not or they want others. */
const NewSeats = () => {
  const { booking, seats, chosen, lost, taken, missing, seatRequest, item, isForced, isChecking, isOtherClass } =
    useChange();
  const [isOpen, setIsOpen] = useState(false);
  const isTogether = booking.quantity > 1;

  const text = () => {
    if (missing) {
      const why =
        lost.length > 0 &&
        `${lost.join(" and ")} ${lost.length > 1 ? "are" : "is"} ${lost.some((name) => taken.includes(name)) ? "taken" : "not"} on this trip. `;
      return `${why || ""}${seatRequest}${isForced.seats ? " This costs no extra fee." : ""}`;
    }
    if (isOtherClass || seats.some((name, i) => name !== booking.selectedSeats[i])) {
      return placesOf({ selectedSeats: chosen, item });
    }
    const names = chosen.length > 2 ? `Your ${item}s` : chosen.join(" and ");
    return `${names} ${isTogether ? "are" : "is"} free on this trip too, so you keep ${isTogether ? "them" : "it"}. Other ${item}s cost ${money(booking.changeFee)} extra.`;
  };

  // Stays open while someone changes the seats, also when they have enough again.
  if (missing && !isChecking && !isOpen) setIsOpen(true);
  return (
    <Section title={`Your ${item}${isTogether ? "s" : ""}`}>
      <p role="status">{isChecking ? `Checking your ${item}s` : text()}</p>
      {isOpen ? (
        <SeatChoice />
      ) : (
        <Button variant="quiet" onClick={() => setIsOpen(true)}>
          {isTogether ? `Choose other ${item}s` : `Choose another ${item}`}
        </Button>
      )}
    </Section>
  );
};

/** Why some dates are missing: someone has to be there before they can come back. */
const FitsOther = () => {
  const { other } = useChange();
  if (other?.status !== "paid" || !other.ticket) return null;
  return (
    <p className="max-w-[60ch]">
      You only see trips that fit with your {halfName(other)}, <HalfName booking={other} />.
    </p>
  );
};

const Trips = ({ trips, more }) => {
  const { booking, trip, needsBoarding, isMoving, points } = useChange();
  const { ticket, quantity, item = "seat" } = booking;
  // Asked once, and then it stays so that people can choose again.
  const [asksBoarding, setAsksBoarding] = useState(needsBoarding);
  if (needsBoarding && !asksBoarding) setAsksBoarding(true);
  return (
    <>
      <div className="flex flex-col items-start gap-4">
        <p id="trips">
          Other trips from {ticket.fromLocation} to {ticket.toLocation} with {ticket.vendorName}. The price difference
          is for your {quantity > 1 ? count(quantity, item) : item}.
        </p>
        <FitsOther />
        <ChoiceCards aria-labelledby="trips">
          {[ticket, ...trips].sort(byDeparture).map((option) => (
            <TripCard key={option._id} option={option} />
          ))}
        </ChoiceCards>
        {more.hasNextPage && (
          <Button variant="quiet" disabled={more.isFetchingNextPage} onClick={() => more.fetchNextPage()}>
            Show later trips
          </Button>
        )}
      </div>
      {isMoving && <NewSeats key={trip._id} />}
      {isMoving && asksBoarding && points.length > 1 && (
        <Section title="Where you board">
          <BoardingCards />
        </Section>
      )}
    </>
  );
};

const ChangeDate = () => {
  const { booking, classKey, isOtherClass, items } = useChange();
  const trips = useOtherTrips(booking, classKey);
  const { fromLocation, toLocation, vendorName } = booking.ticket;
  const isAlone = trips.data?.length === 0;
  return (
    <Option title="Change date and time" side={isAlone && !items.length ? <BookingBox booking={booking} /> : undefined}>
      <QueryView query={trips} loading="Loading other trips">
        {(list) =>
          list.length ? (
            <Trips trips={list} more={trips} />
          ) : (
            <div className="flex flex-col gap-3 border-t-2 border-dashed border-edge pt-5">
              <p>
                {vendorName} has no other trip from {fromLocation} to {toLocation}
                {isOtherClass && " in the class you chose"} yet.
              </p>
              <FitsOther />
            </div>
          )
        }
      </QueryView>
    </Option>
  );
};

export default ChangeDate;
