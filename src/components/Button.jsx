import { Link } from "react-router-dom";

/** A button, or a link that looks like one when `to` is given. */
const Button = ({ to, variant = "main", small, className = "", ...props }) => {
  const classes = `btn btn-${variant} ${small ? "btn-sm" : ""} ${className}`;
  return to ? (
    <Link to={to} className={classes} {...props} />
  ) : (
    <button type="button" className={classes} {...props} />
  );
};

export default Button;
