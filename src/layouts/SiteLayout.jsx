import { Outlet } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

const SiteLayout = () => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main id="main" tabIndex={-1} className="outline-none">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default SiteLayout;
