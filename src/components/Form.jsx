import { useId, useState } from "react";
import { TbAlertCircle } from "react-icons/tb";

/** A label above a control, and a hint or an error below it. */
export const Wrapper = ({ id, label, hint, error, className = "", children }) => (
  <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
    <label htmlFor={id} className="text-base font-semibold leading-tight">
      {label}
    </label>
    {children}
    {error ? (
      <span id={`${id}-note`} role="alert" className="t-small flex gap-1.5 font-semibold text-bad">
        <TbAlertCircle size={20} className="shrink-0" aria-hidden />
        {error}
      </span>
    ) : (
      hint && (
        <span id={`${id}-note`} className="t-small text-mute">
          {hint}
        </span>
      )
    )}
  </div>
);

/** `describedBy` is the id of more help text elsewhere on the page. */
const useControl = ({ label, hint, error, className, describedBy, ...props }) => {
  const id = useId();
  const note = hint || error ? `${id}-note` : "";
  return {
    wrapper: { id, label, hint, error, className },
    control: {
      id,
      className: "control",
      "aria-describedby": [note, describedBy].filter(Boolean).join(" ") || undefined,
      "aria-invalid": error ? true : undefined,
      ...props,
    },
  };
};

export const Field = (props) => {
  const { wrapper, control } = useControl(props);
  return (
    <Wrapper {...wrapper}>
      <input {...control} />
    </Wrapper>
  );
};

export const PasswordField = (props) => {
  const { wrapper, control } = useControl(props);
  const [shown, setShown] = useState(false);
  return (
    <Wrapper {...wrapper}>
      <span className="relative block">
        <input {...control} type={shown ? "text" : "password"} className="control pr-20" />
        <button
          type="button"
          className="absolute inset-y-1 right-1 min-w-16 rounded-control px-3 text-base font-semibold text-olive hover:text-forest"
          aria-label={`${shown ? "Hide" : "Show"} ${props.label.toLowerCase()}`}
          onClick={() => setShown(!shown)}
        >
          {shown ? "Hide" : "Show"}
        </button>
      </span>
    </Wrapper>
  );
};

/** `options` is a list of [value, label]. */
export const Select = ({ options, ...props }) => {
  const { wrapper, control } = useControl(props);
  return (
    <Wrapper {...wrapper}>
      <select {...control}>
        {options.map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </Wrapper>
  );
};

export const TextArea = (props) => {
  const { wrapper, control } = useControl(props);
  return (
    <Wrapper {...wrapper}>
      <textarea rows={5} {...control} className="control resize-y py-3.5" />
    </Wrapper>
  );
};

/** One message above the buttons when the whole form failed. */
export const FormError = ({ children }) =>
  children ? (
    <p role="alert" className="flex gap-2 font-semibold text-bad">
      <TbAlertCircle size={22} className="mt-0.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  ) : null;
