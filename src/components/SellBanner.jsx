import art from "../assets/art/sell.webp";
import PhotoPanel from "./PhotoPanel";

/** The coach photo with words on its calm side. Use `as="h1"` when it opens a page. */
const SellBanner = ({ as: Heading = "h2", title, text, children }) => (
  <PhotoPanel src={art} isLazy={Heading !== "h1"} className="max-[600px]:min-h-[600px]">
    <div className="wrap flex flex-col gap-5 py-10 min-[821px]:my-auto">
      <Heading className="t-h1 max-w-[5.4em]">{title}</Heading>
      <p className="max-w-[26ch] text-2xl font-semibold leading-[1.35]">{text}</p>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  </PhotoPanel>
);

export default SellBanner;
