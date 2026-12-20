/** Pieces of the name and email worth looking for. Very short ones turn up in ordinary words. */
const personalParts = ({ name = "", email = "" }) =>
  [...name.split(/\s+/), ...email.split("@")[0].split(/[^\p{L}\p{M}\p{N}]+/u)]
    .map((part) => part.toLowerCase())
    .filter((part) => part.length > 3);

const RULES = [
  { label: "8 or more characters", problem: "Use at least 8 characters.", test: (password) => password.length >= 8 },
  { label: "An uppercase letter", problem: "Add an uppercase letter.", test: (password) => /\p{Lu}/u.test(password) },
  { label: "A lowercase letter", problem: "Add a lowercase letter.", test: (password) => /\p{Ll}/u.test(password) },
  { label: "A number", problem: "Add a number.", test: (password) => /\p{N}/u.test(password) },
  {
    label: "A special character",
    problem: "Add a special character, like ! or #.",
    test: (password) => /[^\p{L}\p{M}\p{N}\s]/u.test(password),
  },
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

const COMMON = /password|passwd|qwerty|asdfgh|zxcvbn|welcome|letmein|admin|login|iloveyou|bangladesh|dhaka|booknow/g;
const LOOKALIKES = { "@": "a", 4: "a", 3: "e", 1: "i", "!": "i", 0: "o", $: "s", 5: "s", 7: "t" };

/** How many characters are hard to guess: common words, runs like 1234 and repeats like aaa count as one. */
const hardLength = (password) => {
  const lower = password.toLowerCase();
  const plain = [...lower].map((letter) => LOOKALIKES[letter] ?? letter).join("");
  const inCommonWord = new Set();
  for (const text of [lower, plain]) {
    for (const { 0: word, index } of text.matchAll(COMMON)) {
      for (let at = index + 1; at < index + word.length; at += 1) inCommonWord.add(at);
    }
  }
  let count = 0;
  let lastStep;
  for (let at = 0; at < lower.length; at += 1) {
    const step = at ? lower.charCodeAt(at) - lower.charCodeAt(at - 1) : undefined;
    const inRun = Math.abs(step) <= 1 && step === lastStep;
    if (!inRun && !inCommonWord.has(at)) count += 1;
    lastStep = step;
  }
  return count;
};

/** 0 for nothing typed, then 1 (weak) to 4 (strong). It stays weak until every rule is met. */
export const passwordStrength = (password, person) => {
  if (!password) return 0;
  const length = hardLength(password);
  if (passwordProblem(password, person) !== true || length < 7) return 1;
  if (length < 10) return 2;
  return length < 14 ? 3 : 4;
};
