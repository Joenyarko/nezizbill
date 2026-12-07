// frontend/src/components/InstallPrompt.jsx
// Non-blocking "Install app" floating banner for the PWA.
//  - Delayed 30s so users can use the app first, and hidden on auth/editor form routes.
//  - Android / desktop Chrome & Edge: uses the native `beforeinstallprompt` flow.
//  - iPhone / iPad (Safari): shows "Share -> Add to Home Screen" steps.
//  - Hidden when already installed (standalone) or dismissed in the last 7 days.
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, X, Share, PlusSquare, Smartphone } from 'lucide-react';

const DISMISS_KEY = 'neziz_install_dismissed_at';
const INSTALLED_KEY = 'neziz_installed';
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 30000;

function isStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

function isIos() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iPadOs = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /iphone|ipad|ipod/i.test(ua) || iPadOs;
}

function isIosSafari() {
  const ua = navigator.userAgent || '';
  return isIos() && /safari/i.test(ua) && !/crios|fxios|edgios|opios/i.test(ua);
}

function snoozed() {
  try {
    const at = Number(localStorage.getItem(DISMISS_KEY) || 0);
    return at && Date.now() - at < SNOOZE_MS;
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const { pathname } = useLocation();
  const [deferred, setDeferred] = useState(() => window.__nezizDeferredPrompt || null);
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [mode, setMode] = useState(null); // 'native' | 'ios'

  // Never cover auth or invoice editor forms
  const isFormRoute =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/forgot-password' ||
    pathname.startsWith('/invoices/new') ||
    pathname.startsWith('/invoices/edit');

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(INSTALLED_KEY) === '1' || snoozed()) return;

    const onPrompt = (e) => {
      e.preventDefault();
      window.__nezizDeferredPrompt = e;
      setDeferred(e);
    };
    const onInstalled = () => {
      try { localStorage.setItem(INSTALLED_KEY, '1'); } catch { /* ignore */ }
      window.__nezizDeferredPrompt = null;
      setReady(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    const timer = setTimeout(() => {
      if (window.__nezizDeferredPrompt) {
        setDeferred(window.__nezizDeferredPrompt);
        setMode('native');
        setReady(true);
      } else if (isIosSafari()) {
        setMode('ios');
        setReady(true);
      }
    }, SHOW_DELAY_MS);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setDismissed(true);
    setReady(false);
  };

  const install = async () => {
    const evt = deferred || window.__nezizDeferredPrompt;
    if (!evt) return dismiss();
    evt.prompt();
    try {
      const { outcome } = await evt.userChoice;
      if (outcome === 'accepted') {
        try { localStorage.setItem(INSTALLED_KEY, '1'); } catch { /* ignore */ }
      } else {
        try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
      }
    } finally {
      window.__nezizDeferredPrompt = null;
      setDeferred(null);
      setReady(false);
    }
  };

  if (!ready || dismissed || isFormRoute) return null;

  return (
    <div
      className="no-print"
      role="region"
      aria-label="Install app"
      style={{
        position: 'fixed',
        bottom: '1rem',
        right: '1rem',
        left: '1rem',
        maxWidth: '380px',
        marginLeft: 'auto',
        zIndex: 1500,
        pointerEvents: 'auto'
      }}
    >
      <div className="install-sheet card glass-panel" style={{ padding: '1.125rem', marginBottom: 0 }}>
        <button type="button" className="install-close" onClick={dismiss} aria-label="Dismiss install prompt">
          <X size={16} />
        </button>

        <div className="install-head" style={{ marginBottom: '0.875rem' }}>
          <img src="/pwa-192x192.png" alt="" className="install-icon" style={{ width: '44px', height: '44px' }} />
          <div>
            <h3 style={{ fontSize: '0.95rem' }}>Install Neziz Bill</h3>
            <p style={{ fontSize: '0.78rem' }}>
              Add to your {mode === 'ios' ? 'home screen' : 'device'} for quick, full-screen access.
            </p>
          </div>
        </div>

        {mode === 'native' && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="button" className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={install}>
              <Download size={15} /> Install App
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={dismiss}>
              Not now
            </button>
          </div>
        )}

        {mode === 'ios' && (
          <>
            <ol className="install-steps" style={{ marginBottom: '0.75rem', gap: '0.5rem' }}>
              <li style={{ fontSize: '0.78rem' }}>
                <span className="install-step-icon" style={{ width: 26, height: 26 }}><Share size={13} /></span>
                Tap <strong>Share</strong> in Safari's toolbar
              </li>
              <li style={{ fontSize: '0.78rem' }}>
                <span className="install-step-icon" style={{ width: 26, height: 26 }}><PlusSquare size={13} /></span>
                Choose <strong>Add to Home Screen</strong>
              </li>
              <li style={{ fontSize: '0.78rem' }}>
                <span className="install-step-icon" style={{ width: 26, height: 26 }}><Smartphone size={13} /></span>
                Tap <strong>Add</strong>
              </li>
            </ol>
            <button type="button" className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={dismiss}>
              Dismiss
            </button>
          </>
        )}
      </div>
    </div>
  );
}
