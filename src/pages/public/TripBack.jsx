import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Button from "../../components/Button";
import ChosenTrip from "../../components/ChosenTrip";
import Notice from "../../components/Notice";
import Pages from "../../components/Pages";
import QueryView from "../../components/QueryView";
import SaleTicket from "../../components/SaleTicket";
import Title from "../../components/Title";
import TripSteps from "../../components/TripSteps";
import { searchTrips } from "../../services/tickets";
import { tripQuery } from "../../services/tripQueries";
import { count, longDay } from "../../utils/format";
import { arrivesAt, bookPage, legOf, mainChoice, returnDay, seatsPage } from "../../utils/returnTrips";

/** The trips back that leave after the trip there arrives, with room for everyone. Without `on` it is every day. */
const useTripsBack = ({ trip, seats }, { on, page, enabled = true }) => {
  const search = {
    from: trip.toLocation,
    to: trip.fromLocation,
    after: arrivesAt(trip),
    people: seats.length,
    ...(on && { on }),
    page,
  };
  return useQuery({ queryKey: ["tickets", "back", search], queryFn: () => searchTrips(search), enabled });
};

const Trips = ({ there, day, list, onPage }) => (
  <>
    <div className="flex flex-col gap-3">
      {list.trips.map((trip) => (
        <SaleTicket key={trip._id} trip={trip} to={seatsPage({ id: trip._id }, day, there.choice)} />
      ))}
    </div>
    <Pages page={list.page} total={list.pages} onChange={onPage} />
  </>
);

/** When nothing leaves on the day someone wants to come back. */
const OtherDays = ({ there, day, page, onPage }) => {
  const others = useTripsBack(there, { page });
  const { fromLocation, toLocation } = there.trip;
  const only = <Button to={bookPage(there.choice)}>Book only the trip there</Button>;
  return (
    <QueryView query={others} loading="Looking at other days">
      {(list) =>
        list.trips.length ? (
          <>
            <Notice title={`No trips back on ${longDay(day)}`} action={only}>
              Choose one of the days below, or book only the trip there.
            </Notice>
            <h2 className="t-h3">Other days</h2>
            <Trips there={there} day={day} list={list} onPage={onPage} />
          </>
        ) : (
          <Notice title={`No trips from ${toLocation} to ${fromLocation} yet`} action={only}>
            Nothing on sale goes back {there.seats.length > 1 && `with ${there.seats.length} free seats `}after you
            arrive.
          </Notice>
        )
      }
    </QueryView>
  );
};

const Choosing = ({ there, day }) => {
  const [params, setParams] = useSearchParams();
  const page = Number.parseInt(params.get("page"), 10) || 1;
  const onDay = useTripsBack(there, { on: day, page });
  const { fromLocation, toLocation } = there.trip;
  const openPage = (n) => {
    const next = new URLSearchParams(params);
    next.set("page", n);
    setParams(next);
  };

  return (
    <div className="page">
      <Title>Choose your trip back</Title>
      <TripSteps step={2} />
      <div>
        <h1 className="t-h1">Choose your trip back</h1>
        <p className="mt-2 text-xl text-mute">
          {toLocation} to {fromLocation}, {longDay(day)}
        </p>
      </div>
      <ChosenTrip leg={there} day={day} />
      <p role="status" className="sr-only">
        {onDay.isSuccess && `${count(onDay.data.total, "trip")} back found on this day`}
      </p>
      <QueryView query={onDay} loading="Finding trips back">
        {(list) =>
          list.trips.length ? (
            <>
              <h2 className="sr-only">Trips back</h2>
              <Trips there={there} day={day} list={list} onPage={openPage} />
              <p>
                Changed your mind?{" "}
                <Link to={bookPage(there.choice)} className="link">
                  Book only the trip there
                </Link>
              </p>
            </>
          ) : (
            <OtherDays there={there} day={day} page={page} onPage={openPage} />
          )
        }
      </QueryView>
    </div>
  );
};

/** The second step of a return trip. What was chosen for the trip there comes in the address. */
const TripBack = () => {
  const { ticketId } = useParams();
  const [params] = useSearchParams();
  const trip = useQuery(tripQuery(ticketId));
  const day = returnDay(params);
  if (!trip.isSuccess) {
    return (
      <div className="page">
        <QueryView query={trip} loading="Loading your trip" />
      </div>
    );
  }
  const there = legOf(trip.data, mainChoice(ticketId, params));
  if (!there || !day) return <Navigate to={seatsPage({ id: ticketId }, day)} replace />;
  return <Choosing there={there} day={day} />;
};

export default TripBack;
