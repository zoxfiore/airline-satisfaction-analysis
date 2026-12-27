import { useEffect, useState } from "react";
import Landing from "./pages/Landing.jsx";
import Try from "./pages/Try.jsx";
import Logo from "./components/Logo.jsx";
import { GITHUB_URL, PHOTO } from "./data.js";

function useRoute() {
  const read = () => (window.location.hash.startsWith("#/try") ? "try" : "home");
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => {
      setRoute((previous) => {
        const next = read();
        if (next !== previous) window.scrollTo(0, 0);
        return next;
      });
    };
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export default function App() {
  const route = useRoute();

  return (
    <>
      <header className={`toolbar${route === "home" ? " toolbar-over-photo" : ""}`}>
        <a className="brand" href="#/" aria-label="AirSense home">
          <Logo />
          AirSense
        </a>
        <nav className="toolbar-links" aria-label="Main">
          <a href="#/">Overview</a>
          <a href="#/#how">How It Works</a>
          <a href="#/#findings">Findings</a>
        </nav>
        <a className="button button-prominent button-small" href="#/try" aria-current={route === "try" ? "page" : undefined}>
          Try It
        </a>
      </header>

      <main>{route === "try" ? <Try /> : <Landing />}</main>

      <footer className="footer">
        <p>
          Built by Zohair Rami, ENSAM Casablanca. A data analysis project (ACP, AFC, ACM) extended into a machine
          learning model trained on 95,704 passengers.
        </p>
        <p>
          Data: Airline Passenger Satisfaction, Kaggle · Photo:{" "}
          <a href={PHOTO.page} target="_blank" rel="noreferrer">
            Unsplash
          </a>{" "}
          · Code:{" "}
          <a href={GITHUB_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </p>
      </footer>
    </>
  );
}
