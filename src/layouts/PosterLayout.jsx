import Footer from "./Footer";
import Header from "./Header";

/** Pages that open on sand, with the header sitting on the picture. */
const PosterLayout = ({ poster, children }) => (
  <div className="flex min-h-screen flex-col">
    <div className={`flex flex-col overflow-hidden bg-sand ${children ? "" : "flex-1"}`}>
      <Header />
      {poster}
    </div>
    {children}
    <Footer />
  </div>
);

export default PosterLayout;
