const STEPS = ["Trip there", "Trip back", "Travellers", "Payment"];

/** Where someone is while they book a return trip. `step` starts at 1. */
const TripSteps = ({ step }) => (
  <>
    <p className="border-b-2 border-line pb-3 font-semibold min-[561px]:hidden">
      Step {step} of {STEPS.length}: {STEPS[step - 1]}
    </p>
    <ol
      aria-label="Steps of your return trip"
      className="flex flex-wrap gap-x-7 gap-y-1 border-b-2 border-line max-[560px]:hidden"
    >
      {STEPS.map((name, i) => (
        <li
          key={name}
          aria-current={i + 1 === step ? "step" : undefined}
          className={`-mb-0.5 border-b-4 py-3 ${i + 1 === step ? "border-copper font-semibold" : "border-transparent text-mute"}`}
        >
          {i + 1}. {name}
        </li>
      ))}
    </ol>
  </>
);

export default TripSteps;
