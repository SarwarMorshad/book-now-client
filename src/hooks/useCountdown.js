import { useEffect, useState } from "react";

/** Seconds left until `end` (a time in milliseconds), counting down every second. */
export const useCountdown = (end) => {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return Math.max(0, Math.ceil((end - now) / 1000));
};

/** 754 seconds as "12:34". */
export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
