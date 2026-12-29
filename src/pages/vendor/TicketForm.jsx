import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import Button from "../../components/Button";
import { Field, FormError, Select } from "../../components/Form";
import PhotoField from "../../components/PhotoField";
import PlaceField from "../../components/PlaceField";
import QueryView from "../../components/QueryView";
import { errorText } from "../../services/api";
import { placesQuery } from "../../services/places";
import { addRegularTrip, updateRegularTrip } from "../../services/regularTrips";
import { addTicket, getClassGuide, updateTicket } from "../../services/tickets";
import { canUpload } from "../../services/upload";
import { MODES } from "../../utils/modes";
import { findPlace, stopsIn } from "../../utils/places";
import { longDay } from "../../utils/format";
import { firstRun, periodText, weekdaysText } from "../../utils/regularTrips";
import { arrivalOf, arrivesText, dayOf, journeyOf, routeOf } from "../../utils/trips";
import { momentOf } from "../../utils/zones";
import BoardingFields from "./BoardingFields";
import ClassFields from "./ClassFields";
import RegularFields, { OftenFields } from "./RegularFields";

const LIST = "/dashboard/vendor/tickets";
const PERKS = [
  "Air Conditioning",
  "Free WiFi",
  "Meals Included",
  "Charging Ports",
  "Entertainment",
  "Onboard Toilet",
  "Extra Luggage",
  "Reclining Seats",
  "Blanket & Pillow",
  "Headphones",
  "Travel Insurance",
  "Free Parking",
  "Snacks & Drinks",
  "Pet Friendly",
  "Laundry Service",
];
const MODE_OPTIONS = Object.entries(MODES).map(([value, { label }]) => [value, label]);
const GROW = "flex-[1_1_200px]";

const needed = (message) => ({ validate: (value) => value.trim() !== "" || message });

const ARRIVES = [
  ["0", "The same day"],
  ["1", "The next day"],
  ["2", "2 days later"],
  ["3", "3 days later"],
];
const daysAfter = (day, days) => new Date(Date.parse(day) + days * 86400000).toISOString().slice(0, 10);

/** The weekdays someone chose, as numbers. Boxes hold text. */
const daysIn = ({ days }) => [days ?? []].flat().map(Number).sort();
const isWeekly = ({ often }) => often === "weekly";

/** The day the times are worked out for. A regular trip has many, so it is the first one. */
const dayIn = (values) => {
  if (!isWeekly(values)) return values.departureDate;
  return firstRun({ ...values, days: daysIn(values) }) || values.firstDay;
};

/** What the journey fields mean, with both times by the clocks of their own city. NaN and nothing until filled in. */
const journeyFrom = (places, values) => {
  const { departureTime, arrivalTime, arrivalDay } = values;
  const day = dayIn(values);
  const from = findPlace(places, values.fromLocation);
  const to = findPlace(places, values.toLocation);
  const leaves = from && day && departureTime && momentOf(day, departureTime, from.zone);
  const arrives = to && day && arrivalTime && momentOf(daysAfter(day, Number(arrivalDay)), arrivalTime, to.zone);
  return { from, to, leaves, minutes: leaves && arrives ? (arrives - leaves) / 60000 : NaN };
};
const isSensible = (minutes) => minutes >= 10 && minutes <= 4320;

/** Shown in place of the journey fields once people have booked. The server refuses these changes too. */
const LockedJourney = ({ ticket }) => (
  <section className="flex flex-col gap-2 rounded-lg bg-panel p-5" aria-label="The journey">
    <h2 className="t-h3">{routeOf(ticket)}</h2>
    <p>
      {MODES[ticket.transportType].label}, {longDay(ticket.departureDate)}, {ticket.departureTime}
      {ticket.durationMinutes > 0 && ` to ${arrivesText(ticket)}`}
    </p>
    {ticket.boardingPoints?.map(({ place, time }) => (
      <p key={place}>
        Board at {place}, {time}
      </p>
    ))}
    <p className="text-mute">
      People have booked seats, so the route, times, boarding places and number of seats can&apos;t change.
    </p>
  </section>
);

const Row = ({ children }) => <div className="flex flex-wrap gap-5">{children}</div>;

/** The chosen classes in the form the server expects. */
const classesFrom = ({ picked, classes }, kinds) =>
  kinds
    .filter(({ key }) => [picked].flat().includes(key))
    .map(({ key, unit }) => ({
      key,
      price: Number(classes[key].price),
      ...(unit && { units: Number(classes[key].units) }),
    }));

/** What a new regular trip will do, in words, once enough is filled in. */
const Summary = ({ values, from, to }) => {
  const days = daysIn(values);
  const { firstDay, lastDay, departureTime } = values;
  if (!from || !to || !days.length || !firstDay || !departureTime || (lastDay && lastDay < firstDay)) return null;
  const period = periodText({ firstDay, lastDay });
  return (
    <div className="flex flex-col gap-1 rounded-control bg-panel p-3.5">
      <p className="font-semibold">
        {from.name} to {to.name}, {weekdaysText(days)} at {departureTime}
      </p>
      <p>{period}. An admin checks it once. Then travellers can book up to 8 weeks ahead.</p>
    </div>
  );
};

/** The first values of the form. `trip` is a single or a regular one, or undefined. */
const startValues = (trip, regular) => ({
  often: regular ? "weekly" : "once",
  title: trip?.title ?? "",
  fromLocation: trip?.fromLocation ?? "",
  toLocation: trip?.toLocation ?? "",
  transportType: trip?.transportType ?? "bus",
  departureDate: dayOf(trip),
  days: regular?.days.map(String) ?? [],
  firstDay: regular?.firstDay ?? "",
  lastDay: regular?.lastDay ?? "",
  departureTime: trip?.departureTime ?? "",
  arrivalTime: regular?.arrivalTime ?? arrivalOf(trip)?.time ?? "",
  arrivalDay: String(regular?.arrivalDays ?? arrivalOf(trip)?.days ?? 0),
  serviceNumber: trip?.serviceNumber ?? "",
  boardingPoints: trip?.boardingPoints ?? [],
  picked: trip?.transportType === "bus" ? trip.classes[0]?.key : (trip?.classes.map(({ key }) => key) ?? ""),
  classes: Object.fromEntries((trip?.classes ?? []).map(({ key, price, units }) => [key, { price, units }])),
  isClosed: trip?.isClosed ?? false,
  perks: trip?.perks ?? [],
});

const FormFields = ({ ticket, regular: saved, guide, places }) => {
  // A change that still waits for an admin is what the vendor wants, so the form goes on from there.
  const regular = saved && { ...saved, ...saved.change };
  const trip = ticket ?? regular;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [imageUrl, setImageUrl] = useState(trip?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: startValues(trip, regular),
  });

  const values = useWatch({ control });
  const mode = values.transportType;
  const weekly = isWeekly(values);
  const { from, to, minutes } = journeyFrom(places, values);
  const locked = Boolean(ticket?.isBooked);
  const kinds = guide[mode];
  const isKnown = (value) => Boolean(findPlace(places, value)) || "Choose a city from the list.";
  const isElsewhere = (value, { fromLocation }) =>
    findPlace(places, value) !== findPlace(places, fromLocation) || "Choose another city than it leaves from.";
  // Empty fields have their own messages, so these two only judge what is filled in.
  const inFuture = (_, all) => {
    const { leaves } = journeyFrom(places, all);
    return isWeekly(all) || !leaves || leaves > new Date() || "Choose a time that has not passed.";
  };
  const takesSensibly = (_, all) => {
    const { minutes: takes } = journeyFrom(places, all);
    if (Number.isNaN(takes) || isSensible(takes)) return true;
    return takes < 10 ? "It must arrive at least 10 minutes after it leaves." : "A trip can take 3 days at most.";
  };
  // A bus has one type and the others a list, so the choice starts again with each way to travel.
  const clearClasses = (event) => setValue("picked", event.target.value === "bus" ? "" : []);

  const send = (body) => {
    if (regular) return updateRegularTrip(regular._id, body);
    if (weekly) return addRegularTrip(body);
    return ticket ? updateTicket(ticket._id, body) : addTicket(body);
  };
  const list = weekly ? `${LIST}/regular` : LIST;
  const back = regular ? `${list}/${regular._id}` : list;
  const save = useMutation({
    mutationFn: send,
    onSuccess: ({ data }) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: [weekly ? "regular-trips" : "vendor-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      if (ticket) queryClient.invalidateQueries({ queryKey: ["ticket", ticket._id] });
      navigate(back);
    },
  });

  const timesFrom = (filled) =>
    weekly
      ? {
          days: daysIn(filled),
          firstDay: filled.firstDay,
          lastDay: filled.lastDay,
          arrivalTime: filled.arrivalTime,
          arrivalDays: Number(filled.arrivalDay),
        }
      : { departureDate: filled.departureDate, durationMinutes: journeyFrom(places, filled).minutes };
  const submit = (filled) =>
    save.mutate({
      ...(!locked && {
        transportType: filled.transportType,
        fromLocation: findPlace(places, filled.fromLocation).name,
        toLocation: findPlace(places, filled.toLocation).name,
        ...timesFrom(filled),
        departureTime: filled.departureTime,
        boardingPoints: filled.boardingPoints.map(({ place, time }) => ({ place: place.trim(), time })),
      }),
      serviceNumber: filled.serviceNumber.trim(),
      perks: filled.perks,
      ...(!weekly && { isClosed: filled.isClosed }),
      classes: classesFrom(filled, kinds),
      title: filled.title.trim(),
      imageUrl,
    });

  // Older tickets can have extras that are not on our list. Show them so editing does not lose them.
  const perks = [...new Set([...PERKS, ...(trip?.perks ?? [])])];

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex max-w-[760px] flex-col gap-6">
      <Field
        label="Ticket name"
        placeholder="Night bus to Munich"
        error={errors.title?.message}
        {...register("title", needed("Give the ticket a name."))}
      />
      {!trip && <OftenFields register={register} often={values.often} />}
      {locked ? (
        <LockedJourney ticket={ticket} />
      ) : (
        <>
          <Row>
            {[
              ["fromLocation", "From", { isKnown }],
              ["toLocation", "To", { isKnown, isElsewhere }],
            ].map(([name, label, validate]) => (
              <Controller
                key={name}
                name={name}
                control={control}
                rules={{ validate }}
                render={({ field }) => (
                  <PlaceField
                    ref={field.ref}
                    label={label}
                    value={field.value}
                    places={places}
                    onChange={field.onChange}
                    error={errors[name]?.message}
                    className={GROW}
                  />
                )}
              />
            ))}
          </Row>
          {weekly && <RegularFields register={register} errors={errors} />}
          <Row>
            <Select
              label="Travel by"
              className={GROW}
              options={regular ? MODE_OPTIONS.filter(([value]) => value === mode) : MODE_OPTIONS}
              hint={regular && "To change this, add a new regular trip."}
              {...register("transportType", { onChange: clearClasses })}
            />
            {!weekly && (
              <Field
                label="Date"
                type="date"
                className={GROW}
                error={errors.departureDate?.message}
                {...register("departureDate", { required: "Choose the date.", shouldUnregister: true })}
              />
            )}
            <Field
              label="Leaves at"
              type="time"
              className={GROW}
              hint={from && `${from.name} time`}
              error={errors.departureTime?.message}
              {...register("departureTime", { required: "Choose the time.", validate: inFuture })}
            />
          </Row>
          <Row>
            <Field
              label="Arrives at"
              type="time"
              className={GROW}
              hint={[
                to && `${to.name} time`,
                isSensible(minutes) && `the trip takes ${journeyOf({ durationMinutes: minutes })}`,
              ]
                .filter(Boolean)
                .join(", ")}
              error={errors.arrivalTime?.message}
              {...register("arrivalTime", { required: "Choose the time.", validate: takesSensibly })}
            />
            <Select
              label="Arrives on"
              className={GROW}
              options={ARRIVES}
              {...register("arrivalDay", { deps: ["arrivalTime"] })}
            />
          </Row>
          <BoardingFields
            mode={mode}
            stops={stopsIn(from, mode)}
            register={register}
            control={control}
            errors={errors}
          />
        </>
      )}
      <Row>
        <Field
          label={MODES[mode].number}
          className={GROW}
          hint="Optional"
          maxLength={40}
          {...register("serviceNumber")}
        />
      </Row>
      <ClassFields
        key={mode}
        kinds={kinds}
        isBus={mode === "bus"}
        register={register}
        control={control}
        errors={errors}
      />
      <fieldset>
        <legend className="pb-2 text-base font-semibold">On board</legend>
        <div className="flex flex-wrap gap-x-7 gap-y-1">
          {perks.map((perk) => (
            <label key={perk} className="inline-flex min-h-11 cursor-pointer items-center gap-2.5">
              <input type="checkbox" value={perk} className="size-[22px] accent-olive" {...register("perks")} />
              {perk}
            </label>
          ))}
        </div>
      </fieldset>
      {canUpload && (
        <PhotoField
          label="Photo"
          hint="A real photo of the vehicle. JPG, PNG or WEBP, up to 5 MB."
          url={imageUrl}
          onUpload={setImageUrl}
          onBusy={setUploading}
        />
      )}
      {ticket && (
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5">
          <input type="checkbox" className="size-[22px] accent-olive" {...register("isClosed")} />
          <span>
            <span className="block font-semibold">Stop selling this trip</span>
            <span className="t-small text-mute">People who already booked keep their seats.</span>
          </span>
        </label>
      )}
      {weekly && !regular && <Summary values={values} from={from} to={to} />}
      <FormError>{save.isError && errorText(save.error)}</FormError>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending || uploading}>
          {save.isPending ? "Saving…" : trip ? "Save changes" : "Send for checking"}
        </Button>
        <Button to={back} variant="quiet">
          Cancel
        </Button>
      </div>
    </form>
  );
};

/** `ticket` or `regular` is the trip being changed. A new trip has neither, and can become either. */
const TicketForm = ({ ticket, regular }) => {
  const guide = useQuery({ queryKey: ["class-guide"], queryFn: getClassGuide, staleTime: Infinity });
  const places = useQuery(placesQuery);
  return (
    <QueryView query={guide} loading="Loading the form">
      {(classes) => (
        <QueryView query={places} loading="Loading the cities">
          {(cities) => <FormFields ticket={ticket} regular={regular} guide={classes} places={cities} />}
        </QueryView>
      )}
    </QueryView>
  );
};

export default TicketForm;
