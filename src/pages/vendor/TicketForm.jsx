import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import Button from "../../components/Button";
import { Field, FormError, Select } from "../../components/Form";
import PhotoField from "../../components/PhotoField";
import QueryView from "../../components/QueryView";
import { errorText } from "../../services/api";
import { addTicket, getClassGuide, updateTicket } from "../../services/tickets";
import { canUpload } from "../../services/upload";
import { MODES } from "../../utils/modes";
import { longDay } from "../../utils/format";
import { arrivalOf, arrivesText, dayOf, departsAt, journeyOf, routeOf } from "../../utils/trips";
import BoardingFields from "./BoardingFields";
import ClassFields from "./ClassFields";

const LIST = "/dashboard/vendor/tickets";
const PERKS = [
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
const FLIGHT_OPTIONS = [
  ["domestic", "Domestic"],
  ["international", "International"],
];
const GROW = "flex-[1_1_200px]";

const needed = (message) => ({ validate: (value) => value.trim() !== "" || message });
const inFuture = (departureTime, { departureDate }) =>
  departsAt({ departureDate, departureTime }) > new Date() || "Choose a time that has not passed.";

const ARRIVES = [
  ["0", "The same day"],
  ["1", "The next day"],
  ["2", "2 days later"],
  ["3", "3 days later"],
];
const minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Minutes from leaving to arriving, from the two times and the day it arrives. */
const durationOf = ({ departureTime, arrivalTime, arrivalDay }) =>
  departureTime && arrivalTime ? minutesOf(arrivalTime) - minutesOf(departureTime) + Number(arrivalDay) * 1440 : NaN;
const sensible = (_, values) => {
  const minutes = durationOf(values);
  if (!(minutes >= 10)) return "It must arrive at least 10 minutes after it leaves.";
  return minutes <= 4320 || "A trip can take 3 days at most.";
};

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

const FormFields = ({ ticket, guide }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [imageUrl, setImageUrl] = useState(ticket?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: ticket?.title ?? "",
      fromLocation: ticket?.fromLocation ?? "",
      toLocation: ticket?.toLocation ?? "",
      transportType: ticket?.transportType ?? "bus",
      departureDate: dayOf(ticket),
      departureTime: ticket?.departureTime ?? "",
      arrivalTime: arrivalOf(ticket)?.time ?? "",
      arrivalDay: String(arrivalOf(ticket)?.days ?? 0),
      serviceNumber: ticket?.serviceNumber ?? "",
      boardingPoints: ticket?.boardingPoints ?? [],
      flightType: ticket?.flightType ?? "domestic",
      picked: ticket?.transportType === "bus" ? ticket.classes[0]?.key : (ticket?.classes.map(({ key }) => key) ?? ""),
      classes: Object.fromEntries((ticket?.classes ?? []).map(({ key, price, units }) => [key, { price, units }])),
      isClosed: ticket?.isClosed ?? false,
      perks: ticket?.perks ?? [],
    },
  });

  const [mode, flightType, departureTime, arrivalTime, arrivalDay] = useWatch({
    control,
    name: ["transportType", "flightType", "departureTime", "arrivalTime", "arrivalDay"],
  });
  const locked = Boolean(ticket?.isBooked);
  const minutes = durationOf({ departureTime, arrivalTime, arrivalDay });
  const kinds = guide[mode].filter(({ flight }) => mode !== "plane" || !flight || flight === flightType);
  // A bus has one type and the others a list, so the choice starts again with each way to travel.
  const clearClasses = (event) => setValue("picked", event.target.value === "bus" ? "" : []);

  const save = useMutation({
    mutationFn: (values) => (ticket ? updateTicket(ticket._id, values) : addTicket(values)),
    onSuccess: ({ data }) => {
      toast.success(data.message);
      queryClient.invalidateQueries({ queryKey: ["vendor-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      if (ticket) queryClient.invalidateQueries({ queryKey: ["ticket", ticket._id] });
      navigate(LIST);
    },
  });

  const submit = (values) =>
    save.mutate({
      ...(!locked && {
        transportType: values.transportType,
        flightType: values.transportType === "plane" ? values.flightType : null,
        fromLocation: values.fromLocation.trim(),
        toLocation: values.toLocation.trim(),
        departureDate: values.departureDate,
        departureTime: values.departureTime,
        durationMinutes: durationOf(values),
        boardingPoints: values.boardingPoints.map(({ place, time }) => ({ place: place.trim(), time })),
      }),
      serviceNumber: values.serviceNumber.trim(),
      perks: values.perks,
      isClosed: values.isClosed,
      classes: classesFrom(values, kinds),
      title: values.title.trim(),
      imageUrl,
    });

  // Older tickets can have extras that are not on our list. Show them so editing does not lose them.
  const perks = [...new Set([...PERKS, ...(ticket?.perks ?? [])])];

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="flex max-w-[760px] flex-col gap-6">
      <Field
        label="Ticket name"
        placeholder="Night coach to Chattogram"
        error={errors.title?.message}
        {...register("title", needed("Give the ticket a name."))}
      />
      {locked ? (
        <LockedJourney ticket={ticket} />
      ) : (
        <>
          <Row>
            <Field
              label="From"
              placeholder="Dhaka"
              className={GROW}
              error={errors.fromLocation?.message}
              {...register("fromLocation", needed("Enter the city it leaves from."))}
            />
            <Field
              label="To"
              placeholder="Chattogram"
              className={GROW}
              error={errors.toLocation?.message}
              {...register("toLocation", needed("Enter the city it goes to."))}
            />
          </Row>
          <Row>
            <Select
              label="Travel by"
              className={GROW}
              options={MODE_OPTIONS}
              {...register("transportType", { onChange: clearClasses })}
            />
            {mode === "plane" && (
              <Select
                label="Flight"
                className={GROW}
                options={FLIGHT_OPTIONS}
                {...register("flightType", { onChange: () => setValue("picked", []) })}
              />
            )}
            <Field
              label="Date"
              type="date"
              className={GROW}
              error={errors.departureDate?.message}
              {...register("departureDate", { required: "Choose the date." })}
            />
            <Field
              label="Leaves at"
              type="time"
              className={GROW}
              hint="Bangladesh time"
              error={errors.departureTime?.message}
              {...register("departureTime", { required: "Choose the time.", validate: inFuture })}
            />
          </Row>
          <Row>
            <Field
              label="Arrives at"
              type="time"
              className={GROW}
              hint={minutes >= 10 && minutes <= 4320 ? `The trip takes ${journeyOf({ durationMinutes: minutes })}` : ""}
              error={errors.arrivalTime?.message}
              {...register("arrivalTime", { required: "Choose the time.", validate: sensible })}
            />
            <Select
              label="Arrives on"
              className={GROW}
              options={ARRIVES}
              {...register("arrivalDay", { deps: ["arrivalTime"] })}
            />
          </Row>
          <BoardingFields mode={mode} register={register} control={control} errors={errors} />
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
      <FormError>{save.isError && errorText(save.error)}</FormError>
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={save.isPending || uploading}>
          {save.isPending ? "Saving…" : ticket ? "Save changes" : "Send for checking"}
        </Button>
        <Button to={LIST} variant="quiet">
          Cancel
        </Button>
      </div>
    </form>
  );
};

/** `ticket` is the one being changed, or undefined for a new one. */
const TicketForm = ({ ticket }) => {
  const guide = useQuery({ queryKey: ["class-guide"], queryFn: getClassGuide, staleTime: Infinity });
  return (
    <QueryView query={guide} loading="Loading the form">
      {(data) => <FormFields ticket={ticket} guide={data} />}
    </QueryView>
  );
};

export default TicketForm;
