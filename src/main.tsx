import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import "./lib/donation-tracking"; // Remove receipt capabilities before any tracking scripts run.
import App from "./App.tsx";
import "./index.css";
import "./i18n";

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
