import { useEffect, useState } from "react";
import Home from './pages/Home';
import OrganiserApp from "./pages/OrganiserApp";

function isOrganiserRoute() {
  return window.location.hash.startsWith("#/organiser");
}

export default function App() {
  const [organiserRoute, setOrganiserRoute] = useState(isOrganiserRoute);

  useEffect(() => {
    const updateRoute = () => setOrganiserRoute(isOrganiserRoute());
    window.addEventListener("hashchange", updateRoute);
    return () => window.removeEventListener("hashchange", updateRoute);
  }, []);

  return organiserRoute ? <OrganiserApp /> : <Home />;
}
