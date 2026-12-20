import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

/** Logs out and goes to the home page. */
export const useLeave = () => {
  const { logOut } = useAuth();
  const navigate = useNavigate();
  return async () => {
    await logOut();
    navigate("/");
  };
};
