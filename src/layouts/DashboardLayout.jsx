import { NavLink, Outlet } from "react-router-dom";
import { TbLogout } from "react-icons/tb";
import { useAuth } from "../auth/AuthContext";
import { useLeave } from "../auth/useLeave";
import Brand from "./Brand";

const LINKS = {
  vendor: [
    ["bookings", "Bookings"],
    ["check", "Check tickets"],
    ["tickets", "My tickets"],
    ["sales", "Sales"],
  ],
  admin: [
    ["tickets", "Tickets"],
    ["people", "People"],
    ["bookings", "Bookings"],
  ],
};

const DashboardLayout = () => {
  const { user } = useAuth();
  const leave = useLeave();
  return (
    <div className="flex min-h-screen flex-wrap max-[820px]:content-start">
      <nav aria-label="Dashboard" className="on-dark flex-[1_0_200px] bg-forest text-cream">
        <div className="flex flex-col gap-5 px-5 py-7 max-[820px]:flex-row max-[820px]:flex-wrap max-[820px]:items-center max-[820px]:gap-2 max-[820px]:p-4 min-[821px]:sticky min-[821px]:top-0 min-[821px]:min-h-screen">
          <div className="px-3">
            <Brand />
          </div>
          <div className="flex flex-col gap-1 max-[820px]:order-last max-[820px]:w-full max-[820px]:flex-row max-[820px]:flex-wrap">
            {LINKS[user.role].map(([path, label]) => (
              <NavLink
                key={path}
                to={`/dashboard/${user.role}/${path}`}
                className={({ isActive }) =>
                  `rounded-control px-3 py-[11px] font-semibold hover:underline max-[420px]:px-2 max-[420px]:text-[15px] ${isActive ? "bg-sand text-forest" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </div>
          <button
            type="button"
            onClick={leave}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control px-3 font-semibold hover:underline min-[821px]:mt-auto max-[820px]:ml-auto"
          >
            <TbLogout size={22} aria-hidden className="text-sand" />
            Log out
          </button>
        </div>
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
