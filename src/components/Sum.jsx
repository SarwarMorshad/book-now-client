/** A short sum: `lines` of [name, amount], ending in the `total` as [name, amount]. */
const Sum = ({ lines, total }) => (
  <dl className="flex flex-col gap-2 border-t-2 border-dashed border-forest pt-4">
    {lines.map(([name, amount]) => (
      <div key={name} className="flex justify-between gap-4">
        <dt>{name}</dt>
        <dd className="tabular-nums">{amount}</dd>
      </div>
    ))}
    <div className={`flex items-baseline justify-between gap-4 font-semibold ${lines.length ? "mt-1" : ""}`}>
      <dt>{total[0]}</dt>
      <dd className="t-time tabular-nums">{total[1]}</dd>
    </div>
  </dl>
);

export default Sum;
