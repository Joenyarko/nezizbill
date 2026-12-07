// frontend/src/pages/DashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  ArrowUpRight, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Users, 
  Sparkles, 
  Share2, 
  Eye, 
  Copy,
  Trash2
} from 'lucide-react';
import { api } from '../services/api';
import { useBusiness } from '../context/BusinessContext';
import { useAuth } from '../context/AuthContext';
import ShareModal from '../components/Invoice/ShareModal';
import { confirmDialog, alertError, showSwalToast } from '../utils/swal';
import confetti from 'canvas-confetti';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const { activeBusiness } = useBusiness();
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState({
    total_count: 0,
    total_paid: 0,
    total_pending: 0,
    total_overdue: 0,
    total_drafts: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeShareInvoice, setActiveShareInvoice] = useState(null);

  useEffect(() => {
    async function loadDashboardData() {
      setLoading(true);
      try {
        if (isAuthenticated && activeBusiness?.id) {
          const res = await api.getInvoices({ business_id: activeBusiness?.id });
          if (res.success && res.data) {
            setInvoices(res.data.invoices || []);
            setStats(res.data.stats || {});
          }
        } else {
          // Guest / offline fallback
          const localInvoices = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
          setInvoices(localInvoices);
        }
      } catch (err) {
        console.warn('Dashboard fetch fallback to local cache:', err);
        const localInvoices = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
        setInvoices(localInvoices);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, [activeBusiness?.id, isAuthenticated]);

  const currencySymbol = activeBusiness?.currency_symbol || 'GH₵';

  // Build per-currency totals so invoices in different currencies are never added together
  const computeCurrencyTotals = (field) => {
    const serverList = field === 'paid' ? stats.paid_by_currency : stats.pending_by_currency;
    if (Array.isArray(serverList) && serverList.length > 0) return serverList;

    const map = new Map();
    invoices.forEach((inv) => {
      const code = inv.currency || activeBusiness?.currency || 'GHS';
      const sym = inv.currency_symbol || activeBusiness?.currency_symbol || 'GH₵';
      let val = 0;
      if (field === 'paid' && inv.status === 'paid') val = Number(inv.total || 0);
      if (field === 'pending' && (inv.status === 'pending' || inv.status === 'overdue')) {
        val = Number(inv.balance_due ?? inv.total ?? 0);
      }
      if (val > 0) {
        const key = `${code}|${sym}`;
        const prev = map.get(key) || { currency: code, currency_symbol: sym, amount: 0 };
        prev.amount += val;
        map.set(key, prev);
      }
    });
    const result = Array.from(map.values());
    if (result.length === 0) {
      return [{ currency: activeBusiness?.currency || 'GHS', currency_symbol: currencySymbol, amount: 0 }];
    }
    return result;
  };

  const paidTotals = computeCurrencyTotals('paid');
  const pendingTotals = computeCurrencyTotals('pending');

  const triggerCelebration = () => {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const handleDeleteInvoice = async (inv) => {
    const confirmed = await confirmDialog({
      title: `Delete invoice #${inv.invoice_number || inv.id}?`,
      text: 'This action cannot be undone.',
      confirmText: 'Yes, delete'
    });
    if (!confirmed) return;
    try {
      if (isAuthenticated && !String(inv.id).startsWith('guest-')) {
        await api.deleteInvoice(inv.id);
      }
      setInvoices(prev => prev.filter(item => String(item.id) !== String(inv.id)));
      setStats(prev => ({
        ...prev,
        total_count: Math.max(0, (prev.total_count || 1) - 1)
      }));
      const localInvoices = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      localStorage.setItem(
        'neziz_invoices',
        JSON.stringify(localInvoices.filter(item => String(item.id) !== String(inv.id)))
      );
      showSwalToast('Invoice deleted');
    } catch (err) {
      alertError('Delete failed', err.message || 'Failed to delete invoice.');
    }
  };

  return (
    <div className="container page-wrapper" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      
      {/* Welcome Hero Banner */}
      <div className="glass-panel" style={{
        borderRadius: 'var(--radius-lg)',
        background: `linear-gradient(135deg, ${activeBusiness?.primary_color || 'var(--primary)'}15, var(--bg-card))`,
        border: `1px solid ${activeBusiness?.primary_color || 'var(--primary)'}30`,
        marginBottom: '1.5rem',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            {isAuthenticated ? (
              <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'var(--primary-light)', color: 'var(--primary)' }}>
                Active Workspace
              </span>
            ) : (
              <span style={{
                fontSize: '0.6875rem',
                fontWeight: 700,
                padding: '0.2rem 0.55rem',
                borderRadius: '4px',
                background: 'rgba(234, 179, 8, 0.15)',
                border: '1px solid rgba(234, 179, 8, 0.35)',
                color: '#eab308',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                textTransform: 'uppercase',
                letterSpacing: '0.04em'
              }}>
                <Sparkles size={11} /> Guest / Demo Workspace
              </span>
            )}
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              {activeBusiness?.name || 'My Business'}{!isAuthenticated ? ' (Sample)' : ''}
            </span>
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.01em', margin: '0.25rem 0', lineHeight: 1.3 }}>
            {isAuthenticated
              ? `${(typeof window !== 'undefined' && sessionStorage.getItem('neziz_just_registered') === 'true') || !user?.last_login_at ? 'Welcome' : 'Welcome back'}, ${user?.name?.split(' ')[0] || 'Partner'} 👋`
              : 'Explore Neziz Invoice (Demo Mode) ✨'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem', margin: 0, maxWidth: '540px', lineHeight: 1.45 }}>
            {isAuthenticated
              ? (activeBusiness?.motto || 'Create, customize, and distribute high-converting invoices in seconds.')
              : 'You are testing in offline demo mode. Invoices are saved on this device. Sign in to sync across devices.'}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.625rem' }}>
          {!isAuthenticated && (
            <Link to="/login" className="btn btn-secondary btn-sm" style={{ fontWeight: 700, padding: '0.45rem 0.875rem' }}>
              Sign In
            </Link>
          )}
          <Link to="/invoices/new" className="btn btn-primary btn-sm" style={{ boxShadow: 'var(--shadow-glow)', padding: '0.45rem 0.875rem' }}>
            <Plus size={16} /> Create New Invoice
          </Link>
        </div>
      </div>

      {/* Metrics Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1.25rem',
        marginBottom: '2rem'
      }}>
        {/* Paid Revenue */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Collected</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.25rem' }}>
                {paidTotals.map((entry) => (
                  <div
                    key={entry.currency}
                    style={{
                      fontSize: paidTotals.length > 1 ? '1.25rem' : '1.625rem',
                      fontWeight: 800,
                      color: 'var(--success)',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    {entry.currency_symbol}{Number(entry.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '0.625rem', borderRadius: '10px', background: 'var(--success-bg)', color: 'var(--success)' }}>
              <CheckCircle2 size={22} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            All settled client invoices
          </div>
        </div>

        {/* Pending Receivables */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Outstanding Balance</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.25rem' }}>
                {pendingTotals.map((entry) => (
                  <div
                    key={entry.currency}
                    style={{
                      fontSize: pendingTotals.length > 1 ? '1.25rem' : '1.625rem',
                      fontWeight: 800,
                      color: 'var(--warning)',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    {entry.currency_symbol}{Number(entry.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                ))}
              </div>
            </div>
            <div style={{ padding: '0.625rem', borderRadius: '10px', background: 'var(--warning-bg)', color: 'var(--warning)' }}>
              <Clock size={22} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            Awaiting client payment
          </div>
        </div>

        {/* Total Invoices Count */}
        <div className="card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Invoices</div>
              <div style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                {stats.total_count || invoices.length || 0}
              </div>
            </div>
            <div style={{ padding: '0.625rem', borderRadius: '10px', background: 'var(--primary-light)', color: 'var(--primary)' }}>
              <FileText size={22} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            {stats.total_drafts || 0} saved in drafts
          </div>
        </div>

        {/* Quick Brand Customizer Link */}
        <Link to="/businesses" className="card" style={{ padding: '1.25rem', background: 'var(--bg-card-glass)', cursor: 'pointer', textDecoration: 'none' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Brand Settings</div>
              <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                Logo & Templates <ArrowUpRight size={16} />
              </div>
            </div>
            <div style={{ padding: '0.625rem', borderRadius: '10px', background: 'var(--info-bg)', color: 'var(--info)' }}>
              <Sparkles size={22} />
            </div>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            Update colors, signature & presets
          </div>
        </Link>

      </div>

      {/* Recent Invoices Section */}
      <div className="card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              Recent Invoices
            </h2>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0 }}>
              Latest generated invoices for {activeBusiness?.name}
            </p>
          </div>

          <Link to="/invoices" className="btn btn-outline btn-sm">
            View All Invoices
          </Link>
        </div>

        {invoices.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
            <div style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto'
            }}>
              <FileText size={28} />
            </div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, marginBottom: '0.25rem' }}>No invoices created yet</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', maxWidth: '380px', margin: '0 auto 1.25rem auto' }}>
              Create your very first branded invoice in less than 60 seconds with our custom templates!
            </p>
            <Link to="/invoices/new" className="btn btn-primary">
              <Plus size={16} /> Create First Invoice
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Invoice</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Client</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Due Date</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Total</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.slice(0, 8).map((inv) => {
                  const statusClass = `badge badge-${inv.status || 'draft'}`;
                  return (
                    <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition)' }}>
                      <td style={{ padding: '0.875rem 0.5rem' }}>
                        <Link to={`/invoices/edit/${inv.id}`} style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                          #{inv.invoice_number}
                        </Link>
                        <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Template: {inv.template || 'modern'}</div>
                      </td>
                      <td style={{ padding: '0.875rem 0.5rem' }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{inv.client_name || 'Anonymous'}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.client_email}</div>
                      </td>
                      <td style={{ padding: '0.875rem 0.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        {inv.due_date || inv.issue_date}
                      </td>
                      <td style={{ padding: '0.875rem 0.5rem', fontWeight: 800, fontFamily: 'var(--font-mono)', fontSize: '0.9375rem', color: 'var(--text-primary)' }}>
                        {inv.currency_symbol || 'GH₵'}{Number(inv.total || 0).toFixed(2)}
                      </td>
                      <td style={{ padding: '0.875rem 0.5rem' }}>
                        <span className={statusClass}>
                          {inv.status || 'draft'}
                        </span>
                      </td>
                      <td style={{ padding: '0.875rem 0.5rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            onClick={() => setActiveShareInvoice(inv)}
                            className="btn btn-secondary btn-icon btn-sm"
                            title="Share or Download PDF"
                          >
                            <Share2 size={15} />
                          </button>
                          <Link
                            to={`/invoices/edit/${inv.id}`}
                            className="btn btn-outline btn-sm"
                          >
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteInvoice(inv)}
                            className="btn btn-outline btn-icon btn-sm"
                            title="Delete Invoice"
                            style={{ color: 'var(--danger)', borderColor: 'rgba(239, 68, 68, 0.35)' }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Share Modal */}
      {activeShareInvoice && (
        <ShareModal
          isOpen={!!activeShareInvoice}
          onClose={() => setActiveShareInvoice(null)}
          invoice={activeShareInvoice}
          business={activeBusiness}
        />
      )}

    </div>
  );
}
