import Brand from "./Brand";

/** Picture on one side, form on the other; stacked on a phone. */
const AuthLayout = ({ line, art, children }) => (
  <div className="flex min-h-screen flex-wrap">
    <div className="flex min-w-0 flex-[1_1_420px] flex-col overflow-hidden bg-sand">
      <div
        className="relative z-[1] flex flex-col items-start"
        style={{ gap: "clamp(20px, 6vw, 72px)", padding: "clamp(20px, 4vw, 48px) clamp(16px, 4vw, 48px) 0" }}
      >
        <Brand />
        <p className="t-hero" style={{ fontSize: "clamp(38px, 5.6vw, 72px)" }}>
          {line}
        </p>
      </div>
      <img
        src={art}
        alt=""
        className="art flex-[1_1_0] object-[50%_76%]"
        style={{ "--fade": "18%", minHeight: "clamp(210px, 34vw, 440px)", marginTop: "clamp(-24px, 12px - 3vw, 0px)" }}
      />
    </div>
    <main
      id="main"
      tabIndex={-1}
      className="flex min-w-0 flex-[1_1_420px] items-center justify-center px-4 py-12 outline-none sm:px-12"
    >
      <div className="flex w-full max-w-[420px] flex-col gap-5">{children}</div>
    </main>
  </div>
);

export default AuthLayout;
