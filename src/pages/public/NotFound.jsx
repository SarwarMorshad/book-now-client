import art from "../../assets/art/lost.jpg";
import Button from "../../components/Button";
import Title from "../../components/Title";
import PosterLayout from "../../layouts/PosterLayout";

const WRONG_ADDRESS = {
  tab: "Page not found",
  title: "This page has left",
  text: "The address may be old or mistyped. Your bookings are safe.",
};
const BROKEN = {
  tab: "Something went wrong",
  title: "This page broke down",
  text: "Load it again. If it keeps happening, start from the home page. Your bookings are safe.",
};

/** A wrong address or, with `broken`, a page that crashed. */
const NotFound = ({ broken }) => {
  const { tab, title, text } = broken ? BROKEN : WRONG_ADDRESS;
  const poster = (
    <>
      <main id="main" tabIndex={-1} className="wrap relative z-[1] flex flex-col gap-7 pt-[72px] outline-none">
        <h1 className="t-hero">{title}</h1>
        <p className="text-xl">{text}</p>
        <div className="flex flex-wrap gap-3">
          {broken && (
            <Button variant="dark" onClick={() => window.location.reload()}>
              Load again
            </Button>
          )}
          <Button to="/" variant={broken ? "quiet" : "dark"} className="!border-forest">
            Go to the home page
          </Button>
          {!broken && (
            <Button to="/tickets" variant="quiet" className="!border-forest">
              Find tickets
            </Button>
          )}
        </div>
      </main>
      <img
        src={art}
        alt=""
        className="art mt-auto object-[50%_100%]"
        style={{ height: "clamp(280px, 40vw, 640px)" }}
      />
    </>
  );
  return (
    <>
      <Title>{tab}</Title>
      <PosterLayout poster={poster} />
    </>
  );
};

export default NotFound;
