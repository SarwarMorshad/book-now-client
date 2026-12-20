import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuth } from "../auth/AuthContext";
import { authErrorText } from "../auth/authErrors";
import { canUpload } from "../services/upload";
import Button from "./Button";
import { Field, FormError } from "./Form";
import PhotoField from "./PhotoField";

const ACCOUNT_TYPE = { user: "traveller", vendor: "vendor", admin: "admin" };

const ProfileForm = () => {
  const { user, saveProfile, sendReset, logOut } = useAuth();
  const navigate = useNavigate();
  const [photoURL, setPhotoURL] = useState(user.photoURL ?? "");
  const [uploading, setUploading] = useState(false);
  const save = useMutation({ mutationFn: saveProfile, onSuccess: () => toast.success("Changes saved") });
  const reset = useMutation({ mutationFn: () => sendReset(user.email) });

  const submit = (event) => {
    event.preventDefault();
    save.mutate({ name: new FormData(event.currentTarget).get("name").trim(), photoURL });
  };
  const leave = async () => {
    await logOut();
    navigate("/");
  };

  return (
    <div className="flex flex-wrap items-start gap-12">
      <form
        onSubmit={submit}
        className="flex min-w-0 max-w-[560px] flex-[1_1_420px] flex-col gap-5 max-[480px]:basis-full"
      >
        {canUpload && (
          <PhotoField
            label="Photo"
            hint="JPG, PNG or WEBP, up to 5 MB."
            url={photoURL}
            round
            onUpload={setPhotoURL}
            onBusy={setUploading}
          />
        )}
        <Field label="Full name" name="name" autoComplete="name" defaultValue={user.name} required pattern=".*\S.*" />
        <Field label="Email" type="email" value={user.email} readOnly hint="You can't change your email here." />
        <FormError>{save.isError && authErrorText(save.error)}</FormError>
        <div>
          <Button type="submit" disabled={save.isPending || uploading}>
            {save.isPending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
      <section className="flex flex-[1_1_320px] flex-col items-start gap-4 rounded-panel bg-panel p-7">
        <h2 className="t-h3">Account</h2>
        <p>Account type: {user.isSuperAdmin ? "super admin" : ACCOUNT_TYPE[user.role]}</p>
        {reset.isSuccess ? (
          <p role="status">We sent a link to {user.email}. Open it to set a new password.</p>
        ) : (
          <Button variant="quiet" disabled={reset.isPending} onClick={() => reset.mutate()}>
            Change password
          </Button>
        )}
        <FormError>{reset.isError && authErrorText(reset.error)}</FormError>
        <Button variant="quiet" onClick={leave}>
          Log out
        </Button>
      </section>
    </div>
  );
};

export default ProfileForm;
