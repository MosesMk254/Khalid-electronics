import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { StreamingProductsProvider } from './context/StreamingProductsContext';
import App from './App';
import ScrollToTop from './components/ScrollToTop';
import './index.css';

const GOOGLE_CLIENT_ID = '733792858777-k1rtdj04n541ckvgvqfblvgmml5uoamn.apps.googleusercontent.com';

// Hydrate the server-rendered HTML
ReactDOM.hydrateRoot(
  document.getElementById('root'),
  <React.StrictMode>
    <BrowserRouter>
      <HelmetProvider>
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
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
        </GoogleOAuthProvider>
      </HelmetProvider>
    </BrowserRouter>
  </React.StrictMode>
);
