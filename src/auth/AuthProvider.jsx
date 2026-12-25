import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  applyActionCode,
  checkActionCode,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  verifyPasswordResetCode,
} from "firebase/auth";
import api, { endSession, onSessionEnd, startSession } from "../services/api";
import { auth } from "../utils/firebase";
import { queryClient } from "../utils/queryClient";
import { AuthContext } from "./AuthContext";

/** Proof from Firebase of who this is. A token made before the email was confirmed still says it is not. */
const proofOf = async (account) => {
  const { token, claims } = await account.getIdTokenResult();
  return claims.email_verified ? token : account.getIdToken(true);
};

/** The email's link, and where Firebase's own page leads back to. */
const sendLink = (account) => sendEmailVerification(account, { url: `${window.location.origin}/check-email` });

const savedUser = () => {
  try {
    return localStorage.getItem("token") ? JSON.parse(localStorage.getItem("user")) : null;
  } catch {
    return null;
  }
};
const saveUser = (user) => localStorage.setItem("user", JSON.stringify(user));
// Trips are the same for everyone, and the open page may still be loading them.
const PUBLIC_LISTS = ["tickets", "ticket"];
const clearSaved = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  queryClient.removeQueries({ predicate: ({ queryKey }) => !PUBLIC_LISTS.includes(queryKey[0]) });
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const pending = useRef(null);

  // Logging in and the listener below can ask at the same moment. Sharing one request
  // stops the server from creating the same person twice.
  const enterServer = useCallback((account) => {
    pending.current ??= proofOf(account)
      .then((idToken) =>
        startSession({
          idToken,
          // Only for the old server. Remove once the new one is live (ROADMAP, Phase 2).
          name: account.displayName || account.email.split("@")[0],
          email: account.email,
          photoURL: account.photoURL || "",
          firebaseUid: account.uid,
        }),
      )
      .then(({ token, user: person }) => {
        localStorage.setItem("token", token);
        saveUser(person);
        setUser(person);
        return person;
      })
      .finally(() => {
        pending.current = null;
      });
    return pending.current;
  }, []);

  useEffect(() => {
    onSessionEnd(() => enterServer(auth.currentUser));
    return () => onSessionEnd(undefined);
  }, [enterServer]);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (account) => {
        if (!account?.emailVerified) {
          clearSaved();
          setUser(null);
          setLoading(false);
          return;
        }
        const saved = savedUser();
        if (saved?.email === account.email) {
          setUser(saved);
          setLoading(false);
        } else {
          clearSaved();
        }
        // Ask again even when saved: the token lasts 7 days and the role may have changed.
        await enterServer(account).catch(() => {});
        setLoading(false);
      }),
    [enterServer],
  );

  const value = useMemo(() => {
    // Gives back the person, or null when they still have to confirm their email.
    const enter = async ({ user: account }) => {
      if (!account.emailVerified) {
        // Accounts from before we asked for this never got a link. Too many tries is fine: one was sent already.
        await sendLink(account).catch(() => {});
        return null;
      }
      try {
        return await enterServer(account);
      } catch (error) {
        await signOut(auth);
        throw error;
      }
    };
    const logIn = async (email, password) => enter(await signInWithEmailAndPassword(auth, email, password));

    // Asks Firebase again, since the link may have been opened elsewhere. Gives back the person, or null.
    const enterIfConfirmed = async () => {
      const account = auth.currentUser;
      if (!account) return null;
      await account.reload();
      return account.emailVerified ? enterServer(account) : null;
    };
    const confirmEmail = async (code) => {
      try {
        const { data } = await checkActionCode(auth, code);
        await applyActionCode(auth, code);
        return data.email === auth.currentUser?.email ? await enterIfConfirmed() : null;
      } catch (error) {
        // A used link is fine when it already did its work, for example after a second click.
        const person = error.code?.endsWith("-action-code") && (await enterIfConfirmed());
        if (person) return person;
        throw error;
      }
    };

    return {
      user,
      loading,
      logIn,
      logInWithGoogle: async () => enter(await signInWithPopup(auth, new GoogleAuthProvider())),
      signUp: async ({ name, email, password }) => {
        const { user: account } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(account, { displayName: name });
        await sendLink(account);
      },
      sendConfirmation: () => sendLink(auth.currentUser),
      enterIfConfirmed,
      confirmEmail,
      emailForReset: (code) => verifyPasswordResetCode(auth, code),
      setNewPassword: (code, password) => confirmPasswordReset(auth, code, password),
      sendReset: (email) => sendPasswordResetEmail(auth, email),
      saveProfile: async ({ name, photoURL }) => {
        await api.patch("/auth/update-profile", { name, photoURL });
        await updateProfile(auth.currentUser, { displayName: name, photoURL });
        const next = { ...user, name, photoURL };
        saveUser(next);
        setUser(next);
      },
      logOut: async () => {
        const token = localStorage.getItem("token");
        await signOut(auth);
        if (token) endSession(token);
      },
    };
  }, [user, loading, enterServer]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
