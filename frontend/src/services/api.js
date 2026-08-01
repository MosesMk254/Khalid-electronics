import axios from "axios";

// Runtime function to get API base URL
function getApiBaseUrl() {
  // In browser, check hostname
  if (typeof window !== 'undefined') {
    const isLocalhost = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1';
    const url = isLocalhost ? '/api' : 'https://khalidelectronics.co.ke/api';
    console.log('[API] Runtime URL:', url, '| hostname:', window.location.hostname);
    return url;
  }
  // On server (SSR), use an absolute URL so Node.js can resolve it
  const port = process.env.PORT || 3000;
  console.log(`[API] SSR URL: http://localhost:${port}/api`);
  return `http://localhost:${port}/api`;
}

export const API_BASE_URL = getApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    // Note: sessionStorage is undefined on the server.
    // If you need auth on SSR, you'll need to parse cookies from the request instead.
    if (typeof window !== 'undefined') {
        const token = sessionStorage.getItem("access_token");
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => {
    // Strict validation: Reject HTML responses (backend serving SPA fallback)
    const contentType = response.headers['content-type'] || '';
    
    if (contentType.includes('text/html')) {
      console.error('[API] Received HTML instead of JSON:', response.config.url);
      return Promise.reject(new Error('API returned HTML instead of JSON. Check proxy configuration.'));
    }
    
    // Reject string responses that aren't JSON
    if (typeof response.data === 'string' && !contentType.includes('application/json')) {
      console.error('[API] Received non-JSON string response:', response.config.url);
      return Promise.reject(new Error('API returned non-JSON response.'));
    }
    
    // Default to empty array for null/undefined responses (most API endpoints return arrays)
    if (response.data === undefined || response.data === null) {
      response.data = [];
    }
    
    return response;
  },
  (error) => {
    if (error.response) {
      const status = error.response.status;

      if (status === 401) {
        // Handle unauthorized
      }
    }

    return Promise.reject(error);
  },
);

export default api;