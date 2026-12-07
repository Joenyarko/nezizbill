// frontend/src/components/Pricing/PlanCards.jsx
// Shared by the landing page and the /pricing page.
import React from 'react';
import { Check, Sparkles, Loader2 } from 'lucide-react';

export function formatMoney(amount, currency) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

export default function PlanCards({
  plans, currency, interval, onInterval, onUpgrade, busy = false,
  isAuthenticated = false, isPro = false, expiresAt = null, proLabel
}) {
  if (!plans) return null;
  const free = plans.free;
  const pro = plans.pro;
  const monthly = pro.prices.monthly;
  const yearly = pro.prices.yearly;
  const price = interval === 'yearly' ? yearly : monthly;
  const saving = monthly > 0 ? Math.round((1 - yearly / (monthly * 12)) * 100) : 0;

  const freeFeatures = [
    `${free.limits.invoices_per_month} invoices per month`,
    `${free.limits.max_businesses} business profile`,
    '2 templates (Modern, Classic)',
    'PDF export & shareable links',
  ];
  const proFeatures = [
    'Unlimited invoices',
    `Up to ${pro.limits.max_businesses} business profiles`,
    'All templates: Executive, Creative, Cyber Tech, Compact',
    'Everything in Free',
  ];

  const ctaText = proLabel || (isPro ? 'Extend Pro' : isAuthenticated ? 'Upgrade to Pro' : 'Get Pro');

  return (
    <div>
      <div className="plan-toggle" role="group" aria-label="Billing interval">
        <button type="button" className={interval === 'monthly' ? 'active' : ''} onClick={() => onInterval('monthly')}>
          Monthly
        </button>
        <button type="button" className={interval === 'yearly' ? 'active' : ''} onClick={() => onInterval('yearly')}>
          Yearly {saving > 0 && <span className="plan-save">Save {saving}%</span>}
        </button>
      </div>

      <div className="plan-grid">
        <div className="card plan-card">
          <h3>{free.name}</h3>
          <div className="plan-price">{formatMoney(0, currency)}<span>/forever</span></div>
          <ul>
            {freeFeatures.map(f => <li key={f}><Check size={16} /> {f}</li>)}
          </ul>
          <div className="plan-current">{!isPro && isAuthenticated ? 'Your current plan' : 'Free forever'}</div>
        </div>

        <div className="card plan-card plan-card-pro">
          <div className="plan-ribbon"><Sparkles size={12} /> Most popular</div>
          <h3>{pro.name}</h3>
          <div className="plan-price">
            {formatMoney(price, currency)}<span>/{interval === 'yearly' ? 'year' : 'month'}</span>
          </div>
          {interval === 'yearly' && (
            <div className="plan-sub">That's {formatMoney(Math.round(yearly / 12), currency)}/month</div>
          )}
          <ul>
            {proFeatures.map(f => <li key={f}><Check size={16} /> {f}</li>)}
          </ul>
          {isPro && expiresAt && (
            <div className="plan-sub" style={{ marginBottom: '0.75rem' }}>
              Active until {new Date(String(expiresAt).replace(' ', 'T') + 'Z').toLocaleDateString()}
            </div>
          )}
          <button type="button" className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={onUpgrade} disabled={busy}>
            {busy ? <><Loader2 size={16} className="spin" /> Redirecting...</> : ctaText}
          </button>
          <div className="plan-note">One payment per period. No automatic renewal - renew any time and the days stack.</div>
        </div>
      </div>
    </div>
  );
}
