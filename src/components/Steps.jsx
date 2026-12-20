/** Things that happen in order. `steps` is a list of [title, text]. */
const Steps = ({ steps }) => (
  <ol className="flex flex-wrap gap-8">
    {steps.map(([title, text], i) => (
      <li key={title} className="flex flex-[1_1_230px] flex-col gap-2 border-t-[3px] border-forest pt-5">
        <span aria-hidden className="font-display text-[56px] leading-none text-copper">
          {i + 1}
        </span>
        <h3 className="t-h3">{title}</h3>
        <p>{text}</p>
      </li>
    ))}
  </ol>
);

export default Steps;
