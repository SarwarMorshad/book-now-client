import { NavLink } from "react-router-dom";

const TABS = [
  ["/dashboard/vendor/tickets", "Single trips"],
  ["/dashboard/vendor/tickets/regular", "Regular trips"],
];

/** The two lists under "My tickets". */
const TripTabs = () => (
  <nav aria-label="Kind of trip" className="mb-5 flex flex-wrap gap-x-7 gap-y-1 border-b-2 border-line">
    {TABS.map(([to, name]) => (
      <NavLink
        key={to}
        to={to}
        end
        className={({ isActive }) =>
          `-mb-0.5 border-b-4 py-3 font-semibold hover:underline ${isActive ? "border-copper" : "border-transparent"}`
        }
      >
        {name}
      </NavLink>
    ))}
  </nav>
);

export default TripTabs;
