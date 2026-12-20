import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TbSearch } from "react-icons/tb";
import { getTickets } from "../services/tickets";
import { MODES } from "../utils/modes";
import Button from "./Button";
import { Field, Select } from "./Form";

const BY = [["", "Any transport"], ...Object.entries(MODES).map(([value, { label }]) => [value, label])];

/** Finds trips. Everything chosen is kept in the address, so a search can be shared. */
const SearchForm = ({ from = "", to = "", by = "" }) => {
  const navigate = useNavigate();
  const { data: trips = [] } = useQuery({ queryKey: ["tickets"], queryFn: getTickets });
  const cities = [...new Set(trips.flatMap((trip) => [trip.fromLocation, trip.toLocation]))].sort();

  const search = (event) => {
    event.preventDefault();
    const chosen = [...new FormData(event.currentTarget)]
      .map(([name, value]) => [name, value.trim()])
      .filter(([, value]) => value);
    navigate(`/tickets?${new URLSearchParams(chosen)}`);
  };

  return (
    <form role="search" onSubmit={search} className="flex flex-wrap items-end gap-4 rounded-panel bg-cream p-6">
      <Field label="From" name="from" list="cities" defaultValue={from} placeholder="Any city" autoComplete="off" className="flex-[1_1_200px]" />
      <Field label="To" name="to" list="cities" defaultValue={to} placeholder="Any city" autoComplete="off" className="flex-[1_1_200px]" />
      <Select label="Travel by" name="by" defaultValue={by} options={BY} className="flex-[1_1_200px]" />
      <Button type="submit" className="min-h-[52px] flex-[1_0_auto]">
        <TbSearch size={22} aria-hidden />
        Find tickets
      </Button>
      <datalist id="cities">
        {cities.map((city) => (
          <option key={city} value={city} />
        ))}
      </datalist>
    </form>
  );
};

export default SearchForm;
