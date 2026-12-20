import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import art from "../../assets/art/register.jpg";
import { homeFor, useAuth } from "../../auth/AuthContext";
import GoogleButton from "../../auth/GoogleButton";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { Field, FormError, PasswordField } from "../../components/Form";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";
import { EMAIL_RULE } from "../../utils/email";

const Register = () => {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  if (user) return <Navigate to={homeFor(user)} replace />;

  const onFail = (error) => setFailure(authErrorText(error));
  const submit = (person) => {
    setFailure("");
    return signUp({ ...person, name: person.name.trim() }).then(() => navigate("/check-email"), onFail);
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
          {...register("name", { validate: (name) => name.trim().length > 1 || "Enter your full name." })}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          hint="We send a link here to check it is yours."
          error={errors.email?.message}
          {...register("email", EMAIL_RULE)}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register("password", {
            required: "Choose a password.",
            minLength: { value: 8, message: "Use at least 8 characters." },
          })}
        />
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
