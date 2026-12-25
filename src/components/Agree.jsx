import { Link } from "react-router-dom";

/** The small print next to a button that agrees to something. */
const Agree = ({ children }) => <p className="t-small text-mute">{children}</p>;

/** Opens in a new tab, so nothing typed into the form is lost. */
const To = ({ to, children }) => (
  <Link to={to} target="_blank" className="link">
    {children}
  </Link>
);
Agree.To = To;

export default Agree;
