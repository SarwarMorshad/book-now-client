/** Puts the keyboard at the start of the page's own content. */
export const focusMain = () => document.getElementById("main")?.focus({ preventScroll: true });

/** True when the button or link someone was on is gone, so the next Tab would start from nowhere. */
export const isFocusLost = () => !document.activeElement || document.activeElement === document.body;
