import { useEffect } from "react";

const HOME = "Book Now: bus, train, ferry and plane tickets";
let isFirst = true;

/** Names the page in the browser tab, and for screen readers when it is not the first page (see PageFocus). */
const Title = ({ children }) => {
  const title = children ? `${children} | Book Now` : HOME;
  useEffect(() => {
    if (document.title === title) return;
    document.title = title;
    const spoken = document.getElementById("page-name");
    if (spoken && !isFirst) spoken.textContent = children ?? "Home page";
    isFirst = false;
  }, [title, children]);
  return null;
};

export default Title;
