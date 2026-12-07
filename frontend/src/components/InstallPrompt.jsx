// frontend/src/components/InstallPrompt.jsx
// "Install app" pop-up for the PWA.
//  - Android / desktop Chrome & Edge: uses the native `beforeinstallprompt` flow.
//  - iPhone / iPad (Safari has no install API): shows "Share -> Add to Home Screen" steps.
//  - Hidden when the app is already installed (standalone) or was dismissed in the last 7 days.
import React, { useEffect, useState } from 'react';
import { Download, X, Share, PlusSquare, Smartphone } from 'lucide-react';

const DISMISS_KEY = 'neziz_install_dismissed_at';
const INSTALLED_KEY = 'neziz_installed';
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 2500;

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
  // Other iOS browsers (Chrome/Firefox/Edge) cannot add to home screen reliably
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
  const [deferred, setDeferred] = useState(() => window.__nezizDeferredPrompt || null);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState(null); // 'native' | 'ios'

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
      setVisible(false);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    const timer = setTimeout(() => {
      if (window.__nezizDeferredPrompt) {
        setDeferred(window.__nezizDeferredPrompt);
        setMode('native');
        setVisible(true);
      } else if (isIosSafari()) {
        setMode('ios');
        setVisible(true);
      }
    }, SHOW_DELAY_MS);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  // The browser may fire beforeinstallprompt after our delay already elapsed.
  useEffect(() => {
    if (deferred && !visible && !mode && !isStandalone() && !snoozed()
        && localStorage.getItem(INSTALLED_KEY) !== '1') {
      setMode('native');
      setVisible(true);
    }
  }, [deferred, visible, mode]);

  const dismiss = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch { /* ignore */ }
    setVisible(false);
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
      setVisible(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="install-backdrop no-print" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <div className="install-sheet card glass-panel">
        <button type="button" className="install-close" onClick={dismiss} aria-label="Close">
          <X size={18} />
        </button>

        <div className="install-head">
          <img src="/pwa-192x192.png" alt="" className="install-icon" />
          <div>
            <h3 id="install-title">Install Neziz Invoice</h3>
            <p>Add the app to your {mode === 'ios' ? 'home screen' : 'device'} for faster access, full-screen use and offline support.</p>
          </div>
        </div>

        {mode === 'native' && (
          <div className="install-actions">
            <button type="button" className="btn btn-primary btn-lg" onClick={install}>
              <Download size={18} /> Install App
            </button>
            <button type="button" className="btn btn-outline btn-lg" onClick={dismiss}>
              Not now
            </button>
          </div>
        )}

        {mode === 'ios' && (
          <>
            <ol className="install-steps">
              <li>
                <span className="install-step-icon"><Share size={16} /></span>
                Tap the <strong>Share</strong> button in Safari's toolbar
              </li>
              <li>
                <span className="install-step-icon"><PlusSquare size={16} /></span>
                Scroll down and choose <strong>Add to Home Screen</strong>
              </li>
              <li>
                <span className="install-step-icon"><Smartphone size={16} /></span>
                Tap <strong>Add</strong> - open Neziz Invoice from your home screen
              </li>
            </ol>
            <button type="button" className="btn btn-outline btn-lg" style={{ width: '100%' }} onClick={dismiss}>
              Got it
            </button>
          </>
        )}
      </div>
    </div>
  );
}
