import { useChange } from "../../../hooks/useChange";
import { placesOf } from "../../../utils/seats";
import Option from "./Option";
import SeatChoice from "./SeatChoice";

const ChangeSeats = () => {
  const { booking, chosen, lost, missing, seatRequest, item } = useChange();
  const gone = lost.length > 0 && `${lost.join(" and ")} ${lost.length > 1 ? "are" : "is"} no longer free. `;
  return (
    <Option title={`Change ${item}${booking.quantity > 1 ? "s" : ""}`}>
      <div className="flex flex-col gap-4">
        {/* The plan shows it already, so only screen readers need to hear which seats they have now. */}
        <p role="status" className={missing ? undefined : "sr-only"}>
          {missing ? `${gone || ""}${seatRequest}` : placesOf({ selectedSeats: chosen, item })}
        </p>
        <SeatChoice />
      </div>
    </Option>
  );
};

export default ChangeSeats;
