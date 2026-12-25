import Footer from "./Footer";
import Header from "./Header";

/** Pages that open with a photo across the whole width. */
const PosterLayout = ({ poster, children }) => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <div className={`flex flex-col ${children ? "" : "flex-1"}`}>{poster}</div>
    {children}
    <Footer />
  </div>
);

export default PosterLayout;
