import art from "../assets/art/sell.jpg";

/** The bus owner picture with words on its plain side. Use `as="h1"` when it opens a page. */
const SellBanner = ({ as: Heading = "h2", title, text, children }) => (
  <section className="on-dark sell-banner">
    <div className="wrap relative z-[1] flex flex-col justify-center gap-5 py-12">
      <Heading className={`${Heading === "h1" ? "t-hero" : "t-h1"} max-w-[5.4em]`}>{title}</Heading>
      <p className="max-w-[26ch] text-2xl font-semibold leading-[1.35]">{text}</p>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
    <img
      src={art}
      alt=""
      loading={Heading === "h1" ? "eager" : "lazy"}
      className="art sell-art"
    />
  </section>
);

export default SellBanner;
