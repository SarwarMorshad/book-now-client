/** Stripe charges in US dollars, so prices are shown in dollars. Change both together. */
export const money = (amount) => {
  const value = Number(amount) || 0;
  const cents = Number.isInteger(value) ? 0 : 2;
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents,
    maximumFractionDigits: cents,
  });
};

const date = (value, options) => {
  const day = new Date(value);
  return Number.isNaN(day.getTime()) ? "" : day.toLocaleDateString("en-GB", options);
};

// A departure date is a calendar day stored as midnight UTC.
export const shortDay = (value) =>
  date(value, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(",", "");
export const longDay = (value) =>
  date(value, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).replace(",", "");

/** For moments such as "paid on", in the reader's own time zone. */
export const onDate = (value) => date(value, { day: "numeric", month: "short", year: "numeric" });

/** "25 Dec at 03:00", in Bangladesh, where people board. */
export const boardedOn = (value) => {
  const timeZone = "Asia/Dhaka";
  const time = new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone });
  return `${date(value, { day: "numeric", month: "short", timeZone })} at ${time}`;
};

export const count = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
