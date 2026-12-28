import { Outlet, ScrollRestoration } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import PageFocus from "./PageFocus";

const ICON = { primary: "#dda15e", secondary: "#283618" };
const TOAST = {
  duration: 4000,
  style: { background: "#283618", color: "#fefae0", borderRadius: "8px", fontWeight: 600 },
  success: { iconTheme: ICON },
  error: { duration: 7000, iconTheme: ICON },
};

const RootLayout = () => (
  <>
    <a
      href="#main"
      className="sr-only z-50 bg-forest p-3 font-semibold text-cream focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
    >
      Skip to content
    </a>
    <PageFocus />
    <Outlet />
    <ScrollRestoration />
    <Toaster position="top-center" toastOptions={TOAST} />
  </>
);

export default RootLayout;
