import { useChange } from "../../../hooks/useChange";
import { count } from "../../../utils/format";
import { placesOf } from "../../../utils/seats";
import Option from "./Option";
import SeatChoice from "./SeatChoice";

const ChangeSeats = () => {
  const { chosen, lost, missing, item } = useChange();
  const gone = lost.length > 0 && `${lost.join(" and ")} ${lost.length > 1 ? "are" : "is"} no longer free. `;
  return (
    <Option title={`Change ${item}s`}>
      <div className="flex flex-col gap-4">
        <p role="status">
          {gone}
          {missing ? `Choose ${count(missing, `more ${item}`)}.` : placesOf({ selectedSeats: chosen, item })}
        </p>
        <SeatChoice />
      </div>
    </Option>
  );
};

export default ChangeSeats;
