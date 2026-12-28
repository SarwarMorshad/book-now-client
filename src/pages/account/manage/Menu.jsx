import {
  TbArmchair,
  TbCalendarEvent,
  TbChevronRight,
  TbMapPin,
  TbPhone,
  TbStar,
  TbTicketOff,
  TbUsers,
} from "react-icons/tb";
import { Link } from "react-router-dom";
import BookingBox from "../../../components/BookingBox";
import Button from "../../../components/Button";
import ChangeList from "../../../components/ChangeList";
import { useChange } from "../../../hooks/useChange";
import { dueOf, historyOf, paidText } from "../../../utils/changes";
import { longDay, money, onDate } from "../../../utils/format";
import { focusMain } from "../../../utils/focus";
import { ChangeBox, Columns, Section } from "./Option";

const Row = ({ to, icon, title, now, side }) => {
  const Icon = icon;
  return (
    <li>
      <Link
        to={to}
        className="flex min-h-[76px] items-center gap-4 rounded-lg border-2 border-edge px-4 py-2.5 hover:bg-panel"
      >
        <Icon size={26} className="shrink-0" aria-hidden />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-lg font-semibold">{title}</span>
          <span className="t-small break-words text-mute">{now}</span>
        </span>
        <span className="shrink-0 font-semibold">{side}</span>
        <TbChevronRight size={22} className="shrink-0" aria-hidden />
      </Link>
    </li>
  );
};

const History = ({ booking }) => {
  const history = historyOf(booking);
  if (!history.length) return null;
  return (
    <Section title="Earlier changes">
      {history.map((change) => (
        <div key={change._id} className="flex flex-col gap-2">
          <p className="text-mute">
            {onDate(change.paidAt)}, {paidText(change)}
          </p>
          <ChangeList items={change.items} />
        </div>
      ))}
    </Section>
  );
};

/** The rows for what costs the fee: [page, icon, title, how it is now]. Only what this booking can change. */
const optionsFor = ({ booking, trip, items, chosen, missing, item, points, boardingPoint, people, problem }) => {
  const many = booking.quantity > 1 ? "s" : "";
  const className = items.find(({ part }) => part === "class")?.to ?? booking.className;
  return [
    ["date", TbCalendarEvent, "Date and time", `${longDay(trip.departureDate)}, ${trip.departureTime}`],
    trip.classes?.length > 1 && ["class", TbStar, "Class", className],
    ["seats", TbArmchair, (item === "cabin" ? "Cabin" : "Seat") + many, missing ? problem : chosen.join(", ")],
    points.length > 1 && [
      "boarding",
      TbMapPin,
      "Where you board",
      boardingPoint ? `${boardingPoint.time}, ${boardingPoint.place}` : "Not chosen yet",
    ],
    people.length > 0 && ["names", TbUsers, `Passenger name${many}`, people.map(({ name }) => name.trim()).join(", ")],
  ].filter(Boolean);
};

const headingFor = (fee, hasChanges) => {
  if (!fee) return "The trip leaves in less than 24 hours, so only these are still possible.";
  return hasChanges ? "What else do you want to change?" : "What do you want to change?";
};

const Box = ({ hasChanges }) => {
  const { booking, undo } = useChange();
  if (!hasChanges) {
    return (
      <BookingBox booking={booking}>
        {booking.changeFee && (
          <p className="border-t-2 border-dashed border-forest pt-4">
            Each change has a processing fee of {money(booking.changeFee)}.
          </p>
        )}
      </BookingBox>
    );
  }
  const drop = () => {
    undo();
    // The button goes away with the changes.
    focusMain();
  };
  const button = (
    <Button variant="quiet" className="!border-forest" onClick={drop}>
      Undo changes
    </Button>
  );
  return <ChangeBox more={button} />;
};

/** Everything someone can do with a paid ticket before the trip. Each has a page of its own. */
const Menu = () => {
  const change = useChange();
  const { booking, items, problem } = change;
  const { changeFee: fee, change: waiting } = booking;
  const hasChanges = items.length > 0 || Boolean(problem);
  const costOf = (part) => {
    if (items.some((one) => one.part === part)) return "Changed";
    // Another class always comes with new seats.
    return part === "seats" && change.isOtherClass ? "No extra fee" : money(fee);
  };

  return (
    <Columns side={<Box hasChanges={hasChanges} />}>
      <div className="flex flex-col gap-2">
        <h1 className="t-h1">Manage booking</h1>
        <p className="max-w-[52ch] text-xl">{headingFor(fee, hasChanges)}</p>
      </div>
      {waiting && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-control bg-panel p-3.5">
          <p className="font-semibold">You have a change waiting for payment.</p>
          <Button small to="pay">
            Pay {money(dueOf(waiting))}
          </Button>
        </div>
      )}
      <ul className="flex flex-col gap-3">
        {fee &&
          optionsFor(change).map(([page, icon, title, now]) => (
            <Row key={page} to={page} icon={icon} title={title} now={now} side={costOf(page)} />
          ))}
        <Row to="phone" icon={TbPhone} title="Phone number" now={booking.phone} side="Free" />
        <Row to="cancel" icon={TbTicketOff} title="Cancel ticket" now="See what you get back first" />
      </ul>
      <History booking={booking} />
    </Columns>
  );
};

export default Menu;
