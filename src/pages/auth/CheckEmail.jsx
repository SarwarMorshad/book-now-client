import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import art from "../../assets/art/inbox.jpg";
import { homeFor, useAuth } from "../../auth/AuthContext";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { FormError } from "../../components/Form";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";
import { auth } from "../../utils/firebase";

const CheckEmail = () => {
  const { user, sendConfirmation, logOut } = useAuth();
  const [email] = useState(() => auth.currentUser?.email);
  const send = useMutation({ mutationFn: sendConfirmation });

  if (user) return <Navigate to={homeFor(user)} replace />;
  if (!email) return <Navigate to="/login" replace />;

  return (
    <AuthLayout line="One step left" art={art}>
      <Title>Check your inbox</Title>
      <h1 className="t-h1">Check your inbox</h1>
      <p className="break-words">
        We sent a link to {email}. Open it to finish your account, then log in. You can't log in before that.
      </p>
      <Button to="/login" className="w-full">
        I opened the link
      </Button>
      <Button variant="quiet" className="w-full" disabled={send.isPending} onClick={() => send.mutate()}>
        {send.isPending ? "Sending…" : "Send the link again"}
      </Button>
      {send.isSuccess && (
        <p role="status" className="font-semibold">
          Sent again. It can take a few minutes.
        </p>
      )}
      <FormError>{send.isError && authErrorText(send.error)}</FormError>
      <Button to="/register" variant="quiet" className="w-full" onClick={() => logOut()}>
        Use a different email
      </Button>
      <p className="t-small text-mute">Nothing there? Look in your spam folder.</p>
    </AuthLayout>
  );
};

export default CheckEmail;
