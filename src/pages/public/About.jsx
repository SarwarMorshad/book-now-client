import art from "../../assets/art/about.jpg";
import Button from "../../components/Button";
import Title from "../../components/Title";
import PosterLayout from "../../layouts/PosterLayout";

const ROLES = [
  ["Travellers", "Compare trips and keep every ticket in one list."],
  ["Vendors", "Set your own trips and prices, and see every passenger who has paid."],
  ["Admins", "Check every ticket before it goes on sale, and remove vendors who cheat."],
];

const Poster = () => (
  <>
    <div className="wrap relative z-[1] pt-[72px]">
      <h1 className="t-hero">One counter for every way to travel</h1>
    </div>
    <img src={art} alt="" className="art object-[50%_100%]" style={{ height: "clamp(280px, 40vw, 640px)" }} />
  </>
);

const About = () => (
  <PosterLayout poster={<Poster />}>
    <Title>About</Title>
    <main id="main" tabIndex={-1} className="page !gap-12 outline-none">
      <p className="max-w-[46ch] text-2xl leading-[1.4]">
        Book Now puts bus, train, launch and plane tickets from many vendors in one place. You choose your seats, pay by
        card, and your ticket is ready at once.
      </p>
      <div className="flex flex-wrap gap-8">
        {ROLES.map(([title, text]) => (
          <div key={title} className="flex-[1_1_260px] border-t-[3px] border-forest pt-[18px]">
            <h2 className="t-h3">{title}</h2>
            <p className="mt-2">{text}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button to="/tickets">Find tickets</Button>
        <Button to="/help" variant="quiet">
          Ask a question
        </Button>
      </div>
      <p className="t-small text-mute">
        City names come from{" "}
        <a href="https://www.geonames.org" className="link">
          GeoNames
        </a>
        , train stations from{" "}
        <a href="https://github.com/trainline-eu/stations" className="link">
          Trainline
        </a>{" "}
        and airports from{" "}
        <a href="https://ourairports.com" className="link">
          OurAirports
        </a>
        .
      </p>
    </main>
  </PosterLayout>
);

export default About;
