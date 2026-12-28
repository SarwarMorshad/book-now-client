import { focusMain } from "../utils/focus";
import Button from "./Button";

/** Page numbers under a long list. */
const Pages = ({ page, total, onChange }) => {
  if (total < 2) return null;
  const start = Math.max(1, Math.min(page - 2, total - 4));
  const numbers = Array.from({ length: Math.min(5, total) }, (_, i) => start + i);
  const turnTo = (n) => {
    onChange(n);
    // The new page is read from its start, and the button that was pressed may be gone.
    focusMain();
  };
  return (
    <nav aria-label="Pages" className="mt-4 flex flex-wrap items-center gap-2">
      {numbers.map((n) => (
        <Button
          key={n}
          variant={n === page ? "dark" : "quiet"}
          aria-current={n === page ? "page" : undefined}
          aria-label={`Page ${n}`}
          className="min-w-12 !px-0"
          onClick={() => turnTo(n)}
        >
          {n}
        </Button>
      ))}
      {page < total && (
        <Button variant="quiet" onClick={() => turnTo(page + 1)}>
          Next page
        </Button>
      )}
      <span role="status" className="sr-only">
        Page {page} of {total}
      </span>
    </nav>
  );
};

export default Pages;
