import { Navigate, useLocation } from "react-router-dom";

/** Sends an old address to its new one, keeping anything after the question mark. */
const Moved = ({ to }) => {
  const { search } = useLocation();
  return <Navigate to={{ pathname: to, search }} replace />;
};

export default Moved;
