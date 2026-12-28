import { useChange } from "../../../hooks/useChange";
import BoardingCards from "./BoardingCards";
import Option from "./Option";

const ChangeBoarding = () => (
  <Option title="Change where you board" isPossible={useChange().points.length > 1}>
    <BoardingCards />
  </Option>
);

export default ChangeBoarding;
