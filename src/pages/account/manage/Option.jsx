import { TbArrowLeft } from "react-icons/tb";
import { Link, Navigate } from "react-router-dom";
import Button from "../../../components/Button";
import ChangeSummary from "../../../components/ChangeSummary";
import { FormError } from "../../../components/Form";
import Title from "../../../components/Title";
import { useChange } from "../../../hooks/useChange";
import { errorText } from "../../../services/api";

/** The content on the left and the sand box beside it, or below it on a phone. */
export const Columns = ({ children, side }) => (
  <div className="grid items-start gap-x-14 gap-y-7 min-[821px]:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
    <div className="flex min-w-0 flex-col gap-7">{children}</div>
    {side}
  </div>
);

export const Section = ({ title, children }) => (
  <section className="flex flex-col items-start gap-4 border-t-2 border-dashed border-edge pt-5">
    <h2 className="font-display text-2xl">{title}</h2>
    {children}
  </section>
);

/** What changes and costs, with the button to pay for it. `more` is the second button. */
export const ChangeBox = ({ more }) => {
  const { booking, items, cost, due, problem, isChecking, save } = useChange();
  const isFree = due <= 0 && items.length > 0;
  return (
    <ChangeSummary booking={booking} items={items} cost={cost}>
      <FormError>{save.isError && errorText(save.error)}</FormError>
      <Button
        variant="dark"
        disabled={save.isPending || isChecking || !items.length || Boolean(problem)}
        onClick={() => save.mutate()}
      >
        {save.isPending ? "One moment…" : isFree ? "Confirm change" : "Continue to payment"}
      </Button>
      {problem ? <p>{problem}</p> : items.length > 0 && more}
      {due < 0 && items.length > 0 && <p>The money reaches your card in about 5 to 10 days.</p>}
    </ChangeSummary>
  );
};

/**
 * The page of one thing to change. `isPossible` is false when this booking has no such choice. `side` replaces the box
 * with what changes, for pages that don't use the fee (`isFree`) or have nothing to choose.
 */
const Option = ({ title, intro, isPossible = true, isFree, side, children }) => {
  const { booking } = useChange();
  const menu = `/my-bookings/${booking._id}/manage`;
  if (!isPossible || !(isFree || booking.changeFee)) return <Navigate to={menu} replace />;
  return (
    <Columns
      side={
        side ?? (
          <ChangeBox
            more={
              <Button to={menu} variant="quiet" className="!border-forest">
                Change something else too
              </Button>
            }
          />
        )
      }
    >
      <Title>{title}</Title>
      <div className="flex flex-col items-start gap-4">
        <Link to={menu} className="link inline-flex items-center gap-2">
          <TbArrowLeft size={20} aria-hidden />
          Manage booking
        </Link>
        <h1 className="t-h1">{title}</h1>
        {intro && <p className="max-w-[52ch] text-xl">{intro}</p>}
      </div>
      {children}
    </Columns>
  );
};

export default Option;
