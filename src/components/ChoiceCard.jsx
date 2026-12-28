/** One choice in a list, drawn as a card: what it is on the left, what it costs or means on the right. */
const ChoiceCard = ({ type = "radio", title, note, side, sideNote, checked, disabled, ...props }) => {
  const look = checked ? "border-forest bg-panel" : "border-edge";
  const state = disabled ? "cursor-not-allowed text-mute" : "cursor-pointer hover:bg-panel";
  return (
    <label className={`flex min-h-[60px] w-full items-center gap-3 rounded-lg border-2 px-4 py-2.5 ${look} ${state}`}>
      <input type={type} checked={checked} disabled={disabled} className="size-5 shrink-0 accent-olive" {...props} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block font-semibold">{title}</span>
        {note && <span className="t-small text-mute">{note}</span>}
      </span>
      <span className="text-right leading-tight">
        <span className="block font-semibold tabular-nums">{side}</span>
        {sideNote && <span className="t-small text-mute">{sideNote}</span>}
      </span>
    </label>
  );
};

/** Around the cards. `type` is "checkbox" when people can choose more than one. */
export const ChoiceCards = ({ type = "radio", children, ...props }) => (
  <div role={type === "radio" ? "radiogroup" : "group"} className="flex w-full max-w-[560px] flex-col gap-2" {...props}>
    {children}
  </div>
);

export default ChoiceCard;
