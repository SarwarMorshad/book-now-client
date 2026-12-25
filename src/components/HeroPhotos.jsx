import { useEffect, useRef, useState } from "react";
import { TbPlayerPauseFilled, TbPlayerPlayFilled } from "react-icons/tb";
import ferry from "../assets/art/hero-ferry.webp";
import lake from "../assets/art/hero-lake.webp";
import station from "../assets/art/hero-station.webp";

const PHOTOS = [{ src: lake }, { src: station, isLow: true }, { src: ferry }];
const SECONDS_EACH = 7;

/** The photos behind the first words of the home page. They take turns, unless someone asked for less movement. */
const HeroPhotos = () => {
  const [shown, setShown] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // The others wait for the first one, so that the page opens quickly.
  const [isFirstReady, setIsFirstReady] = useState(false);
  const images = useRef([]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      const next = (shown + 1) % PHOTOS.length;
      const image = images.current[next];
      if (image?.complete && image.naturalWidth) setShown(next);
    }, SECONDS_EACH * 1000);
    return () => clearInterval(timer);
  }, [isPlaying, shown]);

  const Icon = isPlaying ? TbPlayerPauseFilled : TbPlayerPlayFilled;
  return (
    <>
      <div className="hero-photos">
        {PHOTOS.slice(0, isFirstReady ? PHOTOS.length : 1).map(({ src, isLow }, index) => (
          <img
            key={src}
            ref={(image) => {
              images.current[index] = image;
            }}
            src={src}
            alt=""
            fetchPriority={index ? "low" : "high"}
            onLoad={index ? undefined : () => setIsFirstReady(true)}
            className={`hero-art ${index === shown ? "is-shown" : ""} ${isLow ? "is-low" : ""}`}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => setIsPlaying(!isPlaying)}
        aria-label={isPlaying ? "Stop changing the photos" : "Change the photos"}
        className="hero-pause"
      >
        <Icon size={18} aria-hidden />
      </button>
    </>
  );
};

export default HeroPhotos;
