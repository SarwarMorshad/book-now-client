import { longDay } from "./format";
import { routeOf, today } from "./trips";

/** Monday is 1 and Sunday is 7. */
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const inWords = (words) => [words.slice(0, -1).join(", "), words.at(-1)].filter(Boolean).join(" and ");

/** The days a trip runs: "every day", "Monday to Friday" or "Friday and Sunday". */
export const weekdaysText = (days) => {
  if (days.length === 7) return "every day";
  const names = days.map((day) => WEEKDAYS[day - 1]);
  const inARow = days.at(-1) - days[0] === days.length - 1;
  return inARow && days.length > 2 ? `${names[0]} to ${names.at(-1)}` : inWords(names);
};
/** For a list, where a regular trip shows only its next day. */
export const otherDaysText = (days) =>
  days.length === 7 ? "Runs every day" : `Also on other days, ${weekdaysText(days)}`;
export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** "4 January", with the year when it is far away. */
const dayText = (day) => {
  const isFar = Math.abs(Date.parse(day) - Date.now()) > 300 * 86400000;
  const options = { day: "numeric", month: "long", timeZone: "UTC", ...(isFar && { year: "numeric" }) };
  return new Date(day).toLocaleDateString("en-GB", options);
};

/** "4 January to 30 June", "From 4 January", or "No last day" once it runs. */
export const periodText = ({ firstDay, lastDay }) => {
  if (lastDay) return `${dayText(firstDay)} to ${dayText(lastDay)}`;
  return firstDay > today() ? `From ${dayText(firstDay)}` : "No last day";
};

/** "Monday to Friday at 08:00" */
export const runsText = ({ days, departureTime }) => `${capital(weekdaysText(days))} at ${departureTime}`;

/** The first day it runs from now on, "2027-01-04". Empty when it never does. */
export const firstRun = ({ days, firstDay, lastDay }) => {
  if (!firstDay) return "";
  const start = Date.parse(firstDay > today() ? firstDay : today());
  const next = Array.from({ length: 7 }, (_, i) => new Date(start + i * 86400000)).find((day) =>
    days.includes(day.getUTCDay() || 7),
  );
  const day = next?.toISOString().slice(0, 10) ?? "";
  return lastDay && day > lastDay ? "" : day;
};

const placesText = (points) => points.map(({ place, time }) => `${place} ${time}`).join(", ") || "none";

/** What an admin still has to check on a regular trip that is on sale, one line for each. */
export const waitingChanges = ({ change, ...now }) => {
  if (!change) return [];
  const lines = [
    [routeOf(change), routeOf(now), (to, from) => `New route ${to}, was ${from}`],
    [weekdaysText(change.days), weekdaysText(now.days), (to, from) => `Now ${to}, was ${from}`],
    [change.departureTime, now.departureTime, (to, from) => `New time ${to}, was ${from}`],
    [change.arrivalTime, now.arrivalTime, (to, from) => `Arrives ${to}, was ${from}`],
    [change.arrivalDays, now.arrivalDays, () => "Arrives on another day"],
    [placesText(change.boardingPoints), placesText(now.boardingPoints), (to) => `New boarding places: ${to}`],
  ];
  return lines.filter(([to, from]) => to !== from).map(([to, from, say]) => say(to, from));
};

/** The day of one of its trips. It says the time when that is not the usual one, as on days booked before a change. */
export const dayName = (day, { departureTime }) =>
  day.departureTime === departureTime
    ? longDay(day.departureDate)
    : `${longDay(day.departureDate)}, still at ${day.departureTime}`;
