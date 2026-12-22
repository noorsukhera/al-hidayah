import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    if (import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Skip if blocked by host environment
      });
    } else {
      // Clear any previously registered service worker caches in dev preview
      navigator.serviceWorker.getRegistrations().then((regs) => {
        regs.forEach((reg) => reg.unregister());
      });
      if ('caches' in window) {
        caches.keys().then((keys) => {
          keys
            .filter((key) => key.startsWith('al-hidayah-'))
            .forEach((key) => caches.delete(key));
        });
      }
    }
  });
}

createRoot(document.getElementById('root')!).render(<App />);
