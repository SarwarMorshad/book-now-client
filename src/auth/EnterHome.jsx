import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import toast from "react-hot-toast";

/** Sends someone who has just been logged in to the home page and says why. */
const EnterHome = ({ message }) => {
  useEffect(() => {
    toast.success(message, { id: "entered" });
  }, [message]);
  return <Navigate to="/" replace />;
};

export default EnterHome;
