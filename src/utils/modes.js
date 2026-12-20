import { TbBus, TbPlane, TbShip, TbTrain } from "react-icons/tb";

/** Ways to travel, as the server names them. */
export const MODES = {
  bus: { label: "Bus", Icon: TbBus },
  train: { label: "Train", Icon: TbTrain },
  launch: { label: "Launch", Icon: TbShip },
  plane: { label: "Plane", Icon: TbPlane },
};
