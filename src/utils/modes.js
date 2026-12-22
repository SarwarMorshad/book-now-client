import { TbBus, TbPlane, TbShip, TbTrain } from "react-icons/tb";

/** Ways to travel, as the server names them. */
export const MODES = {
  bus: { label: "Bus", Icon: TbBus, number: "Coach number", board: "Counters where people get on" },
  train: { label: "Train", Icon: TbTrain, number: "Train name and number", board: "Station" },
  launch: { label: "Launch", Icon: TbShip, number: "Launch name", board: "Launch terminal" },
  plane: { label: "Plane", Icon: TbPlane, number: "Flight number", board: "Airport and check-in time" },
};
