import { useEffect } from "react";

/** Sets the browser tab title. */
const Title = ({ children }) => {
  useEffect(() => {
    document.title = children ? `${children} | Book Now` : "Book Now: bus, train, ferry and plane tickets";
  }, [children]);
  return null;
};

export default Title;
