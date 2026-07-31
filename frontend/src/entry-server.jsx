import React from 'react';
import ReactDOMServer from 'react-dom/server';
// React Router v6 moved StaticRouter to the /server package
import { StaticRouter } from "react-router-dom";
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { CurrencyProvider } from './context/CurrencyContext';
import { StreamingProductsProvider } from './context/StreamingProductsContext';
import App from './App';

export function render(url, context = {}) {
  const helmetContext = {};
  
  let html = '';
  
  try {
    // Render the app to HTML string
    html = ReactDOMServer.renderToString(
      <React.StrictMode>
        {/* Pass the request URL to the StaticRouter */}
        <StaticRouter location={url}>
          <HelmetProvider context={helmetContext}>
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
          </HelmetProvider>
        </StaticRouter>
      </React.StrictMode>
    );
    
    console.log(`[SSR] Rendered ${html.length} bytes of HTML`);
  } catch (error) {
    console.error('[entry-server] Render error:', error.message);
    console.error('[entry-server] Stack:', error.stack);
    // Return empty HTML on error - client will render
  }
  
  // Extract helmet data (meta tags, title, etc.)
  const { helmet } = helmetContext;
  
  return { html, helmet };
}