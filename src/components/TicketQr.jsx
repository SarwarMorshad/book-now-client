import { useMemo } from "react";
import encodeQR from "qr";

// The empty edge a camera needs around a QR code.
const EDGE = 4;

/** The code a vendor scans. It opens the page that checks tickets, so an ordinary phone camera works too. */
const TicketQr = ({ code }) => {
  const { path, size } = useMemo(() => {
    const dots = encodeQR(`${window.location.origin}/dashboard/vendor/check?ticket=${code}`, "raw", {
      ecc: "medium",
      border: EDGE,
    });
    const draw = (row, y) => row.map((isDark, x) => (isDark ? `M${x} ${y}h1v1h-1z` : "")).join("");
    return { path: dots.map(draw).join(""), size: dots.length };
  }, [code]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="QR code of this ticket"
      shapeRendering="crispEdges"
      className="block w-full rounded-control bg-white"
    >
      <path d={path} fill="#000" />
    </svg>
  );
};

export default TicketQr;
