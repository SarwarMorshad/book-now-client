import { createContext, useContext } from "react";

export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/** Where someone starts after logging in. */
export const homeFor = (user) => (user?.role === "user" ? "/my-bookings" : "/dashboard");
