import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Band from "../../components/Band";
import Button from "../../components/Button";
import DataTable from "../../components/DataTable";
import { Field, Select } from "../../components/Form";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import Title from "../../components/Title";
import { getTickets } from "../../services/tickets";
import { longDay } from "../../utils/format";
import { MODES } from "../../utils/modes";
import { priceOf } from "../../utils/seats";
import { byDeparture, dayOf, hasLeft } from "../../utils/trips";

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
      variant="quiet"
      small
      aria-label={`Seats to ${trip.toLocation}, ${trip.departureTime}`}
    >
      Seats
    </Button>,
  ],
});

const Departures = ({ trips }) => {
  const [city, setCity] = useState("");
  const [day, setDay] = useState("");
  const coming = trips.filter((trip) => !hasLeft(trip)).sort(byDeparture);
  if (!coming.length) {
    return <Notice title="No departures yet">There are no trips on sale for later dates. Look again soon.</Notice>;
  }

  const cities = [...new Set(coming.map((trip) => trip.fromLocation))].sort();
  const from = cities.includes(city) ? city : coming[0].fromLocation;
  const fromHere = coming.filter((trip) => trip.fromLocation === from);
  const shownDay = day || dayOf(fromHere[0]);
  const shown = fromHere.filter((trip) => dayOf(trip) === shownDay);

  return (
    <>
      <div className="flex flex-wrap gap-4">
        <Select
          label="Leaving from"
          value={from}
          options={cities.map((name) => [name, name])}
          className="flex-[0_1_260px]"
          onChange={(event) => {
            setCity(event.target.value);
            setDay("");
          }}
        />
        <Field
          label="Date"
          type="date"
          value={shownDay}
          className="flex-[0_1_220px]"
          onChange={(event) => setDay(event.target.value)}
        />
      </div>
      <h2 className="t-h2">{longDay(shownDay)}</h2>
      {shown.length ? (
        <DataTable label={`Timetable for ${longDay(shownDay)}`} columns={COLUMNS} rows={shown.map(rowFor)} />
      ) : (
        <Notice
          title={`Nothing leaves ${from} on this day`}
          action={<Button onClick={() => setDay("")}>Show the next departures</Button>}
        />
      )}
    </>
  );
};

const Timetable = () => {
  const tickets = useQuery({ queryKey: ["tickets"], queryFn: getTickets });
  return (
    <>
      <Title>Timetable</Title>
      <Band title="Timetable">Every approved trip, by departure time.</Band>
      <div className="page">
        <QueryView query={tickets} loading="Loading the timetable">
          {(trips) => <Departures trips={trips} />}
        </QueryView>
      </div>
    </>
  );
};

export default Timetable;
