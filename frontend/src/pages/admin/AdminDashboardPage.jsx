// frontend/src/pages/admin/AdminDashboardPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import {
  LayoutDashboard, Users, Building2, FileText, TrendingUp,
  DollarSign, AlertTriangle, CheckCircle2, Shield, Moon, Sun,
  LogOut, ChevronRight, Activity, Clock, Award, RefreshCw,
  ArrowUpRight, ArrowDownRight, BarChart3, Menu, X,
  Lock, Mail, AlertCircle, ArrowLeft
} from 'lucide-react';

// ─────────────────────────────────────────
// Admin Sidebar
// ─────────────────────────────────────────
function AdminSidebar({ activeSection, onNavigate }) {
  const nav = [
    { id: 'overview',   icon: LayoutDashboard, label: 'Overview' },
    { id: 'users',      icon: Users,           label: 'Users' },
    { id: 'businesses', icon: Building2,       label: 'Businesses' },
    { id: 'invoices',   icon: FileText,        label: 'All Invoices' },
    { id: 'subscriptions', icon: Award,        label: 'Subscriptions' },
  ];

  return (
    <aside className="admin-sidebar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem', paddingLeft: '0.25rem' }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          <Shield size={18} color="#ffffff" />
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '0.9rem', letterSpacing: '-0.01em' }}>Admin Panel</div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Neziz Invoice</div>
        </div>
      </div>

      <nav>
        {nav.map(item => (
          <button
            key={item.id}
            className={`admin-nav-item ${activeSection === item.id ? 'active' : ''}`}
            onClick={() => onNavigate(item.id)}
          >
            <item.icon size={17} />
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}

// ─────────────────────────────────────────
// Stat Card
// ─────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color = 'var(--primary)', trend, trendLabel }) {
  return (
    <div className="stat-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.875rem' }}>
        <div style={{
          width: '44px', height: '44px', borderRadius: '12px',
          background: `${color}18`,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon size={22} color={color} />
        </div>
        {trend !== undefined && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 700, color: trend >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.2rem' }}>{value}</div>
      <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontWeight: 600 }}>{label}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{sub}</div>}
      {trendLabel && <div style={{ fontSize: '0.6875rem', color: trend >= 0 ? 'var(--success)' : 'var(--danger)', marginTop: '0.25rem' }}>{trendLabel}</div>}
    </div>
  );
}

// ─────────────────────────────────────────
// Overview Section
// ─────────────────────────────────────────
function OverviewSection({ stats, loading }) {
  if (loading) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading stats...</div>;
  if (!stats) return null;

  const { users, businesses, invoices, revenue, top_businesses } = stats;

  const fmtMoney = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(n);

  return (
    <div>
      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={Users}      label="Total Users"    value={users.total}     sub={`${users.new_month} new this month`} color="var(--info)" />
        <StatCard icon={Building2}  label="Businesses"     value={businesses.total} color="var(--warning)" />
        <StatCard icon={FileText}   label="Invoices"       value={invoices.total}  sub={`${invoices.paid} paid`} color="var(--primary)" />
        <StatCard icon={DollarSign} label="Total Revenue"  value={fmtMoney(revenue.total)} sub={`${fmtMoney(revenue.monthly)} this month`} color="var(--success)" />
      </div>

      {/* Secondary stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={CheckCircle2}   label="Active Users"    value={users.active}   color="var(--success)" />
        <StatCard icon={Shield}         label="Admin Users"     value={users.admin}    color="var(--admin)" />
        <StatCard icon={AlertTriangle}  label="Draft Invoices"  value={invoices.draft} color="var(--warning)" />
        <StatCard icon={Activity}       label="Paid Invoices"   value={invoices.paid}  color="var(--success)" />
      </div>

      {/* Top businesses */}
      <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <Award size={18} color="var(--warning)" />
          <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Top Businesses by Invoice Volume</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Owner</th>
                <th>Invoices</th>
                <th>Total Revenue</th>
              </tr>
            </thead>
            <tbody>
              {top_businesses.map((b, i) => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      <span style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6875rem', fontWeight: 800 }}>
                        {i + 1}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{b.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{b.owner_email}</td>
                  <td><span className="badge badge-draft">{b.invoice_count} invoices</span></td>
                  <td style={{ fontWeight: 700, color: 'var(--success)' }}>{fmtMoney(b.total_revenue)}</td>
                </tr>
              ))}
              {top_businesses.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No data yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Users Section
// ─────────────────────────────────────────
function UsersSection() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, per_page: 20 });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const data = await api.get(`/api/admin/users.php?${params}`);
      setUsers(data.users || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, [page, statusFilter]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchUsers(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const toggleAction = async (userId, action) => {
    setActionLoading(userId + action);
    try {
      await api.patch(`/api/admin/toggle-user.php?id=${userId}`, { action, user_id: userId });
      fetchUsers();
    } catch (e) { console.error(e); }
    setActionLoading(null);
  };

  return (
    <div>
      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <input
          className="input"
          style={{ flex: '1', minWidth: '200px' }}
          placeholder="Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="select" style={{ width: '160px' }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="admin">Admins</option>
        </select>
        <button className="btn btn-secondary btn-icon" onClick={fetchUsers}>
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>All Users <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.8125rem' }}>({total})</span></h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Businesses</th>
                <th>Invoices</th>
                <th>Total Billed</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                        {user.name}
                        {user.is_admin && <span className="badge badge-admin">Admin</span>}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{user.business_count}</td>
                  <td style={{ fontWeight: 600 }}>{user.invoice_count}</td>
                  <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(user.total_billed)}
                  </td>
                  <td>
                    <span className={`badge ${user.is_active ? 'badge-active' : 'badge-suspended'}`}>
                      {user.is_active ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button
                        className="btn btn-sm btn-outline"
                        disabled={!!actionLoading}
                        onClick={() => toggleAction(user.id, user.is_active ? 'suspend' : 'activate')}
                        title={user.is_active ? 'Suspend user' : 'Activate user'}
                      >
                        {user.is_active ? 'Suspend' : 'Activate'}
                      </button>
                      <button
                        className="btn btn-sm btn-outline"
                        disabled={!!actionLoading}
                        onClick={() => toggleAction(user.id, user.is_admin ? 'remove_admin' : 'make_admin')}
                        title={user.is_admin ? 'Remove admin' : 'Make admin'}
                      >
                        {user.is_admin ? '- Admin' : '+ Admin'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {total > 20 && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-sm btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span style={{ padding: '0.375rem 0.75rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Page {page}</span>
            <button className="btn btn-sm btn-secondary" disabled={users.length < 20} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Businesses Section
// ─────────────────────────────────────────
function BusinessesSection() {
  const [businesses, setBusinesses] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBusinesses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, per_page: 20 });
      if (search) params.set('search', search);
      const data = await api.get(`/api/admin/businesses.php?${params}`);
      setBusinesses(data.businesses || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchBusinesses(); }, [page]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchBusinesses(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <input className="input" style={{ flex: 1 }} placeholder="Search businesses..." value={search} onChange={e => setSearch(e.target.value)} />
        <button className="btn btn-secondary btn-icon" onClick={fetchBusinesses}><RefreshCw size={16} /></button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>All Businesses <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.8125rem' }}>({total})</span></h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Owner</th>
                <th>Clients</th>
                <th>Invoices</th>
                <th>Revenue</th>
                <th>Brand</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : businesses.map(b => (
                <tr key={b.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                      {b.logo_url
                        ? <img src={b.logo_url} alt="" style={{ width: '32px', height: '32px', borderRadius: '6px', objectFit: 'contain', border: '1px solid var(--border-color)' }} />
                        : <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: b.primary_color || 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 800, color: '#fff' }}>{b.name[0]}</div>
                      }
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{b.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{b.owner_name}</td>
                  <td style={{ fontWeight: 600 }}>{b.client_count}</td>
                  <td style={{ fontWeight: 600 }}>{b.invoice_count}</td>
                  <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact' }).format(b.total_revenue)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                      <div style={{ width: '16px', height: '16px', borderRadius: '4px', background: b.primary_color || '#e11d48', border: '1px solid var(--border-color)', flexShrink: 0 }} />
                      <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{b.primary_color}</span>
                    </div>
                  </td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(b.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 20 && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-sm btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span style={{ padding: '0.375rem 0.75rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Page {page}</span>
            <button className="btn btn-sm btn-secondary" disabled={businesses.length < 20} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Invoices Section
// ─────────────────────────────────────────
function InvoicesSection() {
  const [invoices, setInvoices] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, per_page: 25 });
      if (search) params.set('search', search);
      if (statusFilter) params.set('status', statusFilter);
      const data = await api.get(`/api/admin/invoices.php?${params}`);
      setInvoices(data.invoices || []);
      setTotal(data.total || 0);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchInvoices(); }, [page, statusFilter]);
  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchInvoices(); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const statusColors = { paid: 'badge-paid', draft: 'badge-draft', pending: 'badge-pending', overdue: 'badge-overdue', cancelled: 'badge-cancelled' };

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        <input className="input" style={{ flex: 1, minWidth: '200px' }} placeholder="Search invoices..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="select" style={{ width: '160px' }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="draft">Draft</option>
          <option value="overdue">Overdue</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button className="btn btn-secondary btn-icon" onClick={fetchInvoices}><RefreshCw size={16} /></button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>All Invoices <span style={{ color: 'var(--text-muted)', fontWeight: 400, fontSize: '0.8125rem' }}>({total})</span></h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client</th>
                <th>Business</th>
                <th>Owner</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading...</td></tr>
              ) : invoices.map(inv => (
                <tr key={inv.id}>
                  <td style={{ fontWeight: 700, fontSize: '0.8125rem', fontFamily: 'monospace' }}>{inv.invoice_number}</td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{inv.client_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.client_email}</div>
                  </td>
                  <td style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{inv.business_name}</td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.owner_email}</td>
                  <td style={{ fontWeight: 700 }}>{inv.currency_symbol}{parseFloat(inv.total_amount).toFixed(2)}</td>
                  <td><span className={`badge ${statusColors[inv.status] || 'badge-draft'}`}>{inv.status}</span></td>
                  <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(inv.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 25 && (
          <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button className="btn btn-sm btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
            <span style={{ padding: '0.375rem 0.75rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Page {page}</span>
            <button className="btn btn-sm btn-secondary" disabled={invoices.length < 25} onClick={() => setPage(p => p + 1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Admin Login Gate Component
// ─────────────────────────────────────────
function AdminLoginGate() {
  const { user, login, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        if (!res.data?.user?.is_admin) {
          setError('This account does not have administrator privileges.');
        }
      } else {
        setError(res.message || 'Invalid administrator credentials.');
      }
    } catch (err) {
      setError(err.message || 'Failed to authenticate as administrator.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', display: 'flex', flexDirection: 'column' }}>
      {/* Top minimal bar */}
      <header style={{
        height: 'var(--nav-height)',
        padding: '0 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--border-color)',
        background: 'var(--bg-card)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <img src="/Neziz-logo2.png" alt="Neziz" style={{ height: '30px', width: 'auto' }} />
          <div style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            padding: '0.15rem 0.5rem',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.15), rgba(91, 33, 182, 0.25))',
            color: '#a78bfa',
            border: '1px solid rgba(124, 58, 237, 0.4)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem'
          }}>
            <Shield size={12} /> Admin Portal
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-secondary btn-icon" onClick={toggleTheme} title="Toggle theme">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link to="/" className="btn btn-outline btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ArrowLeft size={14} /> Back to App
          </Link>
        </div>
      </header>

      {/* Main Login Card */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
        <div className="card glass-panel" style={{
          maxWidth: '460px',
          width: '100%',
          padding: '2.5rem',
          borderRadius: 'var(--radius-xl)',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid rgba(124, 58, 237, 0.3)'
        }}>
          {/* Header Icon */}
          <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '16px',
              background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1rem auto',
              boxShadow: '0 8px 24px rgba(124, 58, 237, 0.35)'
            }}>
              <Shield size={28} />
            </div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em', margin: '0 0 0.35rem 0' }}>
              Administration Portal
            </h1>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.45 }}>
              Platform management, registered users, business registry, and invoice analytics.
            </p>
          </div>

          {/* Non-admin logged in warning */}
          {user && !user.is_admin && (
            <div style={{
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              borderRadius: 'var(--radius-md)',
              padding: '0.875rem 1rem',
              color: 'var(--danger)',
              fontSize: '0.8125rem',
              marginBottom: '1.5rem'
            }}>
              <div style={{ fontWeight: 700, marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <AlertTriangle size={15} /> Access Denied
              </div>
              <div>
                Logged in as <strong>{user.email}</strong>, which does not have administrative privileges.
              </div>
              <button
                type="button"
                onClick={logout}
                className="btn btn-outline btn-sm"
                style={{ marginTop: '0.625rem', borderColor: 'var(--danger)', color: 'var(--danger)', padding: '0.25rem 0.65rem', fontSize: '0.75rem' }}
              >
                Sign Out Current Account
              </button>
            </div>
          )}

          {error && (
            <div style={{
              background: 'var(--danger-bg)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 'var(--radius-md)',
              padding: '0.75rem 1rem',
              color: 'var(--danger)',
              fontSize: '0.8125rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              marginBottom: '1.25rem'
            }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Admin Email</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="email"
                  required
                  className="input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="Administrator email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Master Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  type="password"
                  required
                  className="input"
                  style={{ paddingLeft: '2.5rem' }}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #5b21b6)',
                borderColor: '#7c3aed',
                boxShadow: '0 4px 16px rgba(124, 58, 237, 0.35)',
                fontWeight: 700,
                marginTop: '0.5rem'
              }}
            >
              {loading ? 'Authenticating...' : (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <Shield size={16} /> Sign In to Admin Dashboard
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Subscriptions Section (plans, payments, manual grants)
// ─────────────────────────────────────────
function SubscriptionsSection() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [grantUserId, setGrantUserId] = useState('');
  const [grantDays, setGrantDays] = useState(30);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/api/admin/subscriptions.php');
      if (res.success) setData(res.data);
    } catch (e) {
      setError(e.message || 'Failed to load subscriptions.');
    }
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const act = async (userId, action, days) => {
    setBusy(true);
    setNote('');
    try {
      await api.post('/api/admin/subscriptions.php', { user_id: Number(userId), action, days: Number(days) || 30 });
      setNote(action === 'grant' ? 'Pro access granted.' : 'Pro access revoked.');
      await load();
    } catch (e) {
      setNote(e.message || 'Action failed.');
    }
    setBusy(false);
  };

  const money = (minor, currency) => {
    try { return new Intl.NumberFormat('en', { style: 'currency', currency }).format((minor || 0) / 100); }
    catch { return `${((minor || 0) / 100).toFixed(2)} ${currency}`; }
  };
  const fmtDate = (d) => (d ? new Date(String(d).replace(' ', 'T') + 'Z').toLocaleDateString() : '-');

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading subscriptions...</div>;
  if (error) return <div style={{ padding: '1.5rem', color: 'var(--danger)' }}>{error}</div>;
  if (!data) return null;

  return (
    <div>
      {!data.payments_enabled && (
        <div style={{ background: 'var(--warning-bg)', border: '1px solid var(--warning)', color: 'var(--warning)', borderRadius: 'var(--radius-md)', padding: '0.75rem 1rem', fontSize: '0.8125rem', marginBottom: '1.25rem' }}>
          Online payments are OFF - set <code>PAYSTACK_SECRET_KEY</code> on the server to let customers subscribe. You can still grant Pro manually below.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={Award} label="Active Pro subscribers" value={data.active_count} color="var(--success)" />
        <StatCard icon={Users} label="Ever subscribed" value={data.subscribers.length} color="var(--info)" />
        {data.revenue.length === 0 && <StatCard icon={DollarSign} label="Revenue" value="0" color="var(--primary)" />}
        {data.revenue.map(r => (
          <StatCard key={r.currency} icon={DollarSign} label={`Revenue (${r.currency})`} value={money(Number(r.total_minor), r.currency)} sub={`${r.payments} payments`} color="var(--primary)" />
        ))}
      </div>

      <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '2rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9375rem', marginBottom: '0.25rem' }}>Grant / revoke Pro manually</h3>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.875rem' }}>For bank-transfer customers, promotions or support cases. Enter the user ID from the Users tab.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
          <input className="input" style={{ maxWidth: '140px' }} type="number" min="1" placeholder="User ID" value={grantUserId} onChange={e => setGrantUserId(e.target.value)} />
          <input className="input" style={{ maxWidth: '110px' }} type="number" min="1" max="3650" value={grantDays} onChange={e => setGrantDays(e.target.value)} />
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>days</span>
          <button className="btn btn-primary btn-sm" disabled={busy || !grantUserId} onClick={() => act(grantUserId, 'grant', grantDays)}>Grant Pro</button>
          <button className="btn btn-outline btn-sm" disabled={busy || !grantUserId} onClick={() => act(grantUserId, 'revoke')}>Revoke</button>
          {note && <span style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>{note}</span>}
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Subscribers</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>ID</th><th>User</th><th>Status</th><th>Expires</th><th></th></tr></thead>
            <tbody>
              {data.subscribers.length === 0 && <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No subscribers yet.</td></tr>}
              {data.subscribers.map(s => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td><div style={{ fontWeight: 600 }}>{s.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.email}</div></td>
                  <td><span className={`badge ${s.active ? 'badge-active' : 'badge-overdue'}`}>{s.active ? 'Active' : 'Expired'}</span></td>
                  <td>{fmtDate(s.plan_expires_at)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => act(s.id, 'grant', 30)}>+30 days</button>{' '}
                    <button className="btn btn-outline btn-sm" disabled={busy} onClick={() => act(s.id, 'revoke')}>Revoke</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.9375rem' }}>Recent payments</h3>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Date</th><th>Customer</th><th>Plan</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
            <tbody>
              {data.payments.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No payments yet.</td></tr>}
              {data.payments.map(p => (
                <tr key={p.id}>
                  <td>{fmtDate(p.paid_at || p.created_at)}</td>
                  <td><div style={{ fontWeight: 600 }}>{p.name}</div><div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.email}</div></td>
                  <td style={{ textTransform: 'capitalize' }}>Pro / {p.billing_interval}</td>
                  <td>{money(p.amount, p.currency)}</td>
                  <td><span className={`badge ${p.status === 'success' ? 'badge-paid' : p.status === 'pending' ? 'badge-pending' : 'badge-overdue'}`}>{p.status}</span></td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>{p.reference}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────
// Main Admin Dashboard Page
// ─────────────────────────────────────────
export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [section, setSection] = useState('overview');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (user?.is_admin) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const data = await api.get('/api/admin/stats.php');
      if (data.success) setStats(data.stats);
    } catch (e) { console.error(e); }
    setStatsLoading(false);
  };

  const sectionTitles = {
    overview: 'Platform Overview',
    users: 'User Management',
    businesses: 'Business Registry',
    invoices: 'Invoice Monitor',
    subscriptions: 'Subscriptions',
  };

  // If not logged in as admin, show the Admin Login Gate
  if (!user?.is_admin) {
    return <AdminLoginGate />;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
      {/* Top Bar */}
      <header style={{
        height: 'var(--nav-height)',
        background: 'var(--bg-card)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1.5rem',
        gap: '1rem',
        position: 'sticky', top: 0, zIndex: 100,
        boxShadow: 'var(--shadow-sm)'
      }}>
        {/* Mobile menu toggle */}
        <button className="btn btn-secondary btn-icon" style={{ display: 'none' }} onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <img src="/Neziz-logo2.png" alt="Neziz" style={{ height: '34px', width: 'auto' }} />
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginLeft: '0.5rem' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--admin)' }} />
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--admin)' }}>Admin Panel</span>
        </div>

        <div style={{ flex: 1 }} />

        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Users size={14} /> {user?.name}
        </span>

        <button className="btn btn-secondary btn-icon" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <Link to="/" className="btn btn-outline btn-sm">
          ← App
        </Link>

        <button className="btn btn-sm" onClick={logout} style={{ background: 'var(--danger-bg)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>
          <LogOut size={14} /> Logout
        </button>
      </header>

      {/* Body */}
      <div className="admin-layout">
        <AdminSidebar activeSection={section} onNavigate={setSection} />

        <main style={{ padding: '2rem', overflow: 'hidden' }}>
          {/* Section header */}
          <div style={{ marginBottom: '1.75rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.025em' }}>{sectionTitles[section]}</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
              {section === 'overview' && 'Platform-wide metrics and business intelligence'}
              {section === 'users' && 'Manage all registered user accounts'}
              {section === 'businesses' && 'View all businesses registered on the platform'}
              {section === 'invoices' && 'Monitor all invoices across every tenant'}
              {section === 'subscriptions' && 'Pro subscribers, payments and manual access grants'}
            </p>
          </div>

          {/* Section content */}
          {section === 'overview'   && <OverviewSection stats={stats} loading={statsLoading} />}
          {section === 'users'      && <UsersSection />}
          {section === 'businesses' && <BusinessesSection />}
          {section === 'invoices'   && <InvoicesSection />}
          {section === 'subscriptions' && <SubscriptionsSection />}
        </main>
      </div>
    </div>
  );
}
