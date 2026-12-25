import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import art from "../../assets/art/register.webp";
import { homeFor, useAuth } from "../../auth/AuthContext";
import GoogleButton from "../../auth/GoogleButton";
import NewPassword from "../../auth/NewPassword";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { Field, FormError } from "../../components/Form";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";
import { EMAIL_RULE } from "../../utils/email";

const Register = () => {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [failure, setFailure] = useState("");
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  if (user) return <Navigate to={from ?? homeFor(user)} replace />;

  const onFail = (error) => setFailure(authErrorText(error));
  const submit = ({ name, email, password }) => {
    setFailure("");
    return signUp({ name: name.trim(), email, password }).then(() => navigate("/check-email"), onFail);
  };

  return (
    <AuthLayout line="Every ticket in one place" art={art}>
      <Title>Create an account</Title>
      <h1 className="t-h1">Create an account</h1>
      <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <Field
          label="Full name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name", {
            deps: ["password"],
            validate: (name) => name.trim().length > 1 || "Enter your full name.",
          })}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          hint="We send a link here to check it is yours."
          error={errors.email?.message}
          {...register("email", { ...EMAIL_RULE, deps: ["password"] })}
        />
        <NewPassword control={control} register={register} errors={errors} />
        <FormError>{failure}</FormError>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating your account…" : "Create account"}
        </Button>
      </form>
      <GoogleButton disabled={isSubmitting} onEnter={() => {}} onFail={onFail} />
      <p>
        Have an account?{" "}
        <Link to="/login" className="link">
          Log in
        </Link>
      </p>
      <p className="t-small text-mute">
        Want to sell tickets? Create an account first. An admin then turns on selling for you.
      </p>
    </AuthLayout>
  );
};

export default Register;
