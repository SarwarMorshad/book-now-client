import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { focusMain, isFocusLost } from "../utils/focus";

/**
 * Opening a page here does not reload the browser, so nothing tells people who can't see it. This moves the
 * keyboard to the new page, and `Title` puts its name in here, which screen readers then say.
 */
const PageFocus = () => {
  const { pathname, search } = useLocation();
  const last = useRef({ pathname, search });

  useEffect(() => {
    const before = last.current;
    last.current = { pathname, search };
    if (before.pathname !== pathname || (before.search !== search && isFocusLost())) focusMain();
  }, [pathname, search]);

  return <p id="page-name" role="status" className="sr-only" />;
};

export default PageFocus;
