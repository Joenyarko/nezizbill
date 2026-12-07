// frontend/src/pages/SubscriptionCallbackPage.jsx
// Paystack sends the customer back here with ?reference=... We never trust the redirect:
// the server re-checks the payment with Paystack before activating Pro.
import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { useSubscription } from '../context/SubscriptionContext';

const MAX_TRIES = 8;
const RETRY_MS = 3000;

export default function SubscriptionCallbackPage() {
  const [params] = useSearchParams();
  const reference = params.get('reference') || params.get('trxref') || '';
  const { refresh } = useSubscription();
  const [state, setState] = useState(reference ? 'checking' : 'error');
  const [message, setMessage] = useState(reference ? '' : 'Missing payment reference.');
  const [sub, setSub] = useState(null);
  const started = useRef(false);

  useEffect(() => {
    if (!reference || started.current) return;
    started.current = true;
    let cancelled = false;

    (async () => {
      for (let i = 0; i < MAX_TRIES && !cancelled; i++) {
        try {
          const res = await api.verifyPayment(reference);
          if (res.success) {
            setSub(res.data);
            setState('success');
            await refresh();
            confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
            return;
          }
        } catch (e) {
          const result = e?.data?.result;
          if (result === 'failed' || result === 'mismatch') {
            setState('error');
            setMessage(e.message || 'Payment could not be verified.');
            return;
          }
          if (e?.status === 404 || e?.status === 400) {
            setState('error');
            setMessage(e.message || 'Payment not found.');
            return;
          }
          // pending / network hiccup -> retry
        }
        await new Promise(r => setTimeout(r, RETRY_MS));
      }
      if (!cancelled) {
        setState('pending');
        setMessage("We haven't received confirmation yet. If you were charged, your plan will activate automatically within a few minutes.");
      }
    })();

    return () => { cancelled = true; };
  }, [reference, refresh]);

  return (
    <div className="container page-wrapper" style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div className="card glass-panel" style={{ maxWidth: '460px', width: '100%', padding: '2.5rem', textAlign: 'center' }}>
        {state === 'checking' && (
          <>
            <Loader2 size={44} className="spin" style={{ color: 'var(--primary)', margin: '0 auto 1rem' }} />
            <h2 style={{ fontWeight: 800 }}>Confirming your payment...</h2>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Please don't close this page.</p>
          </>
        )}
        {state === 'success' && (
          <>
            <CheckCircle2 size={52} style={{ color: 'var(--success)', margin: '0 auto 1rem' }} />
            <h2 style={{ fontWeight: 800 }}>You're now on Pro!</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem' }}>
              {sub?.expires_at ? `Active until ${new Date(String(sub.expires_at).replace(' ', 'T') + 'Z').toLocaleDateString()}.` : 'Your plan is active.'}
              {' '}Unlimited invoices and all templates are unlocked.
            </p>
            <Link to="/invoices/new" className="btn btn-primary btn-lg" style={{ width: '100%' }}>Create an invoice</Link>
          </>
        )}
        {(state === 'error' || state === 'pending') && (
          <>
            <XCircle size={52} style={{ color: state === 'pending' ? 'var(--warning)' : 'var(--danger)', margin: '0 auto 1rem' }} />
            <h2 style={{ fontWeight: 800 }}>{state === 'pending' ? 'Payment pending' : 'Payment not confirmed'}</h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem' }}>{message}</p>
            <Link to="/pricing" className="btn btn-primary btn-lg" style={{ width: '100%' }}>Back to pricing</Link>
          </>
        )}
      </div>
    </div>
  );
}
