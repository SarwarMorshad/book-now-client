import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

const FIRST_PAGE = { vendor: "/dashboard/vendor/requests", admin: "/dashboard/admin/tickets" };

const DashboardHome = () => {
  const { user } = useAuth();
  return <Navigate to={FIRST_PAGE[user.role] ?? "/my-bookings"} replace />;
};

export default DashboardHome;
