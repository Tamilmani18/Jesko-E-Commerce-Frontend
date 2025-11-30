// src/main.jsx
import React from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { CartProvider } from "./context/CartContext";
import { Auth0Provider } from "@auth0/auth0-react";
import { ToastProvider } from "./context/ToastContext";
import ErrorBoundary from "./components/ErrorBoundary";

// start MSW in development to mock API (no backend required)
if (import.meta.env.DEV) {
  // dynamic import so MSW is not included in prod bundle
  import("./mocks/browser")
    .then(({ worker }) => {
      worker.start({ onUnhandledRequest: "bypass" });
      console.info("MSW started (dev)");
    })
    .catch((err) => console.warn("MSW failed to start", err));
}

const authDomain = import.meta.env.VITE_AUTH0_DOMAIN;
const authClientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const authAudience = import.meta.env.VITE_AUTH0_AUDIENCE;

const authParams = { redirect_uri: window.location.origin };
if (authAudience) authParams.audience = authAudience;

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Auth0Provider
      domain={authDomain}
      clientId={authClientId}
      authorizationParams={authParams}
    >
      <CartProvider>
        <ToastProvider>
          <ErrorBoundary>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </ErrorBoundary>
        </ToastProvider>
      </CartProvider>
    </Auth0Provider>
  </React.StrictMode>
);
