import { useState } from "react";

/**
 * Filters a list by typed text and a "Show" choice.
 * `textOf(item)` gives the words to search; `tests` maps a choice to a test.
 */
export const useListFilter = (textOf, tests) => {
  const [text, setText] = useState("");
  const [show, setShow] = useState("all");
  const wanted = text.trim().toLowerCase();
  return {
    controls: { text, onText: setText, show, onShow: setShow },
    apply: (list) =>
      list.filter(
        (item) => (!wanted || textOf(item).toLowerCase().includes(wanted)) && (tests[show]?.(item) ?? true)
      ),
  };
};
