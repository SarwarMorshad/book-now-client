import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TbArrowsExchange, TbSearch } from "react-icons/tb";
import { placesQuery } from "../services/places";
import { MODES } from "../utils/modes";
import { cityName } from "../utils/places";
import { today } from "../utils/trips";
import Button from "./Button";
import { Field, Select } from "./Form";
import PlaceField from "./PlaceField";

const BY = [["", "Any transport"], ...Object.entries(MODES).map(([value, { label }]) => [value, label])];

/** Finds trips. Everything chosen is kept in the address, so a search can be shared. */
const SearchForm = ({ from: firstFrom = "", to: firstTo = "", on = "", by = "" }) => {
  const navigate = useNavigate();
  const { data: places = [] } = useQuery(placesQuery);
  const [from, setFrom] = useState(firstFrom);
  const [to, setTo] = useState(firstTo);

  const search = (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    form.set("from", cityName(places, from));
    form.set("to", cityName(places, to));
    navigate(`/tickets?${new URLSearchParams([...form].filter(([, value]) => value))}`);
  };
  const turnAround = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <form role="search" onSubmit={search} className="flex flex-wrap items-end gap-4 rounded-panel bg-cream p-6">
      <div className="grid flex-[3_1_440px] grid-cols-[1fr_auto_1fr] items-end gap-2 max-[560px]:basis-full max-[560px]:grid-cols-[1fr_auto] max-[560px]:gap-y-4">
        <PlaceField label="From" name="from" value={from} places={places} onChange={setFrom} />
        <button
          type="button"
          onClick={turnAround}
          aria-label="Swap From and To"
          title="Swap From and To"
          className="grid h-[52px] w-11 cursor-pointer place-items-center rounded-control text-olive hover:bg-panel hover:text-forest max-[560px]:col-start-2 max-[560px]:row-span-2 max-[560px]:row-start-1 max-[560px]:self-center"
        >
          <TbArrowsExchange size={24} className="max-[560px]:rotate-90" aria-hidden />
        </button>
        <PlaceField label="To" name="to" value={to} places={places} onChange={setTo} />
      </div>
      <Field label="Date" name="on" type="date" min={today()} defaultValue={on} className="flex-[1_1_160px]" />
      <Select label="Travel by" name="by" defaultValue={by} options={BY} className="flex-[1_1_160px]" />
      <Button type="submit" className="min-h-[52px] flex-[1_0_auto]">
        <TbSearch size={22} aria-hidden />
        Find tickets
      </Button>
    </form>
  );
};

export default SearchForm;
