// frontend/src/components/Invoice/TemplateSelector.jsx
import React from 'react';
import { Layout, Check, Sparkles, Building, Palette, BookOpen, Terminal, ReceiptText, Lock } from 'lucide-react';
import { useSubscription } from '../../context/SubscriptionContext';

const TEMPLATES = [
  { id: 'modern', name: 'Modern Minimal', desc: 'Clean, elegant typography with subtle dividers', icon: Layout, color: '#2563eb' },
  { id: 'classic', name: 'Classic Ledger', desc: 'Traditional boxed accounting frame & formal borders', icon: BookOpen, color: '#374151' },
  { id: 'executive', name: 'Corporate Executive', desc: 'Authoritative two-tone top banner and formal grid', icon: Building, color: '#1e3a8a', pro: true },
  { id: 'creative', name: 'Creative & Bold', desc: 'Vibrant color blocks, rounded borders & modern chips', icon: Palette, color: '#ec4899', pro: true },
  { id: 'tech', name: 'Cyber Tech', desc: 'Monospaced developer style with dark cyber accents', icon: Terminal, color: '#06b6d4', pro: true },
  { id: 'compact', name: 'Compact Receipt', desc: 'Single-slip layout ideal for fast service billing', icon: ReceiptText, color: '#10b981', pro: true },
];

export default function TemplateSelector({ selectedTemplate, onSelectTemplate }) {
  const sub = useSubscription();

  const handleClick = (tmpl) => {
    const locked = tmpl.pro && (!sub || !sub.isPro);
    if (locked) {
      if (sub?.openUpgrade) {
        sub.openUpgrade({
          feature: 'template',
          title: 'This template is on Pro',
          message: `The "${tmpl.name}" template is available on the Pro plan. Upgrade to unlock all 6 templates and unlimited invoices.`
        });
      }
      return;
    }
    onSelectTemplate(tmpl.id);
  };

  return (
    <div className="card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
            <Sparkles size={18} style={{ color: 'var(--primary)' }} /> Choose Invoice Template
          </h3>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            Select from 6 bespoke business templates. All adapt to your custom brand colors.
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '0.75rem'
      }}>
        {TEMPLATES.map((tmpl) => {
          const isSelected = selectedTemplate === tmpl.id;
          const isLocked = !!(sub && !sub.canUseTemplate(tmpl.id));
          const Icon = tmpl.icon;

          return (
            <button
              key={tmpl.id}
              type="button"
              onClick={() => handleClick(tmpl)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '0.875rem',
                borderRadius: 'var(--radius-md)',
                border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                background: isSelected ? 'var(--primary-light)' : 'var(--bg-subtle)',
                opacity: isLocked ? 0.78 : 1,
                cursor: 'pointer',
                textAlign: 'left',
                position: 'relative',
                transition: 'var(--transition)'
              }}
            >
              {isSelected && !isLocked && (
                <div style={{
                  position: 'absolute',
                  top: '0.5rem',
                  right: '0.5rem',
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  background: 'var(--primary)',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Check size={12} />
                </div>
              )}

              {isLocked && (
                <div style={{
                  position: 'absolute',
                  top: '0.5rem',
                  right: '0.5rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.15rem 0.45rem',
                  borderRadius: '999px',
                  background: 'var(--primary)',
                  color: '#ffffff',
                  fontSize: '0.625rem',
                  fontWeight: 800,
                  letterSpacing: '0.04em'
                }}>
                  <Lock size={10} /> PRO
                </div>
              )}

              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: isSelected ? 'var(--primary)' : tmpl.color,
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '0.625rem'
              }}>
                <Icon size={18} />
              </div>

              <div style={{ fontWeight: 700, fontSize: '0.875rem', color: isSelected ? 'var(--primary)' : 'var(--text-primary)' }}>
                {tmpl.name}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.2rem', lineHeight: 1.3 }}>
                {tmpl.desc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
