import QueryView from "../../../components/QueryView";
import ChoiceCard, { ChoiceCards } from "../../../components/ChoiceCard";
import { useChange } from "../../../hooks/useChange";
import { useSeats } from "../../../hooks/useSeats";
import { count } from "../../../utils/format";
import Option, { Section } from "./Option";
import { priceText } from "./prices";
import SeatChoice from "./SeatChoice";

const freeIn = ({ sections }, taken) =>
  sections.flatMap(({ rows }) => rows.flat()).filter((name) => name && !taken.includes(name)).length;

const Classes = ({ classes, taken }) => {
  const { booking, isMoving, classKey, chooseClass } = useChange();
  return (
    <ChoiceCards aria-label="Class">
      {classes.map((kind) => {
        const { key, name, price, item } = kind;
        const isNow = key === booking.classKey;
        const free = freeIn(kind, taken);
        const isFull = !isNow && free < booking.quantity;
        return (
          <ChoiceCard
            key={key}
            name="class"
            title={name}
            side={isNow && !isMoving ? "Your class now" : isFull ? `Not enough ${item}s` : priceText(booking, price)}
            sideNote={free ? `${count(free, item)} left` : "Sold out"}
            checked={key === classKey}
            disabled={isFull}
            onChange={() => chooseClass(key)}
          />
        );
      })}
    </ChoiceCards>
  );
};

const ChangeClass = () => {
  const { booking, trip, isOtherClass, item } = useChange();
  const { seats, isOffSale } = useSeats(trip);
  const isClosed = trip.isClosed || isOffSale;
  return (
    <Option title="Change class" isPossible={trip.classes?.length > 1}>
      {isClosed ? (
        <p>The vendor has stopped selling this trip, so the class can't be changed.</p>
      ) : (
        <QueryView query={seats} loading="Loading classes">
          {(map) => <Classes {...map} />}
        </QueryView>
      )}
      {isOtherClass && !isClosed && (
        <Section title={`Choose your new ${item}${booking.quantity > 1 ? "s" : ""}`}>
          <SeatChoice />
        </Section>
      )}
    </Option>
  );
};

export default ChangeClass;
