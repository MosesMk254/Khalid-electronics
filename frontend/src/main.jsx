import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { GoogleOAuthProvider } from "@react-oauth/google";

import ReactDOM from "react-dom";

if (!ReactDOM.findDOMNode) {
  ReactDOM.findDOMNode = (instance) => {
    if (instance instanceof HTMLElement) return instance;
    if (instance && instance.getEditor) return instance.getEditor().root;
    return null;
  };
}

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { CurrencyProvider } from "./context/CurrencyContext";
import { StreamingProductsProvider } from "./context/StreamingProductsContext";

import App from "./App.jsx";
import ScrollToTop from "./components/ScrollToTop";
import "./index.css";
import { warmCache } from "./utils/preloadData";

warmCache();

const GOOGLE_CLIENT_ID =
  "733792858777-k1rtdj04n541ckvgvqfblvgmml5uoamn.apps.googleusercontent.com";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HelmetProvider>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <BrowserRouter>
          <ScrollToTop />
          <AuthProvider>
            <StreamingProductsProvider>
              <WishlistProvider>
                <CurrencyProvider>
                  <CartProvider>
                    <App />
                  </CartProvider>
                </CurrencyProvider>
              </WishlistProvider>
            </StreamingProductsProvider>
          </AuthProvider>
        </BrowserRouter>
      </GoogleOAuthProvider>
    </HelmetProvider>
  </StrictMode>,
);
