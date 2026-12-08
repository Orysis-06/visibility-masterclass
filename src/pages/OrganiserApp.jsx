import { useEffect, useState } from "react";
import DashboardPage from "./DashboardPage";
import LoginPage from "./LoginPage";
import useAuth from "../hooks/useAuth";

function getOrganiserRoute() {
  return window.location.hash === "#/organiser/dashboard"
    ? "dashboard"
    : "login";
}

function AuthLoading() {
  return (
    <main className="organiser-auth-state" aria-live="polite">
      <span className="organiser-spinner" aria-hidden="true" />
      <p>Checking organiser access…</p>
    </main>
  );
}

function AuthError({ message, onRetry }) {
  return (
    <main className="organiser-auth-state">
      <section className="organiser-auth-error" role="alert">
        <h1>Dashboard unavailable</h1>
        <p>{message}</p>
        <button
          className="organiser-button organiser-button-primary"
          onClick={onRetry}
        >
          Try again
        </button>
        <a href="#home">Return to the public website</a>
      </section>
    </main>
  );
}

export default function OrganiserApp() {
  const auth = useAuth();
  const [route, setRoute] = useState(getOrganiserRoute);

  useEffect(() => {
    const updateRoute = () => setRoute(getOrganiserRoute());
    window.addEventListener("hashchange", updateRoute);
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);

  useEffect(() => {
    if (auth.status === "authenticated" && route !== "dashboard") {
      window.location.hash = "#/organiser/dashboard";
    } else if (auth.status === "unauthenticated" && route !== "login") {
      window.location.hash = "#/organiser/login";
    }
  }, [auth.status, route]);

  if (auth.status === "checking" || auth.status === "error") {
    return auth.status === "checking" ? (
      <AuthLoading />
    ) : (
      <AuthError message={auth.error} onRetry={auth.retry} />
    );
  }

  if (auth.status !== "authenticated") {
    return (
      <LoginPage
        onLogin={auth.login}
        submitting={auth.status === "authenticating"}
      />
    );
  }

  return <DashboardPage user={auth.user} onLogout={auth.logout} />;
}
