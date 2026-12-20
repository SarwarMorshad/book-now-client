/** An empty list, a failure or any other message that takes the place of content. */
const Notice = ({ title, children, action }) => (
  <div className="flex flex-col items-start gap-4 rounded-panel border-2 border-dashed border-edge p-7">
    <h2 className="t-h3">{title}</h2>
    {children && <p className="max-w-[60ch]">{children}</p>}
    {action}
  </div>
);

export default Notice;
