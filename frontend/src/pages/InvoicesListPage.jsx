// frontend/src/pages/InvoicesListPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  Search, 
  Filter, 
  Share2, 
  Copy, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  Clock, 
  ExternalLink,
  FileText
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useBusiness } from '../context/BusinessContext';
import ShareModal from '../components/Invoice/ShareModal';
import { confirmDialog, alertError, showSwalToast } from '../utils/swal';
import confetti from 'canvas-confetti';

export default function InvoicesListPage() {
  const { isAuthenticated } = useAuth();
  const { activeBusiness } = useBusiness();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [shareInvoice, setShareInvoice] = useState(null);

  const fetchInvoices = async () => {
    setLoading(true);
    
    // In guest / offline mode, load directly from local storage without calling protected API
    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      let filtered = local;
      if (statusFilter !== 'all') {
        filtered = filtered.filter(i => (i.status || 'pending').toLowerCase() === statusFilter.toLowerCase());
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(i => 
          (i.invoice_number || '').toLowerCase().includes(q) ||
          (i.client_name || '').toLowerCase().includes(q)
        );
      }
      setInvoices(filtered);
      setLoading(false);
      return;
    }

    try {
      const res = await api.getInvoices({
        business_id: activeBusiness?.id,
        status: statusFilter !== 'all' ? statusFilter : '',
        search: searchQuery
      });
      if (res.success && res.data) {
        setInvoices(res.data.invoices || []);
      }
    } catch (err) {
      console.warn('API error, reading local fallback:', err);
      const local = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      setInvoices(local);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [activeBusiness?.id, statusFilter, isAuthenticated]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchInvoices();
  };

  const handleDuplicate = async (id) => {
    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      const target = local.find(i => String(i.id) === String(id));
      if (target) {
        const dup = {
          ...target,
          id: `guest-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          invoice_number: `${target.invoice_number || 'INV'}-COPY`,
          status: 'draft',
          created_at: new Date().toISOString()
        };
        localStorage.setItem('neziz_invoices', JSON.stringify([dup, ...local]));
        fetchInvoices();
      }
      return;
    }

    try {
      const res = await api.duplicateInvoice(id);
      if (res.success) {
        fetchInvoices();
      }
    } catch (err) {
      console.error('Duplicate error:', err);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await confirmDialog({
      title: 'Delete this invoice?',
      text: 'This action cannot be undone.',
      confirmText: 'Yes, delete'
    });
    if (!confirmed) return;
    
    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      const filtered = local.filter(i => String(i.id) !== String(id));
      localStorage.setItem('neziz_invoices', JSON.stringify(filtered));
      setInvoices(prev => prev.filter(i => String(i.id) !== String(id)));
      showSwalToast('Invoice deleted');
      return;
    }

    try {
      await api.deleteInvoice(id);
      setInvoices(prev => prev.filter(i => i.id !== id));
      showSwalToast('Invoice deleted');
    } catch (err) {
      console.error('Delete error:', err);
      alertError('Delete failed', err.message || 'Failed to delete invoice.');
    }
  };

  const handleMarkPaid = async (inv) => {
    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      const updated = local.map(i => {
        if (String(i.id) === String(inv.id)) {
          return {
            ...i,
            status: 'paid',
            amount_paid: i.total || inv.total,
            balance_due: 0
          };
        }
        return i;
      });
      localStorage.setItem('neziz_invoices', JSON.stringify(updated));
      confetti({ particleCount: 70, spread: 60 });
      fetchInvoices();
      return;
    }

    try {
      await api.updateInvoice({
        ...inv,
        status: 'paid',
        amount_paid: inv.total,
        balance_due: 0
      });
      confetti({ particleCount: 70, spread: 60 });
      fetchInvoices();
    } catch (err) {
      console.error('Update status error:', err);
    }
  };

  const currencySymbol = activeBusiness?.currency_symbol || '$';

  return (
    <div className="container page-wrapper" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Invoices Archive & History
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
            Manage, duplicate, and share all past invoices for {activeBusiness?.name}
          </p>
        </div>

        <Link to="/invoices/new" className="btn btn-primary">
          <Plus size={18} /> Create New Invoice
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* Search input */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem', flex: 1, minWidth: '260px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search by invoice #, client name or email..."
              className="input"
              style={{ paddingLeft: '2.25rem' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-secondary btn-sm">
            Search
          </button>
        </form>

        {/* Status Filters */}
        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', maxWidth: '100%', paddingBottom: '0.2rem' }}>
          {['all', 'pending', 'paid', 'overdue', 'draft'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`btn btn-sm ${statusFilter === st ? 'btn-primary' : 'btn-outline'}`}
              style={{ textTransform: 'capitalize', fontSize: '0.75rem' }}
            >
              {st}
            </button>
          ))}
        </div>

      </div>

      {/* Invoices List Table */}
      <div className="card" style={{ padding: '1.25rem' }}>
        {invoices.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <FileText size={36} style={{ color: 'var(--text-muted)', margin: '0 auto 0.75rem auto' }} />
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>No invoices found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {searchQuery || statusFilter !== 'all' ? 'Try adjusting your search filters.' : 'Create your first invoice to get started.'}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Invoice</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Client</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Issue / Due</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Total Amount</th>
                  <th style={{ padding: '0.75rem 0.5rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'var(--transition)' }}>
                    <td style={{ padding: '1rem 0.5rem' }}>
                      <Link to={`/invoices/edit/${inv.id}`} style={{ fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
                        #{inv.invoice_number}
                      </Link>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Template: {inv.template}
                      </div>
                    </td>

                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{inv.client_name || 'Anonymous'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.client_email}</div>
                    </td>

                    <td style={{ padding: '1rem 0.5rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      <div>Issue: {inv.issue_date}</div>
                      <div style={{ color: 'var(--text-muted)' }}>Due: {inv.due_date || '-'}</div>
                    </td>

                    <td style={{ padding: '1rem 0.5rem' }}>
                      <div style={{ fontWeight: 800, fontFamily: 'var(--font-mono)', fontSize: '1rem', color: 'var(--text-primary)' }}>
                        {inv.currency_symbol || currencySymbol}{Number(inv.total || 0).toFixed(2)}
                      </div>
                      {Number(inv.balance_due) > 0 && inv.status !== 'paid' && (
                        <div style={{ fontSize: '0.6875rem', color: '#ef4444', fontWeight: 600 }}>
                          Due: {inv.currency_symbol || currencySymbol}{Number(inv.balance_due).toFixed(2)}
                        </div>
                      )}
                    </td>

                    <td style={{ padding: '1rem 0.5rem' }}>
                      <span className={`badge badge-${inv.status || 'draft'}`}>
                        {inv.status || 'draft'}
                      </span>
                    </td>

                    <td style={{ padding: '1rem 0.5rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                        
                        {inv.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => handleMarkPaid(inv)}
                            className="btn btn-outline btn-icon btn-sm"
                            title="Mark as Paid"
                            style={{ color: 'var(--success)' }}
                          >
                            <CheckCircle size={15} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setShareInvoice(inv)}
                          className="btn btn-secondary btn-icon btn-sm"
                          title="Share / Download PDF"
                        >
                          <Share2 size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDuplicate(inv.id)}
                          className="btn btn-outline btn-icon btn-sm"
                          title="Duplicate Invoice"
                        >
                          <Copy size={15} />
                        </button>

                        <Link
                          to={`/invoices/edit/${inv.id}`}
                          className="btn btn-secondary btn-icon btn-sm"
                          title="Edit Invoice"
                        >
                          <Edit3 size={15} />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDelete(inv.id)}
                          className="btn btn-outline btn-icon btn-sm"
                          style={{ color: 'var(--danger)' }}
                          title="Delete Invoice"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Share Modal */}
      {shareInvoice && (
        <ShareModal
          isOpen={!!shareInvoice}
          onClose={() => setShareInvoice(null)}
          invoice={shareInvoice}
          business={activeBusiness}
        />
      )}

    </div>
  );
}
