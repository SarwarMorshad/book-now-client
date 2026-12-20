/** A rule for react-hook-form. */
export const EMAIL_RULE = {
  required: "Enter your email.",
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, message: "Check the email address." },
};
