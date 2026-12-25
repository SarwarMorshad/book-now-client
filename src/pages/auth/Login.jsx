import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import art from "../../assets/art/login.webp";
import { homeFor, useAuth } from "../../auth/AuthContext";
import GoogleButton from "../../auth/GoogleButton";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { Field, FormError, PasswordField } from "../../components/Form";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";
import { EMAIL_RULE } from "../../utils/email";

const Login = () => {
  const { user, logIn } = useAuth();
  const navigate = useNavigate();
  const from = useLocation().state?.from;
  const [failure, setFailure] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  // Runs after logging in too, so people go back to the page that sent them here.
  if (user) return <Navigate to={from ?? homeFor(user)} replace />;

  const onEnter = (person) => {
    if (!person) navigate("/check-email");
  };
  const onFail = (error) => setFailure(authErrorText(error));
  const submit = ({ email, password }) => {
    setFailure("");
    return logIn(email, password).then(onEnter, onFail);
  };

  return (
    <AuthLayout line="Your tickets are waiting" art={art}>
      <Title>Log in</Title>
      <h1 className="t-h1">Log in</h1>
      <form noValidate onSubmit={handleSubmit(submit)} className="flex flex-col gap-5">
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email", EMAIL_RULE)}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password", { required: "Enter your password." })}
        />
        <p>
          <Link to="/forgot-password" className="link">
            Forgot your password?
          </Link>
        </p>
        <FormError>{failure}</FormError>
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Logging in…" : "Log in"}
        </Button>
      </form>
      <GoogleButton disabled={isSubmitting} onEnter={onEnter} onFail={onFail} />
      <p>
        New here?{" "}
        <Link to="/register" state={{ from }} className="link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default Login;
