import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getTripDays } from "../services/tickets";
import { loadsTrip } from "../services/tripQueries";
import { longDay } from "../utils/format";
import { arrivesAt, seatsPage } from "../utils/returnTrips";
import { byDeparture, dayOf, departsAt } from "../utils/trips";
import Button from "./Button";
import { Field } from "./Form";

const AT_ONCE = 5;
const part = (value, options) => new Date(value).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** Which days fit a return trip: not after the day someone comes back, or not before they have arrived. */
const fitsReturn = (trip, { day, there }) => {
  if (there) return departsAt(trip) >= new Date(arrivesAt(there.trip)) && trip.free >= there.seats.length;
  return !day || dayOf(trip) <= day;
};

/** The days of a regular trip. `day` is when someone comes back and `there` is their trip there, as on the trip page. */
const OtherDays = ({ trip, day, there }) => {
  const navigate = useNavigate();
  const [wanted, setWanted] = useState("");
  const [problem, setProblem] = useState("");
  const found = useQuery({
    queryKey: ["tickets", "days", trip._id],
    queryFn: () => getTripDays(trip._id),
    enabled: Boolean(trip.regularId),
  });
  const others = (found.data ?? []).filter(({ _id }) => _id !== trip._id);
  // The day of this page stays in the row, even when it is full.
  const days = [...others.filter((one) => fitsReturn(one, { day, there })), trip].sort(byDeparture);
  if (days.length < 2) return null;

  // The row moves on by whole steps, so that it does not jump with every choice.
  const start = Math.min(Math.floor(days.indexOf(trip) / AT_ONCE) * AT_ONCE, Math.max(0, days.length - AT_ONCE));
  const pageOf = ({ _id }) => seatsPage({ id: _id }, day, there?.choice);
  const openDay = (event) => {
    event.preventDefault();
    const other = days.find((one) => dayOf(one) === wanted);
    if (other) navigate(pageOf(other));
    else setProblem(wanted ? `No free seats on ${longDay(wanted)}. Choose another day.` : "Choose a day.");
  };

  return (
    <section aria-labelledby="days-title" className="flex flex-col gap-3">
      <h2 id="days-title" className="t-h3">
        Choose the day
      </h2>
      <ul className="flex flex-wrap gap-2">
        {days.slice(start, start + AT_ONCE).map((one) => {
          const isOpen = one._id === trip._id;
          return (
            <li key={one._id}>
              <Link
                to={pageOf(one)}
                aria-current={isOpen ? "date" : undefined}
                preventScrollReset
                {...loadsTrip(one._id)}
                className={`flex min-w-[88px] flex-col items-center rounded-control border-2 px-3.5 py-2.5 no-underline ${isOpen ? "border-forest bg-sand" : "border-edge hover:bg-panel"}`}
              >
                <span className="font-semibold">{part(one.departureDate, { weekday: "short" })}</span>
                <span>{part(one.departureDate, { day: "numeric", month: "short" })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      {days.length > AT_ONCE && (
        <form noValidate onSubmit={openDay} className="flex items-end gap-3">
          <Field
            label="Another day"
            type="date"
            className="flex-[0_1_220px]"
            min={dayOf(days[0])}
            max={dayOf(days.at(-1))}
            value={wanted}
            describedBy="day-problem"
            aria-invalid={problem ? true : undefined}
            onChange={(event) => {
              setWanted(event.target.value);
              setProblem("");
            }}
          />
          <Button type="submit" variant="quiet" className="min-h-[52px] shrink-0">
            Open day
          </Button>
        </form>
      )}
      <p id="day-problem" role="alert" className="t-small font-semibold text-bad empty:hidden">
        {problem}
      </p>
    </section>
  );
};

export default OtherDays;
