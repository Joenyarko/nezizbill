// frontend/src/context/SubscriptionContext.jsx
// Mirrors the server's plan for display + UX. The server enforces every limit; this only decides what to show.
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const SubscriptionContext = createContext(null);

export const PREMIUM_TEMPLATES = ['executive', 'creative', 'tech', 'compact'];

export function SubscriptionProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState(null);
  const [upgrade, setUpgrade] = useState(null); // { message, feature } while the upgrade dialog is open

  const refresh = useCallback(async () => {
    if (!isAuthenticated) { setStatus(null); return null; }
    try {
      const res = await api.getSubscription();
      if (res.success) { setStatus(res.data); return res.data; }
    } catch { /* offline / not signed in: keep last known status */ }
    return null;
  }, [isAuthenticated]);

  useEffect(() => { refresh(); }, [refresh]);

  // api.js fires this when the server answers 402 upgrade_required
  useEffect(() => {
    const onUpgrade = (e) => {
      setUpgrade(e.detail || {});
      refresh();
    };
    window.addEventListener('neziz:upgrade', onUpgrade);
    return () => window.removeEventListener('neziz:upgrade', onUpgrade);
  }, [refresh]);

  const isPro = !!status?.is_pro;
  const premiumTemplates = status?.premium_templates || PREMIUM_TEMPLATES;

  const value = {
    status,
    isPro,
    plan: status?.plan || 'free',
    premiumTemplates,
    isPremiumTemplate: (id) => premiumTemplates.includes(String(id || '').toLowerCase()),
    canUseTemplate: (id) => isPro || !premiumTemplates.includes(String(id || '').toLowerCase()),
    refresh,
    upgrade,
    openUpgrade: (detail = {}) => setUpgrade(detail),
    closeUpgrade: () => setUpgrade(null),
  };

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export const useSubscription = () => useContext(SubscriptionContext);
