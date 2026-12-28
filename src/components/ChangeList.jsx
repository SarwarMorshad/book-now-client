import { TbArrowRight } from "react-icons/tb";

/** What changes, the old next to the new. `items` come from `differences`. */
const ChangeList = ({ items }) => (
  <ul className="flex flex-col gap-3">
    {items.map(({ what, from, to }, i) => (
      <li key={`${what}-${i}`}>
        <p className="t-small">{what}</p>
        <p className="flex flex-wrap items-center gap-x-2 break-words font-semibold">
          {from && (
            <>
              <span className="font-normal line-through">{from}</span>
              <TbArrowRight size={18} className="shrink-0" aria-hidden />
              <span className="sr-only">becomes</span>
            </>
          )}
          <span className="min-w-0">{to}</span>
        </p>
      </li>
    ))}
  </ul>
);

export default ChangeList;
