// frontend/src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';

// Capture the PWA install event as early as possible: Chrome can fire it before React mounts.
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__nezizDeferredPrompt = e;
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
