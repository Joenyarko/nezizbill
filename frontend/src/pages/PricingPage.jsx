// frontend/src/pages/PricingPage.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSubscription } from '../context/SubscriptionContext';
import PlanCards from '../components/Pricing/PlanCards';

export default function PricingPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { status, isPro } = useSubscription();
  const [plans, setPlans] = useState(null);
  const [meta, setMeta] = useState({ currency: 'GHS', payments_enabled: false });
  const [interval, setInterval] = useState('monthly');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getPlans()
      .then(res => {
        if (res.success) {
          setPlans(res.data.plans);
          setMeta({ currency: res.data.currency, payments_enabled: res.data.payments_enabled });
        }
      })
      .catch(() => setError('Could not load pricing. Please check your connection.'));
  }, []);

  const handleUpgrade = async () => {
    setError('');
    if (!isAuthenticated) {
      sessionStorage.removeItem('neziz_guest_mode');
      navigate('/register');
      return;
    }
    setBusy(true);
    try {
      const res = await api.startCheckout(interval);
      const url = res?.data?.authorization_url;
      if (res.success && typeof url === 'string' && url.startsWith('https://')) {
        window.location.href = url;   // hosted Paystack checkout
        return;
      }
      setError(res.message || 'Could not start checkout.');
    } catch (e) {
      setError(e.message || 'Could not start checkout.');
    }
    setBusy(false);
  };

  return (
    <div className="container page-wrapper" style={{ paddingTop: '2rem', paddingBottom: '4rem', maxWidth: '980px' }}>
      <Link to={isAuthenticated ? '/' : '/welcome'} className="btn btn-outline btn-sm" style={{ marginBottom: '1.5rem' }}>
        <ArrowLeft size={14} /> Back
      </Link>

      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>
          Simple pricing for every business
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          Start free. Upgrade to Pro for unlimited invoices and every template.
        </p>
      </div>

      {error && (
        <div className="plan-error"><AlertCircle size={16} /> {error}</div>
      )}
      {plans && !meta.payments_enabled && isAuthenticated && (
        <div className="plan-error" style={{ background: 'var(--warning-bg)', color: 'var(--warning)', borderColor: 'var(--warning)' }}>
          <AlertCircle size={16} /> Online payments are not enabled yet. Please contact support to subscribe.
        </div>
      )}

      {!plans && !error && <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '3rem' }}>Loading plans...</div>}

      <PlanCards
        plans={plans}
        currency={meta.currency}
        interval={interval}
        onInterval={setInterval}
        onUpgrade={handleUpgrade}
        busy={busy}
        isAuthenticated={isAuthenticated}
        isPro={isPro}
        expiresAt={status?.expires_at}
        proLabel={!isAuthenticated ? 'Create account to upgrade' : undefined}
      />

      {isAuthenticated && status && !isPro && status.was_pro && (
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '1.5rem', fontSize: '0.875rem' }}>
          Your Pro plan has expired. Your invoices are safe and still viewable - renew to create more and use premium templates again.
        </p>
      )}
    </div>
  );
}
