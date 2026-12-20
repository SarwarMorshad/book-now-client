import Title from "../components/Title";

const DashboardHeading = ({ title, action, children }) => (
  <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <Title>{title}</Title>
    <div className="flex flex-col gap-2.5">
      <h1 className="t-h1">{title}</h1>
      {children && <p className="max-w-[60ch] text-mute">{children}</p>}
    </div>
    {action}
  </div>
);

export default DashboardHeading;
