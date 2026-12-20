import { Link } from "react-router-dom";
import Brand from "./Brand";

const LINKS = [
  ["/tickets", "All tickets"],
  ["/timetable", "Timetable"],
  ["/track", "Track a booking"],
  ["/sell", "Sell tickets"],
  ["/help", "Help"],
  ["/about", "About"],
];

const Footer = () => (
  <footer className="on-dark no-print mt-auto bg-forest text-cream">
    <div className="wrap flex flex-wrap items-start gap-x-12 gap-y-6 py-10">
      <div className="flex flex-[1_1_260px] flex-col items-start gap-3">
        <Brand />
        <p className="max-w-[34ch]">Bus, train, launch and plane tickets from vendors across Bangladesh.</p>
      </div>
      <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-1">
        {LINKS.map(([to, label]) => (
          <Link key={to} to={to} className="py-2.5 underline underline-offset-[3px]">
            {label}
          </Link>
        ))}
      </nav>
    </div>
  </footer>
);

export default Footer;
