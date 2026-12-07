// frontend/src/pages/SettingsPage.jsx
import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Moon, 
  Sun, 
  Download, 
  Smartphone, 
  ShieldCheck, 
  Database, 
  User, 
  Check, 
  Sparkles,
  Coins
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useBusiness } from '../context/BusinessContext';
import { CURRENCIES } from '../utils/currencies';
import { showSwalToast, alertError } from '../utils/swal';

export default function SettingsPage() {
  const { theme, toggleTheme, isDark } = useTheme();
  const { user } = useAuth();
  const { activeBusiness, updateBusiness } = useBusiness();
  const [selectedCurrency, setSelectedCurrency] = useState(activeBusiness?.currency || 'GHS');
  const [selectedSymbol, setSelectedSymbol] = useState(activeBusiness?.currency_symbol || 'GH₵');
  const [savingCurrency, setSavingCurrency] = useState(false);

  useEffect(() => {
    if (activeBusiness) {
      setSelectedCurrency(activeBusiness.currency || 'GHS');
      setSelectedSymbol(activeBusiness.currency_symbol || 'GH₵');
    }
  }, [activeBusiness?.id, activeBusiness?.currency, activeBusiness?.currency_symbol]);

  const handleCurrencySelect = (code) => {
    const match = CURRENCIES.find((c) => c.code === code);
    setSelectedCurrency(code);
    if (match) setSelectedSymbol(match.symbol);
  };

  const handleSaveCurrency = async () => {
    if (!activeBusiness) return;
    setSavingCurrency(true);
    try {
      await updateBusiness({
        ...activeBusiness,
        currency: selectedCurrency,
        currency_symbol: selectedSymbol || selectedCurrency
      });
      showSwalToast(`Default currency set to ${selectedCurrency} (${selectedSymbol})`);
    } catch (err) {
      alertError('Update failed', err.message || 'Could not update default currency.');
    } finally {
      setSavingCurrency(false);
    }
  };

  const handleExportBackup = () => {
    const backupData = {
      user,
      businesses: JSON.parse(localStorage.getItem('neziz_businesses') || '[]'),
      invoices: JSON.parse(localStorage.getItem('neziz_invoices') || '[]'),
      clients: JSON.parse(localStorage.getItem('neziz_clients') || '[]'),
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Neziz_Invoice_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container page-wrapper" style={{ paddingTop: '2rem', paddingBottom: '3rem', maxWidth: '800px' }}>
      
      {/* Title */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
          Application Settings & Preferences
        </h1>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
          Personalize your appearance, progressive web app installation, and security.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Default Workspace Currency */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            <Coins size={20} style={{ color: 'var(--primary)' }} /> Default Currency
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Choose the default currency for <strong>{activeBusiness?.name || 'your workspace'}</strong>. This updates your dashboard totals and new invoices.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '0.875rem', alignItems: 'end', marginBottom: '1rem' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Currency</label>
              <select
                className="select"
                value={selectedCurrency}
                onChange={(e) => handleCurrencySelect(e.target.value)}
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Symbol</label>
              <input
                type="text"
                className="input"
                maxLength={10}
                value={selectedSymbol}
                onChange={(e) => setSelectedSymbol(e.target.value)}
                placeholder="e.g. GH₵, $, €"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveCurrency}
            disabled={savingCurrency}
            className="btn btn-primary btn-sm"
          >
            <Check size={15} /> {savingCurrency ? 'Saving...' : 'Save Default Currency'}
          </button>
        </div>

        {/* Appearance & Dark/Light Mode */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            <Sun size={20} style={{ color: '#f59e0b' }} /> Theme & Visual Appearance
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Switch between modern sleek Dark mode and crisp high-contrast Light mode.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <button
              type="button"
              onClick={() => { if (isDark) toggleTheme(); }}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                border: !isDark ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: !isDark ? 'var(--primary-light)' : 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ padding: '0.5rem', borderRadius: '8px', background: '#ffffff', color: '#f59e0b', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                <Sun size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Light Mode</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Crisp and clean</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => { if (!isDark) toggleTheme(); }}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                border: isDark ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: isDark ? 'var(--primary-light)' : 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ padding: '0.5rem', borderRadius: '8px', background: '#1e293b', color: '#60a5fa', boxShadow: '0 2px 5px rgba(0,0,0,0.3)' }}>
                <Moon size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>Dark Mode</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Sleek and easy on eyes</div>
              </div>
            </button>
          </div>
        </div>

        {/* PWA Mobile Installation Box */}
        <div className="card glass-panel" style={{ padding: '1.5rem', background: 'linear-gradient(135deg, var(--primary-light), var(--bg-card))' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            <Smartphone size={20} style={{ color: 'var(--primary)' }} /> Install as Mobile & Desktop App (PWA)
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.5 }}>
            Neziz Invoice is a Progressive Web App. You can install it directly on your iPhone, Android, or PC/Mac desktop for instant offline access and standalone window experience.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <div style={{ background: 'var(--bg-card)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <strong>📱 iOS Safari:</strong> Tap the Share button (<span style={{ fontSize: '0.875rem' }}>⎋</span>) and select <em>"Add to Home Screen"</em>.
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <strong>🤖 Android Chrome:</strong> Tap the 3-dots menu and select <em>"Install App"</em>.
            </div>
            <div style={{ background: 'var(--bg-card)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <strong>💻 Desktop Chrome/Edge:</strong> Click the Install icon in the browser address bar.
            </div>
          </div>
        </div>

        {/* Data Backup & Export */}
        <div className="card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            <Database size={20} style={{ color: '#10b981' }} /> Data Backup & Security
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
            Export all your business profiles, past invoice records, drafts, and client databases into a JSON backup file.
          </p>

          <button
            type="button"
            onClick={handleExportBackup}
            className="btn btn-secondary"
          >
            <Download size={16} /> Export Complete Workspace Backup (.json)
          </button>
        </div>

      </div>

    </div>
  );
}
