import axios from "axios";

const KEY = import.meta.env.VITE_IMGBB_API_KEY;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export const canUpload = Boolean(KEY);

/** Returns what is wrong with the picture, or "" when it can be used. */
export const photoProblem = (file) => {
  if (!TYPES.includes(file.type)) return "Choose a JPG, PNG or WEBP picture.";
  if (file.size > MAX_BYTES) return "Choose a picture smaller than 5 MB.";
  return "";
};

/** Sends the picture to ImgBB and returns its public address. */
export const uploadPhoto = async (file) => {
  const form = new FormData();
  form.append("image", file);
  form.append("key", KEY);
  const { data } = await axios.post("https://api.imgbb.com/1/upload", form);
  return data.data.display_url;
};
