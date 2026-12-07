// frontend/src/components/Pricing/UpgradeModal.jsx
// Shown when the user hits a Pro-only feature or a free-plan limit.
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, Lock } from 'lucide-react';
import { useSubscription } from '../../context/SubscriptionContext';
import { useAuth } from '../../context/AuthContext';

export default function UpgradeModal() {
  const { upgrade, closeUpgrade } = useSubscription();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  if (!upgrade) return null;

  const go = () => {
    closeUpgrade();
    if (!isAuthenticated) sessionStorage.removeItem('neziz_guest_mode');
    navigate(isAuthenticated ? '/pricing' : '/register');
  };

  return (
    <div
      className="install-backdrop no-print"
      style={{ zIndex: 10000 }}
      role="dialog"
      aria-modal="true"
      onClick={closeUpgrade}
    >
      <div className="install-sheet card glass-panel" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
        <button type="button" className="install-close" onClick={closeUpgrade} aria-label="Close"><X size={18} /></button>
        <div style={{
          width: 56, height: 56, borderRadius: 16, margin: '0 auto 1rem',
          background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {upgrade.feature === 'template' ? <Lock size={26} /> : <Sparkles size={26} />}
        </div>
        <h3 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          {upgrade.title || (upgrade.feature === 'template' ? 'This template is on Pro' : 'Upgrade to Pro')}
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.55, marginBottom: '1.25rem' }}>
          {upgrade.message || 'This feature is available on the Pro plan.'}
        </p>
        <div className="install-actions">
          <button type="button" className="btn btn-primary btn-lg" onClick={go}>
            {isAuthenticated ? 'Upgrade to Pro' : 'Create an account'}
          </button>
          <button type="button" className="btn btn-outline btn-lg" onClick={closeUpgrade}>Maybe later</button>
        </div>
      </div>
    </div>
  );
}
