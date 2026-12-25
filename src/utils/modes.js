import { TbBus, TbPlane, TbShip, TbTrain } from "react-icons/tb";

/** Ways to travel, as the server names them. */
export const MODES = {
  bus: { label: "Bus", Icon: TbBus, number: "Bus number", board: "Bus stations or stops" },
  train: { label: "Train", Icon: TbTrain, number: "Train name and number", board: "Station" },
  ferry: { label: "Ferry", Icon: TbShip, number: "Ferry name", board: "Ferry port" },
  plane: { label: "Plane", Icon: TbPlane, number: "Flight number", board: "Airport and check-in time" },
};
