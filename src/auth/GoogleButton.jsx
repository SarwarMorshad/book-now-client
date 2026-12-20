import Button from "../components/Button";
import { useAuth } from "./AuthContext";

/** `onEnter` gets the person; `onFail` gets the error. */
const GoogleButton = ({ disabled, onEnter, onFail }) => {
  const { logInWithGoogle } = useAuth();
  return (
    <Button
      variant="quiet"
      className="w-full"
      disabled={disabled}
      onClick={() => logInWithGoogle().then(onEnter, onFail)}
    >
      Continue with Google
    </Button>
  );
};

export default GoogleButton;
