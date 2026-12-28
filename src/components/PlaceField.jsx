import { useEffect, useId, useRef, useState } from "react";
import { MODES } from "../utils/modes";
import { cityName, regionOf, suggest } from "../utils/places";
import { Wrapper } from "./Form";

/** Where people get on, with the icon of each way to travel. */
const stopsOf = ({ trains, buses, ferries, airports }) =>
  [
    [MODES.train, trains],
    [MODES.bus, buses],
    [MODES.ferry, ferries],
    [MODES.plane, airports?.map(([code]) => code)],
  ].filter(([, stops]) => stops);

const Place = ({ place }) => (
  <>
    <span className="font-semibold leading-tight">
      {place.name}
      {place.local && <span className="font-normal text-mute"> ({place.local})</span>}
    </span>
    <span className="t-small text-mute">{regionOf(place)}</span>
    <span className="t-small mt-0.5 flex flex-wrap gap-x-3.5 gap-y-0.5">
      {stopsOf(place).map(([mode, stops]) => (
        <span key={mode.label} className="inline-flex min-w-0 items-start gap-1.5">
          <mode.Icon size={18} className="mt-0.5 shrink-0 text-copper" role="img" aria-label={mode.label} />
          {stops.slice(0, 3).join(", ")}
          {stops.length > 3 && ` and ${stops.length - 3} more`}
        </span>
      ))}
    </span>
  </>
);

/** A text box that suggests cities. Any text may stay in it, so a search still works while the list is loading. */
const PlaceField = ({ ref, label, name, value, places, onChange, hint, error, className }) => {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Someone who comes back to a filled box wants another city, so it shows the popular ones until they type.
  const [typing, setTyping] = useState(false);
  const list = useRef(null);
  const found = open ? suggest(places, typing ? value : "") : [];
  const shown = open && (found.length > 0 || (typing && value.trim() !== "" && places.length > 0));

  useEffect(() => {
    if (active >= 0) list.current?.querySelector(`[data-at="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const show = () => {
    setTyping(false);
    setActive(-1);
    setOpen(true);
  };
  const close = () => setOpen(false);
  const leave = () => {
    close();
    const known = cityName(places, value);
    if (known !== value) onChange(known);
  };
  const choose = (place) => {
    onChange(place.name);
    close();
  };

  const onKeyDown = (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return show();
      if (!found.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive(active < 0 && step < 0 ? found.length - 1 : (active + step + found.length) % found.length);
    } else if (event.key === "Enter" && shown && found[active]) {
      event.preventDefault();
      choose(found[active]);
    } else if (event.key === "Escape" && shown) {
      event.preventDefault();
      close();
    }
  };

  return (
    <Wrapper {...{ id, label, hint, error, className }}>
      <div className="relative">
        <input
          ref={ref}
          id={id}
          name={name}
          value={value}
          className="control"
          placeholder="City or airport"
          role="combobox"
          aria-expanded={shown}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-describedby={hint || error ? `${id}-note` : undefined}
          aria-invalid={error ? true : undefined}
          aria-activedescendant={shown && found[active] ? `${id}-${active}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onFocus={(event) => {
            event.target.select();
            show();
          }}
          onClick={() => !open && show()}
          onBlur={leave}
          onKeyDown={onKeyDown}
          onChange={(event) => {
            onChange(event.target.value);
            setTyping(true);
            setActive(-1);
            setOpen(true);
          }}
        />
        {shown && (
          // Keeps the box selected while someone presses on the list or scrolls it.
          <div
            className="absolute left-0 top-full z-20 mt-1.5 w-full min-w-[min(400px,calc(100vw-64px))] overflow-hidden rounded-control border-2 border-forest bg-cream"
            onMouseDown={(event) => event.preventDefault()}
          >
            {!typing && <p className="t-small px-4 pt-3 font-semibold text-mute">Popular cities</p>}
            {found.length ? (
              <ul
                ref={list}
                id={`${id}-list`}
                role="listbox"
                // Browsers let Tab stop on a list that scrolls. The arrow keys in the box already move through it.
                tabIndex={-1}
                aria-label={label}
                className="max-h-[min(380px,50vh)] overflow-y-auto py-1.5"
              >
                {found.map((place, at) => (
                  <li
                    key={place.name}
                    id={`${id}-${at}`}
                    data-at={at}
                    role="option"
                    aria-selected={at === active}
                    className={`flex cursor-pointer flex-col px-4 py-2.5 hover:bg-panel ${at === active ? "bg-panel" : ""}`}
                    onClick={() => choose(place)}
                  >
                    <Place place={place} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-4 py-3">We don&apos;t know this city. Check the spelling, or try a larger one nearby.</p>
            )}
          </div>
        )}
        <span role="status" className="sr-only">
          {shown && typing && (found.length ? `${found.length} cities found` : "No city found")}
        </span>
      </div>
    </Wrapper>
  );
};

export default PlaceField;
