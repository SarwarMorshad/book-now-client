const LETTERS = { ß: "ss", ł: "l", ø: "o", đ: "d", æ: "ae", œ: "oe", ı: "i" };
const UMLAUTS = { ä: "ae", ö: "oe", ü: "ue" };
const swap = (text, letters) => text.replace(/[^\0-\x7f]/g, (letter) => letters[letter] ?? letter);

/** "Málaga" and "malaga" are the same to someone who types. */
export const fold = (text) =>
  swap(
    String(text ?? "")
      .trim()
      .toLowerCase(),
    LETTERS,
  )
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Every way to write a name: "München" is also "munchen" and "muenchen". */
const spellings = (name) => [fold(name), fold(swap(name.toLowerCase().normalize("NFC"), UMLAUTS))];

const namesOf = ({ name, local, other = [] }) => [name, local, ...other].filter(Boolean).flatMap(spellings);

// Worked out once for each city, not at every key press.
const known = new WeakMap();
const wordsOf = (place) => {
  if (!known.has(place)) {
    const { trains = [], buses = [], ferries = [], airports = [] } = place;
    known.set(place, {
      names: namesOf(place),
      codes: airports.map(([code]) => code.toLowerCase()),
      stops: [...trains, ...buses, ...ferries, ...airports.map(([, name]) => name)].flatMap(spellings),
      country: fold(place.country),
    });
  }
  return known.get(place);
};

/** How well a city fits what was typed. Lower is better, null is not at all. */
const fit = (place, typed) => {
  const { names, codes, stops, country } = wordsOf(place);
  if (names[0].startsWith(typed) || codes.includes(typed)) return 0;
  if (names.some((name) => name.startsWith(typed))) return 1;
  const inside = ` ${typed}`;
  if (names.some((name) => name.includes(inside))) return 2;
  if (typed.length < 3) return null;
  if (stops.some((stop) => stop.startsWith(typed) || stop.includes(inside))) return 3;
  return country.startsWith(typed) ? 4 : null;
};

/** The cities to suggest: the popular ones until someone types. The list has the largest cities first. */
export const suggest = (places, text, most = 8) => {
  const typed = fold(text);
  if (!typed) return places.filter(({ popular }) => popular).sort((a, b) => a.popular - b.popular);
  return places
    .map((place) => [place, fit(place, typed)])
    .filter(([, score]) => score !== null)
    .sort((a, b) => a[1] - b[1])
    .slice(0, most)
    .map(([place]) => place);
};

/** The city written in any known way: "Munich", "Muenchen" or "MUC". */
export const findPlace = (places, text) => {
  const typed = fold(text);
  return (
    places.find((place) => wordsOf(place).names.includes(typed)) ??
    places.find((place) => wordsOf(place).codes.includes(typed))
  );
};

/** The name we use for a city, or the text itself when we don't know it. */
export const cityName = (places, text) => findPlace(places, text)?.name ?? text.trim();

/** Where people can board in a city, for one way to travel. */
export const stopsIn = (place, mode) =>
  ({
    bus: place?.buses,
    train: place?.trains,
    ferry: place?.ferries,
    plane: place?.airports?.map(([, name]) => name),
  })[mode] ?? [];

/** "Bavaria, Germany" */
export const regionOf = ({ state, country }) => [state, country].filter(Boolean).join(", ");
