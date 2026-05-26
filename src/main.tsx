import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Conditionally register service worker for PWA (only when plugin is active)
async function registerServiceWorker() {
  try {
    const { registerSW } = await import('virtual:pwa-register');
    registerSW({
      onRegisteredSW(_swUrl: string, r?: ServiceWorkerRegistration) {
        if (r) {
          setInterval(() => {
            r.update();
          }, 60 * 60 * 1000);
        }
      },
      onOfflineReady() {
        console.log('App is ready for offline use');
      },
    });
  } catch {
    // PWA plugin not available — skip registration
    console.log('PWA registration skipped');
  }
}

registerServiceWorker();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
