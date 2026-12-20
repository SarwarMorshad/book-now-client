import { Link, NavLink, useLocation } from "react-router-dom";
import { TbTicket } from "react-icons/tb";
import { useAuth } from "../auth/AuthContext";
import Button from "../components/Button";
import { MODES } from "../utils/modes";
import Brand from "./Brand";

const TAB = "inline-flex items-center gap-2 whitespace-nowrap border-b-[3px] py-[11px] font-semibold hover:underline";
const tab = (active) => `${TAB} ${active ? "border-sand" : "border-transparent"}`;

const accountLink = (user) => {
  if (!user) return ["/login", "Log in"];
  return user.role === "user" ? ["/profile", "Profile"] : ["/dashboard", "Dashboard"];
};

/** One link for each way to travel. The address says which one is open. */
const ModeLinks = () => {
  const { pathname, search } = useLocation();
  const open = pathname === "/tickets" ? new URLSearchParams(search).get("by") : null;
  return (
    <nav
      aria-label="Ways to travel"
      className="mr-auto flex gap-x-7 max-[1000px]:order-last max-[1000px]:mr-0 max-[1000px]:w-full max-[480px]:justify-between max-[480px]:gap-x-2"
    >
      {Object.keys(MODES).map((mode) => {
        const { label, Icon } = MODES[mode];
        return (
          <Link
            key={mode}
            to={`/tickets?by=${mode}`}
            aria-current={open === mode ? "page" : undefined}
            className={`${tab(open === mode)} max-[480px]:gap-1.5`}
          >
            <Icon size={22} aria-hidden className="text-sand max-[359px]:hidden" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
};

const Header = () => {
  const { user, loading } = useAuth();
  const [to, label] = accountLink(user);

  return (
    <header className="on-dark no-print bg-forest text-cream">
      <div className="wrap flex flex-wrap items-center gap-x-10 gap-y-1 py-3 max-[480px]:gap-x-2">
        <Brand />
        <ModeLinks />
        <div className="flex items-center gap-x-6 max-[1000px]:ml-auto max-[480px]:gap-x-1">
          <NavLink to="/my-bookings" className={({ isActive }) => `${tab(isActive)} max-[480px]:px-2.5`}>
            <TbTicket size={24} aria-hidden className="text-sand min-[481px]:hidden" />
            <span className="max-[480px]:sr-only">My bookings</span>
          </NavLink>
          <NavLink to="/help" className={({ isActive }) => `${tab(isActive)} max-[480px]:hidden`}>
            Help
          </NavLink>
          {/* Hidden, not removed, while we find out who this is, so the header does not jump. */}
          <Button to={to} variant="light" small className={loading ? "invisible" : ""}>
            {label}
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
