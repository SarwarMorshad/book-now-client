import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TbCreditCard, TbLayoutDashboard, TbLogout, TbTicket, TbUser } from "react-icons/tb";
import { useAuth } from "../auth/AuthContext";
import { useLeave } from "../auth/useLeave";

const DASHBOARD = { to: "/dashboard", label: "Dashboard", Icon: TbLayoutDashboard };
const BOOKINGS = { to: "/my-bookings", label: "My bookings", Icon: TbTicket };
const PAYMENTS = { to: "/payments", label: "Payments", Icon: TbCreditCard };
const PROFILE = { to: "/profile", label: "Profile", Icon: TbUser };
const TRAVELLER_LINKS = [BOOKINGS, PAYMENTS, PROFILE];
// No Payments here: it lists what they bought, and a vendor would expect their sales.
const STAFF_LINKS = [DASHBOARD, BOOKINGS, PROFILE];
const ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left font-semibold hover:bg-panel hover:underline";

/** The person's photo, or the first letter of their name when there is none or it does not load. */
const Avatar = ({ user }) => {
  const [broken, setBroken] = useState("");
  const shape = "size-11 rounded-full border-2 border-sand";
  if (user.photoURL && user.photoURL !== broken) {
    return (
      <img
        src={user.photoURL}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setBroken(user.photoURL)}
        className={`${shape} object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`${shape} flex items-center justify-center bg-cream text-xl font-semibold text-forest`}
    >
      {[...user.name.trim()][0]?.toUpperCase()}
    </span>
  );
};

const ProfileMenu = () => {
  const { user } = useAuth();
  const leave = useLeave();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const button = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onOutside = ({ target }) => {
      if (!box.current.contains(target)) setOpen(false);
    };
    const onKey = ({ key }) => {
      if (key !== "Escape") return;
      setOpen(false);
      button.current.focus();
    };
    // focusin closes it when someone moves on with the Tab key.
    const events = [
      ["pointerdown", onOutside],
      ["focusin", onOutside],
      ["keydown", onKey],
    ];
    events.forEach(([name, run]) => document.addEventListener(name, run));
    return () => events.forEach(([name, run]) => document.removeEventListener(name, run));
  }, [open]);

  const links = user.role === "user" ? TRAVELLER_LINKS : STAFF_LINKS;

  return (
    <div ref={box} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="profile-menu"
        aria-label="Your account"
        onClick={() => setOpen(!open)}
        className="block cursor-pointer rounded-full"
      >
        <Avatar user={user} />
      </button>
      <div
        id="profile-menu"
        hidden={!open}
        className="on-light absolute right-0 top-full z-20 mt-2 w-64 rounded-panel border-2 border-edge bg-cream p-2 text-forest"
      >
        <div className="mb-2 border-b-2 border-dashed border-line px-3 pb-3 pt-2">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="t-small truncate text-mute">{user.email}</p>
        </div>
        {links.map((link) => (
          <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className={ITEM}>
            <link.Icon size={22} aria-hidden className="text-olive" />
            {link.label}
          </Link>
        ))}
        <button type="button" onClick={leave} className={`${ITEM} cursor-pointer`}>
          <TbLogout size={22} aria-hidden className="text-olive" />
          Log out
        </button>
      </div>
    </div>
  );
};

export default ProfileMenu;
