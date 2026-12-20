import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import api, { onSessionEnd, startSession } from "../services/api";
import { auth } from "../utils/firebase";
import { queryClient } from "../utils/queryClient";
import { AuthContext } from "./AuthContext";

/** Proof from Firebase of who this is. A token made before the email was confirmed still says it is not. */
const proofOf = async (account) => {
  const { token, claims } = await account.getIdTokenResult();
  return claims.email_verified ? token : account.getIdToken(true);
};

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
        await sendEmailVerification(account).catch(() => {});
        return null;
      }
      try {
        return await enterServer(account);
      } catch (error) {
        await signOut(auth);
        throw error;
      }
    };

    return {
      user,
      loading,
      logIn: async (email, password) => enter(await signInWithEmailAndPassword(auth, email, password)),
      logInWithGoogle: async () => enter(await signInWithPopup(auth, new GoogleAuthProvider())),
      signUp: async ({ name, email, password }) => {
        const { user: account } = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(account, { displayName: name });
        await sendEmailVerification(account);
      },
      sendConfirmation: () => sendEmailVerification(auth.currentUser),
      sendReset: (email) => sendPasswordResetEmail(auth, email),
      saveProfile: async ({ name, photoURL }) => {
        await api.patch("/auth/update-profile", { name, photoURL });
        await updateProfile(auth.currentUser, { displayName: name, photoURL });
        const next = { ...user, name, photoURL };
        saveUser(next);
        setUser(next);
      },
      logOut: () => signOut(auth),
    };
  }, [user, loading, enterServer]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
