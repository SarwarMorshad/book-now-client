import { Field, Select } from "./Form";

/** The search box and "Show" list above an admin table. `found` is how many rows fit, for screen readers. */
const ListFilter = ({ label, text, onText, show, onShow, options, found }) => (
  <div className="mb-5 flex flex-wrap gap-4">
    <Field
      label={label}
      type="search"
      value={text}
      className="flex-[0_1_340px]"
      onChange={(event) => onText(event.target.value)}
    />
    <Select
      label="Show"
      value={show}
      options={options}
      className="flex-[0_1_220px]"
      onChange={(event) => onShow(event.target.value)}
    />
    <p role="status" className="sr-only">
      {found !== undefined && `${found} found`}
    </p>
  </div>
);

export default ListFilter;
