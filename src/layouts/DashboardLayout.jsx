import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Brand from "./Brand";

const LINKS = {
  vendor: [
    ["requests", "Requests"],
    ["tickets", "My tickets"],
    ["sales", "Sales"],
    ["profile", "Profile"],
  ],
  admin: [
    ["tickets", "Tickets"],
    ["people", "People"],
    ["bookings", "Bookings"],
    ["profile", "Profile"],
  ],
};

const DashboardLayout = () => {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen flex-wrap">
      <nav
        aria-label="Dashboard"
        className="on-dark flex flex-[1_0_200px] flex-col gap-1 bg-forest px-5 py-7 text-cream max-[820px]:flex-row max-[820px]:flex-wrap max-[820px]:p-4"
      >
        <div className="px-3 pb-5 max-[820px]:w-full max-[820px]:pb-2">
          <Brand />
        </div>
        {LINKS[user.role].map(([path, label]) => (
          <NavLink
            key={path}
            to={`/dashboard/${user.role}/${path}`}
            className={({ isActive }) =>
              `rounded-control px-3 py-[11px] font-semibold hover:underline ${isActive ? "bg-sand text-forest" : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <main
        id="main"
        tabIndex={-1}
        className="min-w-0 flex-[999_1_560px] outline-none max-[820px]:basis-full"
        style={{ padding: "clamp(24px, 3vw, 40px) clamp(16px, 3vw, 40px)" }}
      >
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
