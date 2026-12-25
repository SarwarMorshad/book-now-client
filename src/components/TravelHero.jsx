import bus from "../assets/art/travel-bus.webp";
import ferry from "../assets/art/travel-ferry.webp";
import plane from "../assets/art/travel-plane.webp";
import train from "../assets/art/travel-train.webp";
import lake from "../assets/art/hero-lake.webp";
import PhotoPanel from "./PhotoPanel";

const PHOTOS = { bus, train, ferry, plane };

/** The photo at the top of the ticket pages: one for each way to travel, and a view when all are shown. */
const TravelHero = ({ by, title, children }) => (
  <PhotoPanel src={PHOTOS[by] ?? lake} className="is-low">
    <div className="wrap pt-6 min-[821px]:my-auto min-[821px]:pb-20 min-[821px]:pt-8">
      <h1 className={`t-h1 break-words min-[821px]:max-w-[11em] ${title.length > 24 ? "max-[820px]:text-[28px]" : ""}`}>
        {title}
      </h1>
      <p className="mt-2 min-h-[28px] text-xl font-semibold leading-[1.4]">{children}</p>
    </div>
  </PhotoPanel>
);

export default TravelHero;
