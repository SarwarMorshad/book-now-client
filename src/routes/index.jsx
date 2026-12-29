import { createBrowserRouter } from "react-router-dom";
import RequireAuth from "../auth/RequireAuth";
import Loading from "../components/Loading";
import RootLayout from "../layouts/RootLayout";
import SiteLayout from "../layouts/SiteLayout";
import Home from "../pages/public/Home";
import NotFound from "../pages/public/NotFound";
import DashboardHome from "./DashboardHome";
import Moved from "./Moved";
import PageError from "./PageError";

/** Loads a page's code only when someone opens it. */
const page = (load) => ({ lazy: async () => ({ Component: (await load()).default }) });

/** Addresses from the old site, so saved links keep working. */
const MOVED = {
  "all-tickets": "/tickets",
  schedule: "/timetable",
  "track-booking": "/track",
  faq: "/help",
  contact: "/help",
  support: "/help",
  insurance: "/help",
  offers: "/tickets",
  "payment-cancelled": "/my-bookings",
  "dashboard/user/my-bookings": "/my-bookings",
  "dashboard/user/transactions": "/payments",
  "dashboard/user/profile": "/profile",
  "dashboard/vendor/profile": "/profile",
  "dashboard/admin/profile": "/profile",
  "dashboard/vendor/add-ticket": "/dashboard/vendor/tickets/new",
  "dashboard/vendor/my-tickets": "/dashboard/vendor/tickets",
  "dashboard/vendor/booking-requests": "/dashboard/vendor/bookings",
  "dashboard/vendor/requests": "/dashboard/vendor/bookings",
  "dashboard/vendor/revenue": "/dashboard/vendor/sales",
  "dashboard/admin/manage-tickets": "/dashboard/admin/tickets",
  "dashboard/admin/manage-users": "/dashboard/admin/people",
  "dashboard/admin/all-bookings": "/dashboard/admin/bookings",
};

const dashboardLayout = page(() => import("../layouts/DashboardLayout"));

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <PageError />,
    HydrateFallback: Loading,
    children: [
      { index: true, element: <Home /> },
      { path: "about", ...page(() => import("../pages/public/About")) },
      { path: "login", ...page(() => import("../pages/auth/Login")) },
      { path: "register", ...page(() => import("../pages/auth/Register")) },
      { path: "check-email", ...page(() => import("../pages/auth/CheckEmail")) },
      { path: "auth/action", ...page(() => import("../pages/auth/EmailLink")) },
      { path: "forgot-password", ...page(() => import("../pages/auth/ForgotPassword")) },

      {
        element: <SiteLayout />,
        children: [
          { path: "tickets", ...page(() => import("../pages/public/Tickets")) },
          { path: "tickets/:ticketId", ...page(() => import("../pages/public/Trip")) },
          { path: "tickets/:ticketId/back", ...page(() => import("../pages/public/TripBack")) },
          { path: "timetable", ...page(() => import("../pages/public/Timetable")) },
          { path: "track", ...page(() => import("../pages/public/Track")) },
          { path: "sell", ...page(() => import("../pages/public/Sell")) },
          { path: "help", ...page(() => import("../pages/public/Help")) },
          { path: "terms", ...page(() => import("../pages/public/Terms")) },
          { path: "privacy", ...page(() => import("../pages/public/Privacy")) },
          { path: "refunds", ...page(() => import("../pages/public/Refunds")) },
          {
            element: <RequireAuth />,
            children: [
              { path: "tickets/:ticketId/book", ...page(() => import("../pages/account/Passengers")) },
              { path: "my-bookings", ...page(() => import("../pages/account/MyBookings")) },
              { path: "my-bookings/:bookingId/pay", ...page(() => import("../pages/account/Pay")) },
              { path: "my-bookings/:bookingId/ticket", ...page(() => import("../pages/account/PaidTicket")) },
              {
                path: "my-bookings/:bookingId/manage",
                ...page(() => import("../pages/account/manage/ManageBooking")),
                children: [
                  { index: true, ...page(() => import("../pages/account/manage/Menu")) },
                  { path: "date", ...page(() => import("../pages/account/manage/ChangeDate")) },
                  { path: "class", ...page(() => import("../pages/account/manage/ChangeClass")) },
                  { path: "seats", ...page(() => import("../pages/account/manage/ChangeSeats")) },
                  { path: "boarding", ...page(() => import("../pages/account/manage/ChangeBoarding")) },
                  { path: "names", ...page(() => import("../pages/account/manage/ChangeNames")) },
                  { path: "phone", ...page(() => import("../pages/account/manage/ChangePhone")) },
                  { path: "cancel", ...page(() => import("../pages/account/manage/CancelTicket")) },
                ],
              },
              {
                path: "my-bookings/:bookingId/manage/pay",
                ...page(() => import("../pages/account/manage/PayForChange")),
              },
              { path: "payments", ...page(() => import("../pages/account/Payments")) },
              { path: "profile", ...page(() => import("../pages/account/Profile")) },
            ],
          },
        ],
      },

      { path: "dashboard", element: <RequireAuth />, children: [{ index: true, element: <DashboardHome /> }] },
      {
        path: "dashboard/vendor",
        element: <RequireAuth role="vendor" />,
        children: [
          {
            ...dashboardLayout,
            children: [
              { path: "bookings", ...page(() => import("../pages/vendor/Bookings")) },
              { path: "check", ...page(() => import("../pages/vendor/CheckTickets")) },
              { path: "tickets", ...page(() => import("../pages/vendor/MyTickets")) },
              { path: "tickets/new", ...page(() => import("../pages/vendor/NewTicket")) },
              { path: "tickets/regular", ...page(() => import("../pages/vendor/RegularTrips")) },
              { path: "tickets/regular/:regularId", ...page(() => import("../pages/vendor/RegularTrip")) },
              { path: "tickets/regular/:regularId/edit", ...page(() => import("../pages/vendor/EditRegularTrip")) },
              { path: "tickets/:ticketId", ...page(() => import("../pages/vendor/EditTicket")) },
              { path: "sales", ...page(() => import("../pages/vendor/Sales")) },
            ],
          },
        ],
      },
      {
        path: "dashboard/admin",
        element: <RequireAuth role="admin" />,
        children: [
          {
            ...dashboardLayout,
            children: [
              { path: "tickets", ...page(() => import("../pages/admin/Tickets")) },
              { path: "tickets/regular/:regularId", ...page(() => import("../pages/admin/RegularTrip")) },
              { path: "people", ...page(() => import("../pages/admin/People")) },
              { path: "bookings", ...page(() => import("../pages/admin/Bookings")) },
            ],
          },
        ],
      },

      ...Object.entries(MOVED).map(([path, to]) => ({ path, element: <Moved to={to} /> })),
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;
