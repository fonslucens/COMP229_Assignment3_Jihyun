import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import auth from "./auth-helper.js";
import { signout as signoutRequest } from "../api/api-auth.js";

// Shared sign-in state for the whole app (state management requirement).
// Any component can call useAuth() to know who is signed in and whether they are admin.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => auth.isAuthenticated());

  const signIn = useCallback((data) => {
    auth.authenticate(data);
    setSession(data);
  }, []);

  const signOut = useCallback(async () => {
    await signoutRequest();
    auth.clearJWT();
    setSession(false);
  }, []);

  // If the server answers 401 (token expired after 1 hour), forget the old session.
  useEffect(() => {
    const expire = () => {
      auth.clearJWT();
      setSession(false);
    };
    window.addEventListener("auth-expired", expire);
    return () => window.removeEventListener("auth-expired", expire);
  }, []);

  const value = useMemo(() => ({
    user: session ? session.user : null,
    isSignedIn: Boolean(session),
    isAdmin: Boolean(session && session.user && session.user.role === "admin"),
    signIn,
    signOut,
  }), [session, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
