// frontend/src/components/Templates/TemplateCompact.jsx
import React from 'react';

export default function TemplateCompact({ invoice, business }) {
  const primaryColor = business?.primary_color || invoice?.business_primary_color || '#2563eb';
  const currency = invoice?.currency_symbol || business?.currency_symbol || '$';

  return (
    <div className="invoice-paper" style={{
      background: '#ffffff',
      color: '#0f172a',
      fontFamily: 'var(--font-sans)',
      padding: '2rem',
      borderRadius: '8px',
      maxWidth: '680px',
      margin: '0 auto',
      border: '1px dashed #cbd5e1',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
    }}>
      {/* Compact Header */}
      <div style={{ textAlign: 'center', borderBottom: '1px dashed #94a3b8', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
        {business?.logo_url ? (
          <img src={business.logo_url} alt="Logo" style={{ maxHeight: '48px', maxWidth: '160px', margin: '0 auto 0.5rem auto' }} />
        ) : (
          <div style={{ fontSize: '1.375rem', fontWeight: 800, color: primaryColor }}>{business?.name || 'Business'}</div>
        )}
        {business?.motto && <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic' }}>{business.motto}</div>}
        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.25rem' }}>
          {[business?.address, business?.city, business?.phone].filter(Boolean).join(' • ')}
        </div>
        <div style={{ fontSize: '1.125rem', fontWeight: 800, marginTop: '0.5rem', letterSpacing: '0.05em' }}>
          RECEIPT / INVOICE #{invoice?.invoice_number || 'INV-001'}
        </div>
      </div>

      {/* Meta Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', color: '#475569', marginBottom: '1rem' }}>
        <div>
          <strong>Billed To:</strong> {invoice?.client_name || 'Customer'}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div><strong>Date:</strong> {invoice?.issue_date}</div>
          <div><strong>Due:</strong> {invoice?.due_date}</div>
        </div>
      </div>

      {/* Compact Items List */}
      <div style={{ borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '0.75rem 0', marginBottom: '1rem' }}>
        {(invoice?.items && invoice.items.length > 0 ? invoice.items : [{ description: 'General Item', quantity: 1, unit_price: 50, amount: 50 }]).map((item, idx) => (
          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0', fontSize: '0.8125rem' }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{item.description}</span>
              <span style={{ color: '#64748b', fontSize: '0.75rem', marginLeft: '0.5rem' }}>x {item.quantity}</span>
            </div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
              {currency}{Number(item.amount || (item.quantity * item.unit_price)).toFixed(2)}
            </div>
          </div>
        ))}
      </div>

      {/* Compact Calculations */}
      <div style={{ fontSize: '0.8125rem', color: '#475569', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
          <span>Subtotal:</span>
          <span style={{ fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.subtotal || 0).toFixed(2)}</span>
        </div>
        {Number(invoice?.tax_amount) > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
            <span>Tax ({invoice.tax_rate}%):</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.tax_amount).toFixed(2)}</span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderTop: '1px dashed #94a3b8', marginTop: '0.35rem', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>
          <span>TOTAL DUE:</span>
          <span style={{ color: primaryColor, fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.total || 0).toFixed(2)}</span>
        </div>
      </div>

      {/* Compact Payment Details */}
      {(() => {
        const customPayment = (invoice?.payment_details || '').trim();
        if (customPayment.toLowerCase() === 'none') return null;
        const hasCustom = customPayment.length > 0;
        const hasBusinessBank = Boolean(business?.bank_name || business?.bank_account_number);
        if (!hasCustom && !hasBusinessBank) return null;

        return (
          <div style={{ background: '#f8fafc', border: '1px dashed #cbd5e1', borderRadius: '6px', padding: '0.5rem 0.75rem', marginBottom: '1rem', fontSize: '0.75rem', color: '#475569' }}>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.625rem', color: primaryColor, marginBottom: '0.15rem' }}>Payment Info</div>
            {hasCustom ? (
              <div style={{ whiteSpace: 'pre-line' }}>{customPayment}</div>
            ) : (
              <div>
                {[business?.bank_name, business?.bank_account_number, business?.bank_account_name].filter(Boolean).join(' • ')}
              </div>
            )}
          </div>
        );
      })()}

      {/* Footer message */}
      <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', borderTop: '1px dashed #cbd5e1', paddingTop: '0.75rem' }}>
        {invoice?.notes || 'Thank you for your business! Have a great day.'}
      </div>
    </div>
  );
}
