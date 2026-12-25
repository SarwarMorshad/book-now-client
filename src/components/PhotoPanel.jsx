/** A photo with light words on it. `isTall` keeps the words above the subject, also on a wide screen. */
const PhotoPanel = ({ src, isTall, isLazy, className = "", children }) => (
  <div className={`photo-panel on-dark ${isTall ? "is-tall" : ""} ${className}`}>
    <img src={src} alt="" loading={isLazy ? "lazy" : "eager"} />
    {children}
  </div>
);

export default PhotoPanel;
