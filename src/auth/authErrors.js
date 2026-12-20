import { errorText } from "../services/api";

const MESSAGES = {
  "auth/invalid-credential": "That email and password do not match.",
  "auth/email-already-in-use": "This email already has an account. Log in instead.",
  "auth/weak-password": "Use at least 8 characters.",
  "auth/invalid-action-code": "This link was already used. Ask for a new one.",
  "auth/expired-action-code": "This link has expired. Ask for a new one.",
  "auth/invalid-email": "Check the email address.",
  "auth/user-disabled": "This account has been turned off.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes, then try again.",
  "auth/network-request-failed": "We could not reach the server. Check your connection and try again.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
};

/** The message to show, or "" when the person simply closed the Google window. */
export const authErrorText = (error) => {
  if (["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(error.code)) return "";
  if (error.code?.startsWith("auth/")) return MESSAGES[error.code] ?? "That did not work. Try again.";
  return errorText(error);
};
