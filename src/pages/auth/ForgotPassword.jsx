import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import art from "../../assets/art/reset.webp";
import { useAuth } from "../../auth/AuthContext";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { Field, FormError } from "../../components/Form";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";
import { EMAIL_RULE } from "../../utils/email";

const ForgotPassword = () => {
  const { sendReset } = useAuth();
  const [sentTo, setSentTo] = useState("");
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const submit = async ({ email }) => {
    setFailure("");
    try {
      await sendReset(email);
    } catch (error) {
      // Saying "no such account" would tell strangers who uses the site.
      if (error.code !== "auth/user-not-found") {
        setFailure(authErrorText(error));
        return;
      }
    }
    setSentTo(email);
  };

  return (
    <AuthLayout line="It happens to everyone" art={art}>
      <Title>Reset your password</Title>
      <h1 className="t-h1">Reset your password</h1>
      {sentTo ? (
        <p role="status" className="break-words">
          If {sentTo} has an account, a link to set a new password is on its way. Look in your spam folder too.
        </p>
      ) : (
        <>
          <p>Enter your email and we will send you a link to set a new one.</p>
          <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
            <Field
              label="Email"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email", EMAIL_RULE)}
            />
            <FormError>{failure}</FormError>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        </>
      )}
      <p>
        <Link to="/login" className="link">
          Back to log in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPassword;
