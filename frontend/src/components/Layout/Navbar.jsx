// frontend/src/components/Layout/Navbar.jsx
import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  Building2, 
  ChevronDown, 
  User, 
  LogOut, 
  LayoutDashboard, 
  FileText, 
  Users, 
  Settings as SettingsIcon,
  Check,
  Sparkles,
  Shield
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useBusiness } from '../../context/BusinessContext';
import { useSubscription } from '../../context/SubscriptionContext';
import ThemeToggle from './ThemeToggle';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { businesses, activeBusiness, selectBusiness } = useBusiness();
  const sub = useSubscription();
  const [bizDropdownOpen, setBizDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const bizMenuRef = useRef(null);
  const userMenuRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (bizMenuRef.current && !bizMenuRef.current.contains(e.target)) {
        setBizDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Invoices', path: '/invoices', icon: FileText },
    { name: 'Clients', path: '/clients', icon: Users },
    { name: 'Businesses', path: '/businesses', icon: Building2 },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <header className="desktop-navbar glass-panel no-print" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      borderRadius: 0,
      borderTop: 'none',
      borderLeft: 'none',
      borderRight: 'none',
      padding: '0.75rem 0'
    }}>
      <div className="container navbar-container">
        
        {/* Left: Brand Logo & Title */}
        <div className="navbar-left-section">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', textDecoration: 'none', flexShrink: 0 }}>
            <img
              src="/Neziz-logo2.png"
              alt="Neziz Digital Solutions"
              className="navbar-brand-logo"
            />
            <span className="navbar-pwa-badge">Invoice PWA</span>
          </Link>

          {/* Business Selector Pill & Guest Badge */}
          {activeBusiness && (
            <div className="navbar-biz-wrapper">
              <div ref={bizMenuRef} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setBizDropdownOpen(!bizDropdownOpen)}
                  className="btn btn-secondary btn-sm navbar-biz-btn"
                  title={activeBusiness.name}
                >
                  {activeBusiness.logo_url ? (
                    <img src={activeBusiness.logo_url} alt="Logo" style={{ width: '16px', height: '16px', borderRadius: '3px', objectFit: 'contain', flexShrink: 0 }} />
                  ) : (
                    <div style={{ width: '16px', height: '16px', borderRadius: '3px', background: activeBusiness.primary_color || 'var(--primary)', flexShrink: 0 }} />
                  )}
                  <span className="navbar-biz-name">
                    {activeBusiness.name}
                  </span>
                  <ChevronDown size={13} style={{ opacity: 0.6, flexShrink: 0 }} />
                </button>

                {/* Business Dropdown Menu */}
                {bizDropdownOpen && (
                  <div className="card glass-panel" style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '240px',
                    padding: '0.5rem',
                    zIndex: 100,
                    boxShadow: 'var(--shadow-xl)'
                  }}>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', padding: '0.25rem 0.5rem 0.5rem' }}>
                      {isAuthenticated ? 'Switch Business' : 'Demo Business (Offline)'}
                    </div>
                    {businesses.map(b => (
                      <button
                        key={b.id}
                        onClick={() => {
                          selectBusiness(b);
                          setBizDropdownOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: '100%',
                          padding: '0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          background: activeBusiness.id === b.id ? 'var(--primary-light)' : 'transparent',
                          border: 'none',
                          textAlign: 'left',
                          cursor: 'pointer',
                          color: activeBusiness.id === b.id ? 'var(--primary)' : 'var(--text-primary)',
                          fontSize: '0.8125rem',
                          fontWeight: 600
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                          <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: b.primary_color || 'var(--primary)' }} />
                          <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>{b.name}</span>
                        </div>
                        {activeBusiness.id === b.id && <Check size={14} />}
                      </button>
                    ))}
                    <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '0.5rem', paddingTop: '0.5rem' }}>
                      <Link
                        to="/businesses"
                        onClick={() => setBizDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.75rem',
                          color: 'var(--primary)',
                          padding: '0.35rem 0.5rem',
                          fontWeight: 600,
                          textDecoration: 'none'
                        }}
                      >
                        <Plus size={14} /> Add or Manage Businesses
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {!isAuthenticated && (
                <span
                  className="navbar-guest-badge"
                  title="Guest / Demo Mode: Invoices and settings are stored locally on this device. Sign in to sync across devices."
                >
                  <Sparkles size={11} /> Guest / Demo
                </span>
              )}
            </div>
          )}
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="desktop-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          {navLinks.map(link => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  padding: '0.5rem 0.875rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.875rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  transition: 'var(--transition)'
                }}
              >
                <Icon size={16} />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions, New Invoice Button & Profile / Theme */}
        <div className="navbar-right-section">
          {isAuthenticated && (
            <Link
              to="/pricing"
              className="btn btn-sm"
              style={{
                background: sub?.isPro ? 'var(--success-bg)' : 'var(--primary-light)',
                color: sub?.isPro ? 'var(--success)' : 'var(--primary)',
                border: `1px solid ${sub?.isPro ? 'rgba(16,185,129,0.25)' : 'rgba(225,29,72,0.25)'}`,
                fontWeight: 700
              }}
            >
              <Sparkles size={13} />
              <span>{sub?.isPro ? 'Pro' : 'Upgrade'}</span>
            </Link>
          )}
          
          <Link to="/invoices/new" className="btn btn-primary btn-sm navbar-create-btn" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <Plus size={16} />
            <span>Create Invoice</span>
          </Link>

          <ThemeToggle />

          {/* User Menu */}
          {isAuthenticated ? (
            <div ref={userMenuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="btn btn-secondary btn-icon"
                title="Account Settings"
                style={{ borderRadius: 'var(--radius-full)' }}
              >
                <User size={18} />
              </button>

              {userDropdownOpen && (
                <div className="card glass-panel" style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  right: 0,
                  minWidth: '200px',
                  padding: '0.5rem',
                  zIndex: 100,
                  boxShadow: 'var(--shadow-xl)'
                }}>
                  <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{user?.name || 'Business Owner'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.email}</div>
                  </div>
                  <Link
                    to="/pricing"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      fontSize: '0.8125rem',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--primary)',
                      fontWeight: 600
                    }}
                  >
                    <Sparkles size={16} /> {sub?.isPro ? 'Pro Plan & Billing' : 'Upgrade to Pro'}
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      fontSize: '0.8125rem',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--text-primary)'
                    }}
                  >
                    <SettingsIcon size={16} /> Account & Branding
                  </Link>
                  {Boolean(user?.is_admin) && (
                    <Link
                      to="/admin"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem',
                        fontSize: '0.8125rem',
                        borderRadius: 'var(--radius-sm)',
                        color: 'var(--admin)',
                        fontWeight: 600
                      }}
                    >
                      <Shield size={16} /> Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setUserDropdownOpen(false);
                      navigate('/login');
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem',
                      fontSize: '0.8125rem',
                      borderRadius: 'var(--radius-sm)',
                      color: 'var(--danger)',
                      background: 'none',
                      border: 'none',
                      width: '100%',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={16} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-outline btn-sm">
              Sign In
            </Link>
          )}

        </div>

      </div>
    </header>
  );
}
