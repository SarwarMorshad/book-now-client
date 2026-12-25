import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import inboxArt from "../../assets/art/inbox.webp";
import resetArt from "../../assets/art/reset.webp";
import { useAuth } from "../../auth/AuthContext";
import EnterHome from "../../auth/EnterHome";
import NewPassword from "../../auth/NewPassword";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { FormError } from "../../components/Form";
import Loading from "../../components/Loading";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";

/** A link works only once, so never run it a second time by itself. */
const ONCE = { retry: false, staleTime: Infinity, refetchOnWindowFocus: false, refetchOnReconnect: false };

const Message = ({ title, art = inboxArt, children }) => (
  <AuthLayout line="Almost there" art={art}>
    <Title>{title}</Title>
    <h1 className="t-h1">{title}</h1>
    {children}
  </AuthLayout>
);

const BadLink = ({ children }) => (
  <Message title="This link does not work">
    <p>It has expired or was already used. {children}</p>
    <Button to="/login" className="w-full">
      Log in
    </Button>
  </Message>
);

const ConfirmEmail = ({ code }) => {
  const { confirmEmail } = useAuth();
  const {
    data: person,
    error,
    isPending,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ["confirm-email", code],
    queryFn: () => confirmEmail(code),
    ...ONCE,
  });

  if (isPending) return <Loading />;
  if (person) return <EnterHome message="Email confirmed. You are logged in." />;
  if (error?.code?.endsWith("-action-code")) {
    return <BadLink>Log in, and we send you a new one if your email still needs it.</BadLink>;
  }
  if (error) {
    return (
      <Message title="We could not finish">
        <FormError>{authErrorText(error)}</FormError>
        <Button className="w-full" disabled={isFetching} onClick={() => refetch()}>
          {isFetching ? "Trying…" : "Try again"}
        </Button>
      </Message>
    );
  }
  // Opened in another browser than the one used to sign up: nobody is logged in here.
  return (
    <Message title="Your email is confirmed">
      <p>Log in here, or go back to the page where you signed up. It logs you in by itself.</p>
      <Button to="/login" className="w-full">
        Log in
      </Button>
    </Message>
  );
};

const PasswordForm = ({ code, email }) => {
  const { setNewPassword, logIn } = useAuth();
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const [failure, setFailure] = useState("");
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: "", email, password: "", repeat: "" } });

  const submit = async ({ password }) => {
    setFailure("");
    try {
      // The link works once. If only logging in failed, the next try must not use it again.
      if (!saved) await setNewPassword(code, password);
      setSaved(true);
      if (!(await logIn(email, password))) navigate("/check-email");
    } catch (error) {
      setFailure(authErrorText(error));
    }
  };

  return (
    <Message title="Set a new password" art={resetArt}>
      <p className="break-words">For {email}</p>
      <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <NewPassword control={control} register={register} errors={errors} />
        <FormError>{failure}</FormError>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save and log in"}
        </Button>
      </form>
    </Message>
  );
};

const ResetPassword = ({ code }) => {
  const { user, emailForReset } = useAuth();
  const [before] = useState(user);
  const {
    data: email,
    isPending,
    error,
  } = useQuery({
    queryKey: ["reset-password", code],
    queryFn: () => emailForReset(code),
    ...ONCE,
  });

  if (user && user !== before) return <EnterHome message="Password changed. You are logged in." />;
  if (isPending) return <Loading />;
  if (error) return <BadLink>Choose “Forgot your password?” on the log in page to get a new one.</BadLink>;
  return <PasswordForm code={code} email={email} />;
};

/** Where the links in Firebase's emails lead. Firebase adds what the link is for and its one-time code. */
const EmailLink = () => {
  const [params] = useSearchParams();
  const { loading } = useAuth();
  const code = params.get("oobCode");
  const Page = { verifyEmail: ConfirmEmail, resetPassword: ResetPassword }[params.get("mode")];

  if (loading) return <Loading />;
  return Page && code ? <Page code={code} /> : <BadLink />;
};

export default EmailLink;
