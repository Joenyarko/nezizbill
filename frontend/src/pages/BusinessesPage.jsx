import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Plus, 
  Check, 
  Trash2, 
  Edit3, 
  Sparkles, 
  Upload, 
  Palette, 
  Image, 
  CreditCard 
} from 'lucide-react';
import { useBusiness } from '../context/BusinessContext';
import { confirmDialog, showSwalToast } from '../utils/swal';
import { useAuth } from '../context/AuthContext';
import SignaturePad from '../components/Invoice/SignaturePad';
import { CURRENCIES } from '../utils/currencies';

export default function BusinessesPage() {
  const { isAuthenticated } = useAuth();
  const { businesses, activeBusiness, selectBusiness, createBusiness, updateBusiness, deleteBusiness } = useBusiness();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBiz, setEditingBiz] = useState(null);

  const initialForm = {
    name: '',
    motto: '',
    description: '',
    logo_url: '',
    primary_color: '#2563eb',
    secondary_color: '#1e40af',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: '',
    tax_id: '',
    currency: 'GHS',
    currency_symbol: 'GH₵',
    bank_name: '',
    bank_account_name: '',
    bank_account_number: '',
    bank_routing_or_swift: '',
    payment_terms: 'Payment due within 14 days of issue.',
    digital_signature: '',
    is_default: 0
  };

  const [formData, setFormData] = useState(initialForm);

  const handleOpenCreate = () => {
    setEditingBiz(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (biz) => {
    setEditingBiz(biz);
    setFormData(biz);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingBiz) {
      await updateBusiness({ ...formData, id: editingBiz.id });
    } else {
      await createBusiness(formData);
    }
    setIsModalOpen(false);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setFormData(prev => ({ ...prev, logo_url: event.target?.result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="container page-wrapper" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0, lineHeight: 1.3 }}>
            Business Profiles & Brand Identities
          </h1>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0 0' }}>
            Manage multiple business entities, distinct logos, brand colors, mottos, and bank details.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="btn btn-primary btn-sm">
          <Plus size={16} /> Add New Business
        </button>
      </div>

      {/* Guest Mode Alert Banner */}
      {!isAuthenticated && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(234, 179, 8, 0.12), rgba(245, 158, 11, 0.04))',
          border: '1px solid rgba(234, 179, 8, 0.35)',
          borderRadius: 'var(--radius-lg)',
          padding: '0.875rem 1.25rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          boxShadow: '0 4px 16px rgba(234, 179, 8, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(234, 179, 8, 0.2)',
              color: '#eab308',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Sparkles size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                Guest / Demo Workspace Active
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.1rem', lineHeight: 1.4 }}>
                "Neziz Digital Solutions" is a built-in demo profile for testing. Sign in to create your own business identities and sync to the cloud.
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/login" className="btn btn-primary btn-sm" style={{ fontWeight: 700, padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>Sign In</Link>
            <Link to="/register" className="btn btn-outline btn-sm" style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>Create Account</Link>
          </div>
        </div>
      )}

      {/* Grid of Businesses */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: '1.5rem'
      }}>
        {businesses.map((biz) => {
          const isActive = activeBusiness?.id === biz.id;

          return (
            <div
              key={biz.id}
              className="card"
              style={{
                padding: '1.5rem',
                border: isActive ? `2px solid ${biz.primary_color || 'var(--primary)'}` : '1px solid var(--border-color)',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              <div>
                {/* Top Row: Logo & Active Tag */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}>
                    {biz.logo_url ? (
                      <img src={biz.logo_url} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        background: `linear-gradient(135deg, ${biz.primary_color || 'var(--primary)'}, ${biz.secondary_color || '#1e40af'})`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 800,
                        fontSize: '1.25rem'
                      }}>
                        {biz.name?.charAt(0) || 'B'}
                      </div>
                    )}
                  </div>

                  {isActive ? (
                    isAuthenticated ? (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '999px',
                        background: 'var(--primary-light)',
                        color: 'var(--primary)',
                        fontSize: '0.75rem',
                        fontWeight: 700
                      }}>
                        <Check size={12} /> Active Workspace
                      </span>
                    ) : (
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '999px',
                        background: 'rgba(234, 179, 8, 0.15)',
                        border: '1px solid rgba(234, 179, 8, 0.4)',
                        color: '#eab308',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        letterSpacing: '0.03em'
                      }}>
                        <Sparkles size={12} /> Demo Profile (Sample)
                      </span>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => selectBusiness(biz)}
                      className="btn btn-outline btn-sm"
                    >
                      Switch To
                    </button>
                  )}
                </div>

                {/* Name & Motto */}
                <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                  {biz.name}
                </h3>
                {biz.motto && (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', fontStyle: 'italic', margin: '0.25rem 0 0.75rem 0' }}>
                    "{biz.motto}"
                  </p>
                )}

                {/* Details List */}
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.6, marginTop: '0.5rem' }}>
                  {biz.email && <div>Email: <strong style={{ color: 'var(--text-secondary)' }}>{biz.email}</strong></div>}
                  {biz.phone && <div>Tel: <strong style={{ color: 'var(--text-secondary)' }}>{biz.phone}</strong></div>}
                  {biz.tax_id && <div>Tax ID: <strong style={{ color: 'var(--text-secondary)' }}>{biz.tax_id}</strong></div>}
                  <div>Currency: <strong style={{ color: 'var(--text-secondary)' }}>{biz.currency || 'GHS'} ({biz.currency_symbol || CURRENCIES.find(c => c.code === (biz.currency || 'GHS'))?.symbol || 'GH₵'})</strong></div>
                </div>

                {/* Color Swatch */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Brand Colors:</span>
                  <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: biz.primary_color || '#2563eb' }} title="Primary Color" />
                  <div style={{ width: '20px', height: '20px', borderRadius: '4px', background: biz.secondary_color || '#1e40af' }} title="Secondary Color" />
                </div>
              </div>

              {/* Bottom Actions */}
              <div style={{
                marginTop: '1.5rem',
                paddingTop: '1rem',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(biz)}
                  className="btn btn-secondary btn-sm"
                >
                  <Edit3 size={14} /> Edit Branding
                </button>

                {businesses.length > 1 && (
                  <button
                    type="button"
                    onClick={async () => {
                      const confirmed = await confirmDialog({
                        title: `Delete "${biz.name}"?`,
                        text: 'This business profile will be permanently removed.',
                        confirmText: 'Yes, delete'
                      });
                      if (confirmed) {
                        await deleteBusiness(biz.id);
                        showSwalToast('Business deleted');
                      }
                    }}
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--danger)' }}
                    title="Delete Business"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div className="card glass-panel" style={{
            maxWidth: '680px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            padding: '2rem',
            position: 'relative'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
              {editingBiz ? 'Edit Business Branding' : 'Create New Business Profile'}
            </h2>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* Business Name & Motto */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Business / Brand Name *</label>
                  <input
                    type="text"
                    required
                    className="input"
                    placeholder="e.g. Apex Innovations LLC"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Motto / Tagline</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="e.g. Excellence In Every Detail"
                    value={formData.motto}
                    onChange={(e) => setFormData({ ...formData, motto: e.target.value })}
                  />
                </div>
              </div>

              {/* Logo & Colors */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', background: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div>
                  <label className="form-label">Business Logo</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '0.25rem' }}>
                    <div style={{ width: '50px', height: '50px', borderRadius: '8px', border: '1px solid var(--border-color)', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {formData.logo_url ? (
                        <img src={formData.logo_url} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                      ) : (
                        <Image size={20} style={{ color: 'var(--text-muted)' }} />
                      )}
                    </div>
                    <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                      <Upload size={14} /> Upload Logo
                      <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="form-label">Brand Theme Colors</label>
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <input
                        type="color"
                        value={formData.primary_color}
                        onChange={(e) => setFormData({ ...formData, primary_color: e.target.value })}
                        style={{ width: '32px', height: '32px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>{formData.primary_color}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <input
                        type="color"
                        value={formData.secondary_color}
                        onChange={(e) => setFormData({ ...formData, secondary_color: e.target.value })}
                        style={{ width: '32px', height: '32px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      />
                      <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}>{formData.secondary_color}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="billing@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Phone</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Tax ID / VAT</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="US-EIN-99201"
                    value={formData.tax_id}
                    onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Default Currency</label>
                  <select
                    className="select"
                    value={formData.currency || 'GHS'}
                    onChange={(e) => {
                      const cur = CURRENCIES.find(c => c.code === e.target.value);
                      setFormData({ 
                        ...formData, 
                        currency: cur?.code || 'GHS', 
                        currency_symbol: cur?.symbol || 'GH₵' 
                      });
                    }}
                  >
                    {CURRENCIES.map(c => (
                      <option key={c.code} value={c.code}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Bank Transfer Details */}
              <div style={{ background: 'var(--bg-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  Bank & Wire Details (For Invoices)
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
                  <input
                    type="text"
                    className="input"
                    placeholder="Bank Name (e.g. Chase Bank)"
                    value={formData.bank_name}
                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Account Name"
                    value={formData.bank_account_name}
                    onChange={(e) => setFormData({ ...formData, bank_account_name: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Account / IBAN Number"
                    value={formData.bank_account_number}
                    onChange={(e) => setFormData({ ...formData, bank_account_number: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input"
                    placeholder="Routing / SWIFT Code"
                    value={formData.bank_routing_or_swift}
                    onChange={(e) => setFormData({ ...formData, bank_routing_or_swift: e.target.value })}
                  />
                </div>
              </div>

              {/* Digital Signature */}
              <SignaturePad
                value={formData.digital_signature}
                onChange={(sig) => setFormData({ ...formData, digital_signature: sig })}
              />

              {/* Modal Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Business Profile
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
