import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import './index.css';

// Offline start and "Add to Home Screen" (public/sw.js). Only in the built
// app — in dev the Service Worker would cache Vite's modules.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Without a server, IndexedDB is the only copy of the learning data. Ask the
// browser not to evict it under storage pressure (Safari otherwise clears
// site data after 7 days without a visit, unless the app is on the home
// screen).
navigator.storage?.persist?.().catch(() => {});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
