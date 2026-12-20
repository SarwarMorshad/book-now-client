import { NavLink } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/Button";
import Brand from "./Brand";

const LINKS = [
  ["/tickets", "Tickets"],
  ["/my-bookings", "My bookings"],
  ["/help", "Help"],
];

const accountLink = (user) => {
  if (!user) return ["/login", "Log in"];
  return user.role === "user" ? ["/profile", "Profile"] : ["/dashboard", "Dashboard"];
};

const Header = () => {
  const { user, loading } = useAuth();
  const [to, label] = accountLink(user);

  return (
    <header className="no-print">
      <div className="wrap flex flex-wrap items-center gap-x-10 gap-y-2 py-3.5">
        <Brand />
        <nav aria-label="Main" className="mr-auto flex gap-x-7 max-[820px]:order-3 max-[820px]:mr-0 max-[820px]:w-full">
          {LINKS.map(([path, name]) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `border-b-[3px] py-[11px] font-semibold hover:underline ${isActive ? "border-forest" : "border-transparent"}`
              }
            >
              {name}
            </NavLink>
          ))}
        </nav>
        {/* Hidden, not removed, while we find out who this is, so the header does not jump. */}
        <Button
          to={to}
          variant="quiet"
          className={`!border-forest max-[820px]:ml-auto ${loading ? "invisible" : ""}`}
        >
          {label}
        </Button>
      </div>
    </header>
  );
};

export default Header;
