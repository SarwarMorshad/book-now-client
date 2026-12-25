import { BUSINESS_ADDRESS, BUSINESS_NAME, SUPPORT_EMAIL } from "../utils/business";
import Band from "./Band";
import Title from "./Title";

const idOf = (heading) => heading.toLowerCase().replace(/[^a-z]+/g, "-");

/** A list with a bullet for each item. */
export const Points = ({ items }) => (
  <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-copper">
    {items.map((item, i) => (
      <li key={i}>{item}</li>
    ))}
  </ul>
);

/** Names on the left, what they mean on the right; stacked on a phone. */
export const Facts = ({ items }) => (
  <dl className="flex flex-col">
    {items.map(([name, text]) => (
      <div key={name} className="flex flex-wrap gap-x-6 gap-y-1 border-t border-edge py-3">
        <dt className="flex-[1_1_170px] font-semibold">{name}</dt>
        <dd className="flex-[3_1_320px]">{text}</dd>
      </div>
    ))}
  </dl>
);

const Contact = () => {
  if (!SUPPORT_EMAIL) return <p>Book Now is a personal project, not a business, so it has no support desk.</p>;
  return (
    <address className="not-italic">
      {BUSINESS_NAME && <p className="font-semibold">{BUSINESS_NAME}</p>}
      {BUSINESS_ADDRESS && <p>{BUSINESS_ADDRESS}</p>}
      <a href={`mailto:${SUPPORT_EMAIL}`} className="link">
        {SUPPORT_EMAIL}
      </a>
    </address>
  );
};

/** Terms, privacy and refunds: a list of parts to jump to, then each part. `sections` is [heading, content]. */
const LegalPage = ({ title, intro, updated, sections }) => {
  const parts = [...sections, ["Contact us", <Contact key="contact" />]];
  return (
    <>
      <Title>{title}</Title>
      <Band title={title}>{intro}</Band>
      <div className="page !flex-row flex-wrap items-start !gap-x-16 !gap-y-10">
        <nav aria-label="On this page" className="flex-[1_1_220px] min-[900px]:sticky min-[900px]:top-32">
          <h2 className="t-h3 mb-2">On this page</h2>
          <ul>
            {parts.map(([heading]) => (
              <li key={heading}>
                <a href={`#${idOf(heading)}`} className="link inline-block py-1.5">
                  {heading}
                </a>
              </li>
            ))}
          </ul>
          <p className="t-small mt-4 text-mute">Last changed on {updated}</p>
        </nav>
        <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-10 max-[600px]:basis-full">
          {parts.map(([heading, content]) => (
            <section key={heading} id={idOf(heading)} className="flex max-w-[68ch] flex-col gap-4">
              <h2 className="t-h2">{heading}</h2>
              {content}
            </section>
          ))}
        </div>
      </div>
    </>
  );
};

export default LegalPage;
