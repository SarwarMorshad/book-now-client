import { NavLink } from "react-router-dom";
import Title from "../components/Title";

const TABS = [
  ["/my-bookings", "Bookings"],
  ["/payments", "Payments"],
  ["/profile", "Profile"],
];

const AccountLayout = ({ title, children }) => (
  <div className="page">
    <Title>{title}</Title>
    <h1 className="t-h1">{title}</h1>
    <nav aria-label="Your account" className="flex flex-wrap gap-x-7 gap-y-1 border-b-2 border-line">
      {TABS.map(([to, label]) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `-mb-0.5 border-b-4 py-3 font-semibold hover:underline ${isActive ? "border-copper" : "border-transparent"}`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
    {children}
  </div>
);

export default AccountLayout;
