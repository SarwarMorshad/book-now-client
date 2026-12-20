const Loading = ({ children = "Loading" }) => (
  <p role="status" className="wrap flex min-h-[40vh] items-center justify-center gap-3 text-mute">
    <span
      aria-hidden
      className="size-6 animate-spin rounded-full border-[3px] border-line border-t-olive"
    />
    {children}…
  </p>
);

export default Loading;
