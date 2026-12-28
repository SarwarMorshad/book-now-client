import PhotoPanel from "../components/PhotoPanel";
import Brand from "./Brand";

/** Picture on one side, form on the other; stacked on a phone. */
const AuthLayout = ({ line, art, children }) => (
  <div className="flex min-h-screen flex-wrap">
    <PhotoPanel src={art} isTall className="min-w-0 flex-[1_1_340px]">
      <header
        className="flex flex-col items-start"
        style={{ gap: "clamp(20px, 6vw, 72px)", padding: "clamp(20px, 4vw, 48px) clamp(16px, 4vw, 48px) 0" }}
      >
        <Brand />
        <p className="t-hero" style={{ fontSize: "clamp(38px, 5.6vw, 72px)" }}>
          {line}
        </p>
      </header>
    </PhotoPanel>
    <main
      id="main"
      tabIndex={-1}
      className="flex min-w-0 flex-[1_1_340px] items-center justify-center px-4 py-12 outline-none sm:px-8 lg:px-12"
    >
      <div className="flex w-full max-w-[420px] flex-col gap-5">{children}</div>
    </main>
  </div>
);

export default AuthLayout;
