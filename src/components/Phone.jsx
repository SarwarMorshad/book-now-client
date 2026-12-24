/** A phone number that calls when pressed. */
const Phone = ({ number }) => (
  <a href={`tel:${number.replace(/[ -]/g, "")}`} className="link whitespace-nowrap">
    {number}
  </a>
);

export default Phone;
