import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Band from "../../components/Band";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import { Field, Select } from "../../components/Form";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { getTimetable } from "../../services/tickets";
import { loadsTrip } from "../../services/tripQueries";
import { longDay } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { priceOf } from "../../utils/seats";

const COLUMNS = [
  { label: "To", width: 24 },
  { label: "Leaves", width: 12 },
  { label: "Travel by", width: 16 },
  { label: "Sold by", width: 22 },
  { label: "Price", width: 12, num: true },
  { label: "", width: 14, num: true },
];

const Mode = ({ type }) => {
  const { label, Icon } = MODES[type] ?? MODES.bus;
  return (
    <span className="inline-flex items-center gap-2">
      <Icon size={22} aria-hidden />
      {label}
    </span>
  );
};

const rowFor = (trip) => ({
  key: trip._id,
  cells: [
    <span className="t-route !text-2xl">{trip.toLocation}</span>,
    <span className="t-time !text-2xl">{trip.departureTime}</span>,
    <Mode type={trip.transportType} />,
    trip.vendorName,
    priceOf(trip),
    <Button
      to={`/tickets/${trip._id}`}
      {...loadsTrip(trip._id)}
      variant="quiet"
      small
      aria-label={`Seats to ${trip.toLocation}, ${trip.departureTime}`}
    >
      Seats
    </Button>,
  ],
});

const Departures = ({ departures, onChoose }) => {
  const { cities, from, day, trips } = departures;
  if (!cities.length) {
    return <Notice title="No departures yet">There are no trips on sale for later dates. Look again soon.</Notice>;
  }
  return (
    <>
      <div className="flex flex-wrap gap-4">
        <Select
          label="Leaving from"
          value={from}
          options={cities.map((name) => [name, name])}
          className="flex-[0_1_260px]"
          onChange={(event) => onChoose({ from: event.target.value })}
        />
        <Field
          label="Date"
          type="date"
          value={day}
          className="flex-[0_1_220px]"
          onChange={(event) => onChoose({ from, on: event.target.value })}
        />
      </div>
      <h2 className="t-h2">{longDay(day)}</h2>
      {trips.length ? (
        <DataTable label={`Timetable for ${longDay(day)}`} columns={COLUMNS} rows={trips.map(rowFor)} />
      ) : (
        <Notice
          title={`Nothing leaves ${from} on this day`}
          action={<Button onClick={() => onChoose({ from })}>Show the next departures</Button>}
        />
      )}
    </>
  );
};

const Timetable = () => {
  const [chosen, setChosen] = useState({});
  const departures = useQuery({
    queryKey: ["tickets", "timetable", chosen],
    queryFn: () => getTimetable(chosen),
    placeholderData: keepPreviousData,
  });
  return (
    <>
      <Title>Timetable</Title>
      <Band title="Timetable">Every approved trip, by departure time.</Band>
      <div className="page">
        <QueryView query={departures} loading="Loading the timetable">
          {(data) => <Departures departures={data} onChoose={setChosen} />}
        </QueryView>
      </div>
    </>
  );
};

export default Timetable;
