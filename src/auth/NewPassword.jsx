import { useId } from "react";
import { useWatch } from "react-hook-form";
import { TbCircle, TbCircleCheckFilled } from "react-icons/tb";
import { PasswordField } from "../components/Form";
import { checkPassword, passwordProblem, passwordStrength } from "../utils/password";

const Check = ({ met, children }) => {
  const Icon = met ? TbCircleCheckFilled : TbCircle;
  return (
    <span className={`t-small flex items-center gap-1.5 ${met ? "font-semibold text-good" : "text-mute"}`}>
      <Icon size={20} className="shrink-0" aria-hidden />
      {children}
    </span>
  );
};

const LEVELS = [
  { name: "" },
  { name: "Weak", bar: "bg-bad", text: "text-bad" },
  { name: "Fair", bar: "bg-copper", text: "text-forest" },
  { name: "Good", bar: "bg-olive", text: "text-good" },
  { name: "Strong", bar: "bg-good", text: "text-good" },
];

const StrengthBar = ({ level }) => {
  const { name, bar, text = "" } = LEVELS[level];
  return (
    <div aria-hidden className="t-small flex items-center gap-3 text-mute">
      Strength
      <span className="flex flex-1 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <span key={step} className={`h-2 flex-1 rounded-full transition-colors ${step <= level ? bar : "bg-line"}`} />
        ))}
      </span>
      <span className={`min-w-[3.25rem] text-right font-semibold ${text}`}>{name}</span>
    </div>
  );
};

/** Password and repeat password, checked while typing. The form must also have `name` and `email`. */
const NewPassword = ({ control, register, errors }) => {
  const rulesId = useId();
  const [name, email, password, repeat] = useWatch({
    control,
    name: ["name", "email", "password", "repeat"],
    defaultValue: { name: "", email: "", password: "", repeat: "" },
  });
  const rules = checkPassword(password ?? "", { name, email });
  const metCount = rules.filter(({ met }) => met).length;
  const level = passwordStrength(password, { name, email });
  const matches = Boolean(repeat) && repeat === password;
  // Wait until a typed letter is really wrong, instead of complaining from the first one.
  const differs = Boolean(repeat) && !password?.startsWith(repeat);

  return (
    <>
      <div className="flex flex-col gap-2.5">
        <PasswordField
          label="Password"
          autoComplete="new-password"
          describedBy={rulesId}
          error={errors.password?.message}
          {...register("password", {
            required: "Choose a password.",
            validate: passwordProblem,
            deps: ["repeat"],
          })}
        />
        <StrengthBar level={level} />
        <ul id={rulesId} className="grid grid-cols-2 gap-x-4 gap-y-1.5 max-[359px]:grid-cols-1">
          {rules.map(({ label, met }) => (
            <li key={label}>
              <Check met={met}>
                {label}
                {met && <span className="sr-only"> (done)</span>}
              </Check>
            </li>
          ))}
        </ul>
      </div>
      <PasswordField
        label="Repeat password"
        autoComplete="new-password"
        hint={matches ? <Check met>The passwords match</Check> : "Type the same password again."}
        error={differs ? "The passwords do not match." : errors.repeat?.message}
        {...register("repeat", {
          required: "Type the password again.",
          validate: (value, form) => value === form.password || "The passwords do not match.",
        })}
      />
      <p role="status" className="sr-only">
        {password && `${metCount} of ${rules.length} password rules met. Strength: ${LEVELS[level].name}.`}{" "}
        {matches && "The passwords match."}
      </p>
    </>
  );
};

export default NewPassword;
