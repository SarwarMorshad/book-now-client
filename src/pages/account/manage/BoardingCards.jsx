import ChoiceCard, { ChoiceCards } from "../../../components/ChoiceCard";
import { useChange } from "../../../hooks/useChange";

/** The places where someone can get on the trip they want. */
const BoardingCards = () => {
  const { booking, points, boardingPoint, isMoving, chooseBoarding } = useChange();
  const isNow = (place) => !isMoving && place === booking.boardingPoint?.place;
  return (
    <ChoiceCards aria-label="Where you board">
      {points.map(({ place, time }) => (
        <ChoiceCard
          key={place}
          name="boarding"
          title={place}
          side={time}
          sideNote={isNow(place) && "Your place now"}
          checked={place === boardingPoint?.place}
          onChange={() => chooseBoarding(place)}
        />
      ))}
    </ChoiceCards>
  );
};

export default BoardingCards;
