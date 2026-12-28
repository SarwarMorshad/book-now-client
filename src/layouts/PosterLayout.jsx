import Footer from "./Footer";
import Header from "./Header";

/** Pages that open with a photo across the whole width. */
const PosterLayout = ({ poster, children }) => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
      <div className={`flex flex-col ${children ? "" : "flex-1"}`}>{poster}</div>
      {children}
    </main>
    <Footer />
  </div>
);

export default PosterLayout;
