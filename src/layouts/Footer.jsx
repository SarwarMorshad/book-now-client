import { Fragment } from "react";
import { Link } from "react-router-dom";
import { TbArrowUp } from "react-icons/tb";
import { focusMain } from "../utils/focus";
import { MODES } from "../utils/modes";
import Brand from "./Brand";

const GROUPS = [
  ["Travel", Object.entries(MODES).map(([mode, { label }]) => [`/tickets?by=${mode}`, label])],
  [
    "Plan",
    [
      ["/tickets", "All tickets"],
      ["/timetable", "Timetable"],
      ["/track", "Track a booking"],
      ["/my-bookings", "My bookings"],
    ],
  ],
  [
    "More",
    [
      ["/help", "Help"],
      ["/about", "About"],
      ["/sell", "Sell tickets"],
    ],
  ],
];

const LEGAL = [
  ["/terms", "Terms"],
  ["/privacy", "Privacy"],
  ["/refunds", "Refunds"],
];

/** The line where a ticket tears, with a round notch at each end and every way to travel along it. */
const Route = () => (
  <div aria-hidden className="footer-tear">
    <div className="wrap flex items-center gap-4 text-sand max-[480px]:gap-2.5">
      {Object.keys(MODES).map((mode) => {
        const { Icon } = MODES[mode];
        return (
          <Fragment key={mode}>
            <span className="flex-1 border-t-2 border-dashed border-edge" />
            <Icon size={26} strokeWidth={1.5} className="shrink-0" />
          </Fragment>
        );
      })}
      <span className="flex-1 border-t-2 border-dashed border-edge" />
    </div>
  </div>
);

const toTop = () => {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
  focusMain();
};

/** Shaped like a ticket: links on the main part, the small print on the stub. */
const Footer = () => (
  <footer className="on-dark no-print mt-auto bg-forest text-cream">
    <div className="wrap flex flex-wrap justify-between gap-x-16 gap-y-10 pb-12 pt-14 max-[480px]:pt-10">
      <div className="flex flex-[1_1_320px] flex-col items-start gap-5">
        <Brand />
        <p className="t-h1 max-w-[9em]">See you on the way.</p>
      </div>
      <div className="grid flex-[1_1_480px] grid-cols-3 gap-x-8 gap-y-8 max-[560px]:grid-cols-2">
        {GROUPS.map(([title, links]) => (
          <nav key={title} aria-label={title}>
            <h2 className="pb-1 font-display text-xl text-sand">{title}</h2>
            <ul>
              {links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className="inline-block py-2 underline-offset-4 hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </div>
    <Route />
    <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pb-5 pt-4">
      <p className="t-small">© {new Date().getFullYear()} Book Now. Card payments by Stripe.</p>
      <nav aria-label="Legal" className="flex flex-wrap gap-x-6">
        {LEGAL.map(([to, label]) => (
          <Link key={to} to={to} className="inline-block py-2.5 underline-offset-4 hover:underline">
            {label}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        onClick={toTop}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold underline-offset-4 hover:underline"
      >
        Back to top
        <TbArrowUp size={20} aria-hidden className="text-sand" />
      </button>
    </div>
  </footer>
);

export default Footer;
