/** Pieces of the name and email worth looking for. Very short ones turn up in ordinary words. */
const personalParts = ({ name = "", email = "" }) =>
  [...name.split(/\s+/), ...email.split("@")[0].split(/[^\p{L}\p{M}\p{N}]+/u)]
    .map((part) => part.toLowerCase())
    .filter((part) => part.length > 3);

const RULES = [
  { label: "8 or more characters", problem: "Use at least 8 characters.", test: (password) => password.length >= 8 },
  { label: "A letter", problem: "Add a letter.", test: (password) => /\p{L}/u.test(password) },
  { label: "A number", problem: "Add a number.", test: (password) => /\p{N}/u.test(password) },
  {
    label: "Not your name or email",
    problem: "Leave your name and email out of the password.",
    test: (password, person) => !personalParts(person).some((part) => password.toLowerCase().includes(part)),
  },
];

/** Every rule, with whether this password meets it. Nothing is met until something is typed. */
export const checkPassword = (password, person) =>
  RULES.map(({ label, problem, test }) => ({ label, problem, met: password !== "" && test(password, person) }));

/** What to fix first, or true when the password is fine. For react-hook-form's `validate`. */
export const passwordProblem = (password, person) =>
  checkPassword(password, person).find(({ met }) => !met)?.problem ?? true;
