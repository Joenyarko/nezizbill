// frontend/src/components/Invoice/BrandingCustomizer.jsx
import React, { useRef } from 'react';
import { Upload, Image, Sparkles, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

const PRESET_COLORS = [
  { name: 'Royal Blue', primary: '#2563eb', secondary: '#1e40af' },
  { name: 'Emerald Forest', primary: '#059669', secondary: '#065f46' },
  { name: 'Sunset Purple', primary: '#7c3aed', secondary: '#5b21b6' },
  { name: 'Ruby Crimson', primary: '#e11d48', secondary: '#9f1239' },
  { name: 'Vibrant Amber', primary: '#d97706', secondary: '#92400e' },
  { name: 'Midnight Charcoal', primary: '#1e293b', secondary: '#0f172a' },
  { name: 'Cyber Cyan', primary: '#0891b2', secondary: '#155e75' },
  { name: 'Electric Pink', primary: '#db2777', secondary: '#9d174d' },
];

export default function BrandingCustomizer({ business, onChange, onSave }) {
  const fileInputRef = useRef(null);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Convert to base64 for instant local rendering and offline/PDF rendering
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target?.result;
      onChange({ logo_url: base64Data });

      // If backend is active, also try uploading
      try {
        const formData = new FormData();
        formData.append('logo', file);
        const res = await api.uploadLogo(formData);
        if (res.success && res.data?.url) {
          onChange({ logo_url: res.data.url });
        }
      } catch (err) {
        console.warn('Backend upload skipped or failed, base64 logo preserved.');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
            <Sparkles size={18} style={{ color: 'var(--primary)' }} /> Brand Customizer & Logo
          </h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            Customize your brand logo, primary/secondary colors, and company motto.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        
        {/* Logo Upload Box */}
        <div>
          <label className="form-label">Business Logo</label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.25rem' }}>
            <div style={{
              width: '74px',
              height: '74px',
              borderRadius: 'var(--radius-md)',
              border: '2px dashed var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              background: 'var(--bg-subtle)',
              position: 'relative'
            }}>
              {business?.logo_url ? (
                <img src={business.logo_url} alt="Logo Preview" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
              ) : (
                <Image size={24} style={{ color: 'var(--text-muted)' }} />
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <input 
                ref={fileInputRef} 
                type="file" 
                accept="image/png, image/jpeg, image/svg+xml, image/webp" 
                onChange={handleLogoUpload} 
                style={{ display: 'none' }} 
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-secondary btn-sm"
              >
                <Upload size={14} /> Upload Logo
              </button>
              {business?.logo_url && (
                <button
                  type="button"
                  onClick={() => onChange({ logo_url: '' })}
                  className="btn btn-outline btn-sm"
                  style={{ color: 'var(--danger)' }}
                >
                  Remove Logo
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Color Palette Presets */}
        <div>
          <label className="form-label">Brand Color Schemes</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.35rem' }}>
            {PRESET_COLORS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                title={preset.name}
                onClick={() => onChange({ primary_color: preset.primary, secondary_color: preset.secondary })}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '8px',
                  background: `linear-gradient(135deg, ${preset.primary}, ${preset.secondary})`,
                  border: business?.primary_color === preset.primary ? '2px solid #ffffff' : '1px solid var(--border-color)',
                  boxShadow: business?.primary_color === preset.primary ? '0 0 0 2px var(--primary)' : 'none',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              />
            ))}
          </div>

          {/* Custom Hex Inputs */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <input
                type="color"
                value={business?.primary_color || '#2563eb'}
                onChange={(e) => onChange({ primary_color: e.target.value })}
                style={{ width: '32px', height: '32px', border: 'none', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
              />
              <input
                type="text"
                className="input"
                style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}
                value={business?.primary_color || '#2563eb'}
                onChange={(e) => onChange({ primary_color: e.target.value })}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <input
                type="color"
                value={business?.secondary_color || '#1e40af'}
                onChange={(e) => onChange({ secondary_color: e.target.value })}
                style={{ width: '32px', height: '32px', border: 'none', borderRadius: '6px', cursor: 'pointer', background: 'transparent' }}
              />
              <input
                type="text"
                className="input"
                style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem', fontFamily: 'var(--font-mono)' }}
                value={business?.secondary_color || '#1e40af'}
                onChange={(e) => onChange({ secondary_color: e.target.value })}
              />
            </div>
          </div>
        </div>

      </div>

      {/* Motto & Slogan */}
      <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <div>
          <label className="form-label">Business Motto / Tagline</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Innovating the Future of Business"
            value={business?.motto || ''}
            onChange={(e) => onChange({ motto: e.target.value })}
          />
        </div>
        <div>
          <label className="form-label">Business Description / Pitch</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Premier software engineering & strategic consulting"
            value={business?.description || ''}
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
}
