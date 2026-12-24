import { useEffect, useRef, useState } from "react";
import decodeQR from "qr/decode.js";
import Loading from "../../components/Loading";
import { FormError } from "../../components/Form";

const PAUSE = 150;
// Large enough to read a ticket held in front of the camera, small enough for a slow phone.
const LONGEST = 800;

const problemOf = ({ name }) => {
  if (name === "NotAllowedError") return "Allow the camera for this website in your browser, then try again.";
  if (name === "NotFoundError") return "This device has no camera. Type the booking number instead.";
  return "The camera did not start. Close other apps that use it, or type the booking number.";
};

/** The text of the QR code in the picture now, or "" when there is none. */
const readFrom = (video, canvas) => {
  const scale = Math.min(1, LONGEST / Math.max(video.videoWidth, video.videoHeight));
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  try {
    return decodeQR(context.getImageData(0, 0, canvas.width, canvas.height));
  } catch {
    // It throws when a picture has no code in it, which is most of the time.
    return "";
  }
};

/** Shows the camera and calls `onRead` with the first QR code it sees. The camera is off when this is not shown. */
const Scanner = ({ onRead }) => {
  const video = useRef(null);
  const latest = useRef(onRead);
  const [problem, setProblem] = useState("");
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    latest.current = onRead;
  }, [onRead]);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    let stream;
    let timer;
    let isGone = false;
    const stop = () => stream?.getTracks().forEach((track) => track.stop());
    const look = () => {
      const text = video.current?.videoWidth ? readFrom(video.current, canvas) : "";
      if (text) latest.current(text);
      else timer = setTimeout(look, PAUSE);
    };
    const start = async () => {
      try {
        // Missing on pages that are not https.
        if (!navigator.mediaDevices) throw new Error("No camera access");
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 } },
        });
        if (isGone) return stop();
        video.current.srcObject = stream;
        await video.current.play();
        setIsOn(true);
        look();
      } catch (error) {
        if (!isGone) setProblem(problemOf(error));
      }
    };
    start();
    return () => {
      isGone = true;
      clearTimeout(timer);
      stop();
    };
  }, []);

  if (problem) return <FormError>{problem}</FormError>;
  return (
    <div className="flex max-w-[480px] flex-col gap-3">
      {!isOn && <Loading>Starting the camera</Loading>}
      <video
        ref={video}
        muted
        playsInline
        aria-label="Camera picture"
        className={`aspect-square w-full rounded-panel bg-forest object-cover ${isOn ? "" : "hidden"}`}
      />
      {isOn && <p>Hold the QR code of the ticket in front of the camera.</p>}
    </div>
  );
};

export default Scanner;
