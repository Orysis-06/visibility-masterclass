import { useCallback, useEffect, useState } from "react";
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigurationError,
} from "../lib/supabaseClient";
import {
  restoreOrganiserSession,
  signInOrganiser,
  signOutOrganiser,
} from "../services/authService";

export default function useAuth() {
  const [auth, setAuth] = useState(() => (
    isSupabaseConfigured && supabase
      ? { status: "checking", user: null, error: "" }
      : { status: "error", user: null, error: supabaseConfigurationError }
  ));
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    if (!isSupabaseConfigured || !supabase) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && active) {
        setAuth({ status: "unauthenticated", user: null, error: "" });
      }
    });

    restoreOrganiserSession()
      .then((user) => {
        if (active) {
          setAuth({
            status: user ? "authenticated" : "unauthenticated",
            user,
            error: "",
          });
        }
      })
      .catch((error) => {
        if (active) {
          setAuth({
            status: "error",
            user: null,
            error: error.message || "Unable to restore the organiser session.",
          });
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [retryCount]);

  const login = useCallback(async (email, password) => {
    setAuth({ status: "authenticating", user: null, error: "" });
    try {
      const user = await signInOrganiser(email, password);
      setAuth({ status: "authenticated", user, error: "" });
    } catch (error) {
      setAuth({ status: "unauthenticated", user: null, error: "" });
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOutOrganiser();
    setAuth({ status: "unauthenticated", user: null, error: "" });
  }, []);

  const retry = useCallback(() => setRetryCount((count) => count + 1), []);

  return { ...auth, login, logout, retry };
}
