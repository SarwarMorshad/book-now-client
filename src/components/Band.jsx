/** The sand-coloured heading strip at the top of a page. */
const Band = ({ title, children }) => (
  <div className="bg-sand">
    <div className="wrap py-12">
      <h1 className="t-h1">{title}</h1>
      <p className="mt-4 max-w-[52ch] text-xl leading-[1.4]">{children}</p>
    </div>
  </div>
);

export default Band;
