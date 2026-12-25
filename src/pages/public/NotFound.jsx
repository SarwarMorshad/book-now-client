import art from "../../assets/art/lost.webp";
import Button from "../../components/Button";
import PhotoPanel from "../../components/PhotoPanel";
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
    <PhotoPanel src={art} className="flex-1 max-[820px]:min-h-[640px]">
      <main id="main" tabIndex={-1} className="wrap flex flex-col gap-7 py-10 outline-none min-[821px]:my-auto">
        <h1 className="t-hero max-w-[6em]">{title}</h1>
        <p className="max-w-[32ch] text-xl font-semibold">{text}</p>
        <div className="flex flex-wrap gap-3">
          {broken && (
            <Button variant="light" onClick={() => window.location.reload()}>
              Load again
            </Button>
          )}
          <Button to="/" variant={broken ? "outline" : "light"}>
            Go to the home page
          </Button>
          {!broken && (
            <Button to="/tickets" variant="outline">
              Find tickets
            </Button>
          )}
        </div>
      </main>
    </PhotoPanel>
  );
  return (
    <>
      <Title>{tab}</Title>
      <PosterLayout poster={poster} />
    </>
  );
};

export default NotFound;
