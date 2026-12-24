/**
 * `columns`: { label, width, num } in order; `num` lines numbers up on the right.
 * `rows`: { key, cells }. The first cell names the row. `foot` is an optional totals row.
 */
const DataTable = ({ label, columns, rows, foot }) => (
  <div role="region" aria-label={label} tabIndex={0} className="relative overflow-x-auto">
    <table className="table">
      <thead>
        <tr>
          {columns.map(({ label: name, width, num }, i) => (
            <th key={i} scope="col" style={{ width: `${width}%` }} className={num ? "num" : ""}>
              {name || <span className="sr-only">Actions</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ key, cells }) => (
          <tr key={key}>
            {cells.map((cell, i) =>
              i === 0 ? (
                <th key={i} scope="row" className="font-semibold">
                  {cell}
                </th>
              ) : (
                <td key={i} className={columns[i].num ? "num" : ""}>
                  {cell}
                </td>
              )
            )}
          </tr>
        ))}
      </tbody>
      {foot && (
        <tfoot>
          <tr>
            {foot.map((cell, i) => (
              <td key={i} className={columns[i].num ? "num" : ""}>
                {cell}
              </td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  </div>
);

/** A cell with a main line and a quieter line under it. */
export const TwoLines = ({ top, bottom }) => (
  <>
    <span className="block break-words">{top}</span>
    <span className="t-small block break-words font-normal text-mute">{bottom}</span>
  </>
);

export const Actions = ({ children }) => <div className="flex flex-wrap justify-end gap-2">{children}</div>;

export default DataTable;
