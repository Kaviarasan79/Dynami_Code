import axios from 'axios';

const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const isDev = import.meta.env.DEV;

// Keep localhost as a dev-only fallback so production builds do not silently
// point at the user's machine when VITE_API_URL is missing.
const apiBaseUrl = rawApiUrl || (isDev ? 'http://localhost:5000' : '');

if (!rawApiUrl && !isDev) {
  console.error(
    '[DynamiCode] VITE_API_URL is not set at build time. API requests will hit the frontend domain (Netlify) ' +
      'and fail. Set VITE_API_URL in Netlify env vars to your backend URL, then redeploy.'
  );
}

axios.defaults.baseURL = apiBaseUrl;
axios.defaults.withCredentials = true;

axios.interceptors.response.use(
  (response) => {
    const ct = response.headers?.['content-type'] || '';
    if (typeof response.data === 'string' && response.data.trim().startsWith('<')) {
      console.error(
        '[DynamiCode] Expected JSON but got HTML. This usually means the request hit Netlify, not the API. ' +
          'VITE_API_URL is missing or wrong.',
        response.config?.url
      );
    }
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(
        `[DynamiCode] API ${error.response.status} ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
        error.response.data
      );
    } else if (error.request) {
      console.error(
        '[DynamiCode] No response from server. Check backend URL / CORS / that the server is running:',
        error.config?.url
      );
    } else {
      console.error('[DynamiCode] Request setup error:', error.message);
    }
    return Promise.reject(error);
  }
);

export default axios;
