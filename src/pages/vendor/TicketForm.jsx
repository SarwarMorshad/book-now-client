import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import toast from "react-hot-toast";
import Button from "../../components/Button";
import { Field, FormError, Select } from "../../components/Form";
import PhotoField from "../../components/PhotoField";
import { errorText } from "../../services/api";
import { addTicket, updateTicket } from "../../services/tickets";
import { canUpload } from "../../services/upload";
import { MODES } from "../../utils/modes";
import { PLANS } from "../../utils/seats";
import { dayOf, departsAt } from "../../utils/trips";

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
const inFuture = (departureTime, { departureDate }) =>
  departsAt({ departureDate, departureTime }) > new Date() || "Choose a time that has not passed.";

const Row = ({ children }) => <div className="flex flex-wrap gap-5">{children}</div>;

/** `ticket` is the one being changed, or undefined for a new one. */
const TicketForm = ({ ticket }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [imageUrl, setImageUrl] = useState(ticket?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const fewest = ticket ? 0 : 1;
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, dirtyFields },
  } = useForm({
    defaultValues: {
      title: ticket?.title ?? "",
      fromLocation: ticket?.fromLocation ?? "",
      toLocation: ticket?.toLocation ?? "",
      transportType: ticket?.transportType ?? "bus",
      departureDate: dayOf(ticket),
      departureTime: ticket?.departureTime ?? "",
      price: ticket?.price ?? "",
      quantity: ticket?.quantity ?? "",
      perks: ticket?.perks ?? [],
    },
  });

  const mode = useWatch({ control, name: "transportType" });
  const limit = `A ${mode} can have at most ${PLANS[mode].most} seats.`;

  const save = useMutation({
    mutationFn: (values) => (ticket ? updateTicket(ticket._id, values) : addTicket(values)),
    onSuccess: () => {
      toast.success(ticket ? "Changes saved" : "Sent. An admin will check it soon.");
      queryClient.invalidateQueries({ queryKey: ["vendor-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      if (ticket) queryClient.invalidateQueries({ queryKey: ["ticket", ticket._id] });
      navigate(LIST);
    },
  });

  const submit = (values) =>
    save.mutate({
      ...values,
      title: values.title.trim(),
      fromLocation: values.fromLocation.trim(),
      toLocation: values.toLocation.trim(),
      price: Number(values.price),
      // Left out when unchanged, so it can't undo a sale made while this page was open.
      quantity: ticket && !dirtyFields.quantity ? undefined : Number(values.quantity),
      imageUrl,
    });

  const seatsFit = (value, { transportType }) => {
    if (!Number.isInteger(Number(value))) return "Use a whole number.";
    return Number(value) <= PLANS[transportType].most || limit;
  };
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
        <Select label="Travel by" className={GROW} options={MODE_OPTIONS} {...register("transportType")} />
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
          label="Price for one seat, in US dollars"
          type="number"
          inputMode="decimal"
          step="0.01"
          className={GROW}
          error={errors.price?.message}
          {...register("price", {
            required: "Enter the price.",
            min: { value: 1, message: "The price must be at least $1." },
          })}
        />
        <Field
          label={ticket ? "Seats still for sale" : "Seats for sale"}
          type="number"
          inputMode="numeric"
          className={GROW}
          hint={ticket ? "Count the seats people asked for but have not paid." : limit}
          error={errors.quantity?.message}
          {...register("quantity", {
            required: "Enter the number of seats.",
            min: { value: fewest, message: `Use ${fewest} or more.` },
            validate: seatsFit,
          })}
        />
      </Row>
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

export default TicketForm;
