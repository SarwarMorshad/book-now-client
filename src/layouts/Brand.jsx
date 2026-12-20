import { Link } from "react-router-dom";

/** Two ticket stubs, about to be torn apart, that make a B. */
const Mark = () => (
  <svg viewBox="0 0 48 48" aria-hidden className="brand-mark size-9 shrink-0 fill-current max-[400px]:size-8">
    <path
      fillRule="evenodd"
      d="M8 3h17.5a9.75 9.75 0 0 1 9.6 11.5c-.6 3.3-2.7 5.6-5.1 7.2a2.8 2.8 0 0 0 1.2 5c6.4.2 11.3 3.9 11.3 9.3 0 5.3-4.5 9-10.5 9H8a3 3 0 0 1-3-3V28.5a4.5 4.5 0 0 0 0-9V6a3 3 0 0 1 3-3ZM13.5 22.5a1.5 1.5 0 0 0 0 3h2.5a1.5 1.5 0 0 0 0-3Zm8 0a1.5 1.5 0 0 0 0 3H24a1.5 1.5 0 0 0 0-3Z"
    />
  </svg>
);

const Brand = () => (
  <Link
    to="/"
    className="inline-flex items-center gap-2 whitespace-nowrap font-display text-[29px] leading-none tracking-[-0.02em] no-underline hover:underline max-[400px]:text-[25px] max-[359px]:text-[22px]"
  >
    <Mark />
    Book Now
  </Link>
);

export default Brand;
