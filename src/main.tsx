import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import { monitoring } from "./services/monitoring";
import "./index.css";
import App from "./App";

// ── Production startup ──
monitoring.info("App booting", {
  env: (import.meta as any).env?.MODE || "unknown",
  version: "1.0.0",
  url: window.location.href,
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>
);
