import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

const TYPING_MS = 300;

/** What was typed, once the person stops for a moment, so that not every letter asks the server. */
const useSettled = (text) => {
  const [settled, setSettled] = useState(text);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(text), TYPING_MS);
    return () => clearTimeout(timer);
  }, [text]);
  return settled;
};

/**
 * A long list that the server searches and sends page by page. `getPage` gets { text, show, page }.
 * `controls` are for ListFilter and `pages` for Pages.
 */
export const usePagedList = (key, getPage) => {
  const [text, setText] = useState("");
  const [show, setShow] = useState("all");
  const [page, setPage] = useState(1);
  const wanted = { text: useSettled(text.trim()), show, page };
  const query = useQuery({
    queryKey: [key, wanted],
    queryFn: () => getPage(wanted),
    // The last page stays until the next one is here.
    placeholderData: keepPreviousData,
  });
  const fromStart = (set) => (value) => {
    set(value);
    setPage(1);
  };
  const turnTo = (next) => {
    setPage(next);
    window.scrollTo({ top: 0 });
  };
  return {
    query,
    controls: {
      text,
      onText: fromStart(setText),
      show,
      onShow: fromStart(setShow),
      found: query.isPlaceholderData ? undefined : query.data?.total,
    },
    pages: { page: query.data?.page ?? 1, total: query.data?.pages ?? 1, onChange: turnTo },
  };
};
