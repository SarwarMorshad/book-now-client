import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import BoardingChoice from "../../components/BoardingChoice";
import Button from "../../components/Button";
import CancelTicket from "../../components/CancelTicket";
import ChangeList from "../../components/ChangeList";
import ChangeSummary from "../../components/ChangeSummary";
import { Field, FormError } from "../../components/Form";
import Notice from "../../components/Notice";
import QueryView from "../../components/QueryView";
import SeatPlan from "../../components/SeatPlan";
import Title from "../../components/Title";
import { useBooking } from "../../hooks/useBooking";
import { useSeats } from "../../hooks/useSeats";
import { errorText } from "../../services/api";
import { changeBooking, changePhone } from "../../services/bookings";
import { differences, historyOf, reseat } from "../../utils/changes";
import { count, money, onDate } from "../../utils/format";
import { placesOf } from "../../utils/seats";

const SECTION = "flex flex-col items-start gap-4 border-t-2 border-dashed border-edge pt-5";
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** The seat plan, with this booking's own seats free to keep or give up. */
const Seats = ({ booking, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { ticket, classKey, quantity, item, selectedSeats, change } = booking;
  const { seats, isOffSale } = useSeats(ticket);
  const own = [...selectedSeats, ...(change?.selectedSeats ?? [])];
  const missing = quantity - value.length;

  const plan = () => {
    if (ticket.isClosed || isOffSale)
      return <p>The vendor has stopped selling this trip, so seats can't be changed.</p>;
    return (
      <QueryView query={seats} loading="Loading seats">
        {({ classes, taken }) => (
          <div className="flex w-full max-w-[400px] flex-col gap-4 rounded-panel bg-panel p-7 max-[420px]:p-4">
            {quantity > 1 && <p>Press a {item} of yours to give it up, then choose another.</p>}
            <SeatPlan
              mode={ticket.transportType}
              plan={classes.find(({ key }) => key === classKey)}
              taken={taken.filter((name) => !own.includes(name))}
              chosen={value}
              max={quantity}
              onChange={onChange}
            />
          </div>
        )}
      </QueryView>
    );
  };

  return (
    <section className={SECTION}>
      <h2 className="font-display text-2xl">{capital(item)}s</h2>
      <p role="status">
        {missing
          ? `Choose ${missing} more ${item}${missing > 1 ? "s" : ""}.`
          : placesOf({ selectedSeats: value, item })}
      </p>
      {isOpen ? (
        plan()
      ) : (
        <Button variant="quiet" onClick={() => setIsOpen(true)}>
          Choose other {item}s
        </Button>
      )}
    </section>
  );
};

const Names = ({ people, seats, item, needsPassport, onChange }) => (
  <section className={SECTION}>
    <h2 className="font-display text-2xl">Passengers</h2>
    {needsPassport && <p>We don't show saved passport numbers. Enter one only if it was wrong.</p>}
    {people.map(({ name, passport }, i) => {
      const who = seats[i] ? `${capital(item)} ${seats[i]}` : `Passenger ${i + 1}`;
      const set = (field) => (event) =>
        onChange(people.map((person, at) => (at === i ? { ...person, [field]: event.target.value } : person)));
      return (
        <div key={i} className="grid w-full gap-4 min-[620px]:grid-cols-2">
          <Field
            label={`${who}: full name`}
            value={name}
            onChange={set("name")}
            maxLength={80}
            autoComplete="off"
            required
          />
          {needsPassport && (
            <Field
              label={`${who}: new passport number`}
              value={passport}
              onChange={set("passport")}
              autoComplete="off"
              pattern="\s*[A-Za-z0-9]{6,12}\s*"
              title="6 to 12 letters and numbers, as printed in the passport"
            />
          )}
        </div>
      );
    })}
  </section>
);

const PhoneForm = ({ booking }) => {
  const queryClient = useQueryClient();
  const [phone, setPhone] = useState(booking.phone ?? "");
  const save = useMutation({
    mutationFn: () => changePhone(booking._id, phone.trim()),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["my-bookings"] });
      toast.success("Phone number changed");
    },
  });
  const submit = (event) => {
    event.preventDefault();
    save.mutate();
  };
  return (
    <form onSubmit={submit} className={SECTION}>
      <h2 className="font-display text-2xl">Phone number</h2>
      <div className="flex w-full flex-wrap items-end gap-3">
        <Field
          label="Changing this is free"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          pattern="\s*\+?[0-9][0-9 \-]{6,18}\s*"
          title="A phone number, for example +49 151 23456789"
          className="flex-[0_1_320px]"
          required
        />
        <Button
          type="submit"
          variant="quiet"
          className="min-h-[52px]"
          disabled={save.isPending || phone.trim() === booking.phone}
        >
          Save number
        </Button>
      </div>
      <FormError>{save.isError && errorText(save.error)}</FormError>
    </form>
  );
};

const History = ({ booking }) => {
  const history = historyOf(booking);
  if (!history.length) return null;
  return (
    <section className={SECTION}>
      <h2 className="font-display text-2xl">Earlier changes</h2>
      {history.map(({ _id, paidAt, fee, items }) => (
        <div key={_id} className="flex flex-col gap-2">
          <p className="text-mute">
            {onDate(paidAt)}, {money(fee)}
          </p>
          <ChangeList items={items} />
        </div>
      ))}
    </section>
  );
};

const Managing = ({ booking }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { ticket, changeFee: fee, item, quantity, change } = booking;
  const points = ticket.boardingPoints ?? [];
  const [chosen, setChosen] = useState(booking.selectedSeats);
  const seats = reseat(booking.selectedSeats, chosen);
  const missing = quantity - chosen.length;
  const [boarding, setBoarding] = useState(booking.boardingPoint?.place);
  const [people, setPeople] = useState(() => booking.passengers.map(({ name }) => ({ name, passport: "" })));

  const items = differences(booking, {
    selectedSeats: missing ? undefined : seats,
    boardingPoint: points.find(({ place }) => place === boarding),
    passengers: people.map(({ name }) => ({ name: name.trim() })),
    newPassports: people.some(({ passport }) => passport.trim()),
  });

  const start = useMutation({
    mutationFn: () =>
      changeBooking(booking._id, {
        fee,
        selectedSeats: seats,
        ...(boarding && { boardingPoint: boarding }),
        passengers: people.map(({ name, passport }) => ({
          name: name.trim(),
          ...(passport.trim() && { passport: passport.trim() }),
        })),
      }),
    onSuccess: (changed) => {
      queryClient.setQueryData(["my-bookings"], (list) => list?.map((b) => (b._id === changed._id ? changed : b)));
      queryClient.invalidateQueries({ queryKey: ["seats"] });
      navigate(`/my-bookings/${booking._id}/manage/pay`);
    },
    // It often fails because something changed meanwhile, so show how things are now.
    onError: () => ["my-bookings", "seats"].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] })),
  });
  const submit = (event) => {
    event.preventDefault();
    start.mutate();
  };

  return (
    <div className="grid items-start gap-x-14 gap-y-7 min-[821px]:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
      <div className="flex min-w-0 flex-col gap-7">
        <div className="flex flex-col gap-2">
          <h1 className="t-h1">Manage booking</h1>
          <p className="max-w-[52ch] text-xl">
            {fee
              ? `Change what you need. The ${money(fee)} fee is for all changes you make together.`
              : "It is too late to change this ticket. That is possible until 24 hours before the trip leaves."}
          </p>
        </div>
        {change && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-control bg-panel p-3.5">
            <p className="font-semibold">You have a change waiting for payment.</p>
            <Button small to={`/my-bookings/${booking._id}/manage/pay`}>
              Pay {money(change.fee)}
            </Button>
          </div>
        )}
        {fee && (
          <form id="change" onSubmit={submit} className="flex flex-col gap-7">
            <Seats booking={booking} value={chosen} onChange={setChosen} />
            {points.length > 1 && <BoardingChoice points={points} value={boarding} onChange={setBoarding} />}
            {people.length > 0 && (
              <Names
                people={people}
                seats={seats}
                item={item}
                needsPassport={ticket.needsPassport}
                onChange={setPeople}
              />
            )}
          </form>
        )}
      </div>
      <ChangeSummary booking={booking} items={items} fee={fee} className="min-[821px]:row-span-2">
        {fee && (
          <>
            <FormError>{start.isError && errorText(start.error)}</FormError>
            <Button
              type="submit"
              form="change"
              variant="dark"
              disabled={start.isPending || !items.length || missing > 0}
            >
              {start.isPending ? "One moment…" : "Continue to payment"}
            </Button>
            {missing > 0 && <p>Choose {count(missing, `more ${item}`)} first.</p>}
          </>
        )}
      </ChangeSummary>
      <div className="flex min-w-0 flex-col gap-7">
        <PhoneForm booking={booking} />
        <section className={SECTION}>
          <h2 className="font-display text-2xl">Cancel</h2>
          <p>You see what you get back before you confirm.</p>
          <CancelTicket booking={booking} after={() => navigate("/my-bookings", { replace: true })} />
        </section>
        <History booking={booking} />
      </div>
    </div>
  );
};

/** Everything someone can do with a paid ticket before the trip: change parts of it, or cancel it. */
const ManageBooking = () => {
  const { query, booking } = useBooking();
  return (
    <div className="page">
      <Title>Manage booking</Title>
      <QueryView query={query} loading="Loading your booking">
        {() =>
          booking?.refundNow ? (
            // Starts again with the new details when they changed somewhere else.
            <Managing key={booking.changes?.length ?? 0} booking={booking} />
          ) : (
            <Notice title="This booking can't be changed" action={<Button to="/my-bookings">Open my bookings</Button>}>
              Only a paid ticket can be changed, until the trip leaves.
            </Notice>
          )
        }
      </QueryView>
    </div>
  );
};

export default ManageBooking;
