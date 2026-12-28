import { createContext, useContext, useId } from "react";

/** The id of the cell that names the row. */
const RowName = createContext();

/**
 * `columns`: { label, width, num } in order; `num` lines numbers up on the right.
 * `rows`: { key, cells }. The first cell names the row. `foot` is an optional totals row.
 * Without room for every column, each row becomes a card (see `.table` in index.css). The roles
 * are there because some browsers stop treating a table as one once it is laid out differently.
 */
const DataTable = ({ label, columns, rows, foot }) => {
  const id = useId();
  const look = (i) => ({ "data-label": columns[i].label || undefined, className: columns[i].num ? "num" : "" });
  return (
    <div className="table-room">
      <table className="table" role="table" aria-label={label}>
        <thead role="rowgroup">
          <tr role="row">
            {columns.map(({ label: name, width, num }, i) => (
              <th key={i} role="columnheader" style={{ width: `${width}%` }} className={num ? "num" : ""}>
                {name || <span className="sr-only">Actions</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(({ key, cells: [name, ...cells] }) => (
            <tr key={key} role="row">
              <th id={`${id}-${key}`} role="rowheader" className="font-semibold">
                {name}
              </th>
              {cells.map((cell, i) => (
                <td key={i} role="cell" {...look(i + 1)}>
                  {cell !== "" && (
                    <RowName value={`${id}-${key}`}>
                      <div>{cell}</div>
                    </RowName>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {foot && (
          <tfoot role="rowgroup">
            <tr role="row">
              {foot.map((cell, i) => (
                <td key={i} role="cell" {...look(i)}>
                  {cell !== "" && <div>{cell}</div>}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};

/** A cell with a main line and a quieter line under it. */
export const TwoLines = ({ top, bottom }) => (
  <>
    <span className="block break-words">{top}</span>
    <span className="t-small block break-words font-normal text-mute">{bottom}</span>
  </>
);

/** The buttons of a row. They carry the row's name, so "Cancel trip" also says which trip. */
export const Actions = ({ children }) => (
  <div role="group" aria-labelledby={useContext(RowName)} className="row-actions flex flex-wrap justify-end gap-2">
    {children}
  </div>
);

export default DataTable;
