import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import art from "../../assets/art/inbox.webp";
import { useAuth } from "../../auth/AuthContext";
import EnterHome from "../../auth/EnterHome";
import { authErrorText } from "../../auth/authErrors";
import Button from "../../components/Button";
import { FormError } from "../../components/Form";
import Loading from "../../components/Loading";
import Title from "../../components/Title";
import AuthLayout from "../../layouts/AuthLayout";
import { auth } from "../../utils/firebase";

const Inbox = () => {
  const { sendConfirmation, enterIfConfirmed, logOut } = useAuth();
  const [email] = useState(() => auth.currentUser?.email);
  const send = useMutation({ mutationFn: sendConfirmation });
  // The link often opens in another tab or on a phone, so keep asking while this page is in view.
  const check = useQuery({
    queryKey: ["email-confirmed", email],
    queryFn: enterIfConfirmed,
    enabled: Boolean(email),
    refetchInterval: 4000,
    refetchOnWindowFocus: "always",
    retry: false,
    gcTime: 0,
  });

  if (!email) return <Navigate to="/login" replace />;

  return (
    <AuthLayout line="One step left" art={art}>
      <Title>Check your inbox</Title>
      <h1 className="t-h1">Check your inbox</h1>
      <p className="break-words">
        We sent a link to {email}. Open it to confirm your email. This page then logs you in by itself.
      </p>
      <Button className="w-full" disabled={send.isPending} onClick={() => send.mutate()}>
        {send.isPending ? "Sending…" : "Send the link again"}
      </Button>
      {send.isSuccess && (
        <p role="status" className="font-semibold">
          Sent again. It can take a few minutes.
        </p>
      )}
      <FormError>
        {(send.isError && authErrorText(send.error)) || (check.isError && authErrorText(check.error))}
      </FormError>
      <Button to="/register" variant="quiet" className="w-full" onClick={() => logOut()}>
        Use a different email
      </Button>
      <p className="t-small text-mute">Nothing there? Look in your spam folder.</p>
    </AuthLayout>
  );
};

const CheckEmail = () => {
  const { user, loading } = useAuth();
  if (user) return <EnterHome message="Email confirmed. You are logged in." />;
  return loading ? <Loading /> : <Inbox />;
};

export default CheckEmail;
