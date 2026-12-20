import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { TbCheck } from "react-icons/tb";
import { useAuth } from "../../auth/AuthContext";
import Button from "../../components/Button";
import { FormError } from "../../components/Form";
import Loading from "../../components/Loading";
import QueryView from "../../components/QueryView";
import { BusSeats, SeatCount } from "../../components/SeatPicker";
import Title from "../../components/Title";
import { errorText } from "../../services/api";
import { createBooking, getTakenSeats } from "../../services/bookings";
import { getTicket } from "../../services/tickets";
import { count, longDay, money } from "../../utils/format";
import { hasLeft, routeOf, seatsOf } from "../../utils/trips";

const MOST_SEATS = 10;
const searchFor = (from, to) => `/tickets?${new URLSearchParams({ from, ...(to && { to }) })}`;

/** Sends the request. `seats` is only given for buses, which have numbered seats. */
const SendRequest = ({ trip, quantity, seats, onFail }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const request = useMutation({
    mutationFn: createBooking,
    onSuccess: () => {
      toast.success("Request sent. The vendor will answer soon.");
      queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      navigate("/my-bookings");
    },
    onError: onFail,
  });

  const summary = () => {
    if (!seats) return "The vendor gives you the seat numbers";
    return quantity ? seatsOf({ selectedSeats: seats }) : "No seats chosen";
  };

  return (
    <>
      {request.isError && <FormError>{errorText(request.error)}</FormError>}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div aria-live="polite">
          <p className="font-semibold">{summary()}</p>
          <p className="t-time mt-1">{money(quantity * trip.price)}</p>
        </div>
        <Button
          disabled={!quantity || request.isPending}
          onClick={() => request.mutate({ ticketId: trip._id, quantity, ...(seats && { selectedSeats: seats }) })}
        >
          {request.isPending ? "Sending…" : quantity ? `Request ${count(quantity, "seat")}` : "Request seats"}
        </Button>
      </div>
    </>
  );
};

const BusForm = ({ trip, max }) => {
  const [chosen, setChosen] = useState([]);
  const taken = useQuery({
    queryKey: ["seats", trip._id],
    queryFn: () => getTakenSeats(trip._id),
    staleTime: 0,
  });
  return (
    <QueryView query={taken} loading="Loading seats">
      {(seatNumbers) => {
        const seats = chosen.filter((seat) => !seatNumbers.includes(seat));
        return (
          <>
            <h2 className="t-h3">Choose up to {count(max, "seat")}</h2>
            <BusSeats taken={seatNumbers} chosen={seats} max={max} onChange={setChosen} />
            {/* A failed request often means someone else just took a seat. */}
            <SendRequest trip={trip} quantity={seats.length} seats={seats} onFail={() => taken.refetch()} />
          </>
        );
      }}
    </QueryView>
  );
};

const CountForm = ({ trip, max }) => {
  const [quantity, setQuantity] = useState(1);
  return (
    <>
      <h2 className="t-h3">How many seats?</h2>
      <SeatCount value={quantity} max={max} onChange={setQuantity} />
      <SendRequest trip={trip} quantity={quantity} />
    </>
  );
};

const whyClosed = (trip) => {
  if (trip.verificationStatus !== "approved" || trip.isHidden) return "This trip is not on sale";
  if (hasLeft(trip)) return "This trip has left";
  return trip.quantity < 1 ? "Every seat is sold" : "";
};

const SeatPanel = ({ trip }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  const closed = whyClosed(trip);

  if (closed) {
    return (
      <>
        <h2 className="t-h3">{closed}</h2>
        <p>Look for another trip on the same route.</p>
        <Button to={searchFor(trip.fromLocation, trip.toLocation)}>Find another trip</Button>
      </>
    );
  }
  if (loading) return <Loading />;
  if (!user) {
    return (
      <>
        <h2 className="t-h3">Log in to choose your seats</h2>
        <p>You pay nothing until the vendor accepts your request.</p>
        <Button to="/login" state={{ from: location }}>
          Log in
        </Button>
        <p>
          New here?{" "}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </p>
      </>
    );
  }
  const max = Math.min(trip.quantity, MOST_SEATS);
  return trip.transportType === "bus" ? <BusForm trip={trip} max={max} /> : <CountForm trip={trip} max={max} />;
};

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

const TripDetails = ({ trip }) => (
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
        <p className="mt-3 break-words text-xl">{trip.title}</p>
      </div>
      <dl className="my-2 flex flex-wrap gap-x-12 gap-y-6 border-y-[3px] border-forest py-6">
        <Fact name="Leaves" value={trip.departureTime} note={longDay(trip.departureDate)} />
        <Fact name="Price" value={money(trip.price)} note="per seat" />
        <Fact name="Free" value={trip.quantity} note={trip.quantity === 1 ? "seat" : "seats"} />
      </dl>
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
        The vendor checks your request before you pay. You can cancel your request until the vendor accepts it.
      </p>
      <Photo trip={trip} />
    </div>
    <section
      aria-label="Seats"
      className="flex min-w-0 flex-[0_1_400px] flex-col gap-5 rounded-panel bg-panel p-7 max-[820px]:flex-[1_1_100%] max-[420px]:p-4"
    >
      <SeatPanel trip={trip} />
    </section>
  </div>
);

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
