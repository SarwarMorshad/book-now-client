import { useId, useState } from "react";
import { photoProblem, uploadPhoto } from "../services/upload";
import { FormError } from "./Form";

/** Uploads the chosen picture straight away and hands back its address. */
const PhotoField = ({ label, hint, url, round, onUpload, onBusy }) => {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const working = (value) => {
    setBusy(value);
    onBusy?.(value);
  };
  const choose = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const wrong = photoProblem(file);
    setProblem(wrong);
    if (wrong) return;
    working(true);
    try {
      onUpload(await uploadPhoto(file));
    } catch {
      setProblem("The photo did not upload. Try again.");
    } finally {
      working(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-semibold">
        {label}
      </label>
      <div className="flex flex-wrap items-center gap-4 rounded-panel border-2 border-dashed border-edge p-5">
        {url && (
          <img src={url} alt="" className={`size-24 bg-sunk object-cover ${round ? "rounded-full" : "rounded-control"}`} />
        )}
        <div className="flex min-w-0 flex-col gap-2">
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choose} className="file-input" />
          <span role="status" className="t-small text-mute">
            {busy ? "Uploading…" : hint}
          </span>
        </div>
      </div>
      <FormError>{problem}</FormError>
    </div>
  );
};

export default PhotoField;
