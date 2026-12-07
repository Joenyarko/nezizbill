// frontend/src/components/Templates/TemplateClassic.jsx
import React from 'react';

export default function TemplateClassic({ invoice, business }) {
  const currency = invoice?.currency_symbol || business?.currency_symbol || '$';

  return (
    <div className="invoice-paper" style={{
      background: '#ffffff',
      color: '#111827',
      fontFamily: 'var(--font-serif)',
      padding: '3rem',
      borderRadius: '4px',
      border: '2px solid #1f2937',
      minHeight: 'auto',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
    }}>
      <div>
        {/* Classic Header */}
        <div style={{ textAlign: 'center', borderBottom: '3px double #1f2937', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
          {business?.logo_url ? (
            <img src={business.logo_url} alt="Logo" style={{ maxHeight: '60px', maxWidth: '200px', margin: '0 auto 0.5rem auto', display: 'block' }} />
          ) : (
            <h1 style={{ fontSize: '2.25rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', margin: 0 }}>
              {business?.name || 'Commercial Enterprise'}
            </h1>
          )}
          {business?.motto && (
            <div style={{ fontSize: '0.9375rem', fontStyle: 'italic', color: '#4b5563', marginTop: '0.25rem' }}>
              {business.motto}
            </div>
          )}
          <div style={{ fontSize: '0.8125rem', color: '#4b5563', marginTop: '0.5rem', fontFamily: 'var(--font-sans)' }}>
            {[business?.address, business?.city, business?.state, business?.country].filter(Boolean).join(' • ')}
            {business?.phone && ` • Tel: ${business.phone}`}
            {business?.tax_id && ` • Tax ID: ${business.tax_id}`}
          </div>
        </div>

        {/* Invoice Title & Meta */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', fontFamily: 'var(--font-sans)' }}>
          <div style={{ width: '55%', border: '1px solid #9ca3af', padding: '1rem', borderRadius: '4px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#4b5563', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
              Billed To
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>{invoice?.client_name || 'Client Name'}</div>
            <div style={{ fontSize: '0.8125rem', color: '#4b5563', marginTop: '0.25rem', whiteSpace: 'pre-line' }}>
              {invoice?.client_address}
            </div>
            {invoice?.client_email && <div style={{ fontSize: '0.8125rem', color: '#4b5563' }}>Email: {invoice.client_email}</div>}
          </div>

          <div style={{ width: '40%', border: '1px solid #9ca3af', padding: '1rem', borderRadius: '4px' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: '#4b5563', borderBottom: '1px solid #e5e7eb', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
              Statement Details
            </div>
            <div style={{ fontSize: '0.8125rem', color: '#111827', lineHeight: 1.6 }}>
              <div><strong>Invoice #:</strong> {invoice?.invoice_number || 'INV-001'}</div>
              <div><strong>Date:</strong> {invoice?.issue_date || '-'}</div>
              <div><strong>Payment Due:</strong> {invoice?.due_date || '-'}</div>
              <div><strong>Status:</strong> {invoice?.status?.toUpperCase() || 'DRAFT'}</div>
            </div>
          </div>
        </div>

        {/* Traditional Bordered Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #1f2937', marginBottom: '2rem', fontFamily: 'var(--font-sans)' }}>
          <thead>
            <tr style={{ background: '#f3f4f6', borderBottom: '2px solid #1f2937' }}>
              <th style={{ textAlign: 'left', padding: '0.75rem', fontSize: '0.8125rem', fontWeight: 700, borderRight: '1px solid #1f2937' }}>Description</th>
              <th style={{ textAlign: 'center', padding: '0.75rem', fontSize: '0.8125rem', fontWeight: 700, width: '60px', borderRight: '1px solid #1f2937' }}>Qty</th>
              <th style={{ textAlign: 'right', padding: '0.75rem', fontSize: '0.8125rem', fontWeight: 700, width: '110px', borderRight: '1px solid #1f2937' }}>Unit Price</th>
              <th style={{ textAlign: 'right', padding: '0.75rem', fontSize: '0.8125rem', fontWeight: 700, width: '120px' }}>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice?.items && invoice.items.length > 0 ? invoice.items : [{ description: 'Goods / Services Provided', quantity: 1, unit_price: 150, amount: 150 }]).map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #d1d5db' }}>
                <td style={{ padding: '0.75rem', borderRight: '1px solid #1f2937' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.description}</div>
                  {item.details && <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{item.details}</div>}
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'center', borderRight: '1px solid #1f2937', fontSize: '0.875rem' }}>
                  {item.quantity}
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'right', borderRight: '1px solid #1f2937', fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                  {currency}{Number(item.unit_price).toFixed(2)}
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'right', fontWeight: 600, fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                  {currency}{Number(item.amount || (item.quantity * item.unit_price)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Ledger Calculations */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem', fontFamily: 'var(--font-sans)' }}>
          <table style={{ width: '280px', borderCollapse: 'collapse', border: '1px solid #1f2937' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', color: '#4b5563' }}>Subtotal:</td>
                <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.subtotal || 0).toFixed(2)}</td>
              </tr>
              {Number(invoice?.discount_amount) > 0 && (
                <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', color: '#10b981' }}>Discount:</td>
                  <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>-{currency}{Number(invoice.discount_amount).toFixed(2)}</td>
                </tr>
              )}
              {Number(invoice?.tax_amount) > 0 && (
                <tr style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem', color: '#4b5563' }}>Tax:</td>
                  <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.tax_amount).toFixed(2)}</td>
                </tr>
              )}
              <tr style={{ background: '#f3f4f6', fontWeight: 800 }}>
                <td style={{ padding: '0.75rem', fontSize: '0.9375rem' }}>TOTAL DUE:</td>
                <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '1rem', fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.total || 0).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Bank & Payment Instructions */}
      {(() => {
        const customPayment = (invoice?.payment_details || '').trim();
        if (customPayment.toLowerCase() === 'none') return null;
        const hasCustom = customPayment.length > 0;
        const hasBusinessBank = Boolean(business?.bank_name || business?.bank_account_number);
        if (!hasCustom && !hasBusinessBank) return null;

        return (
          <div style={{ border: '1px solid #9ca3af', padding: '0.75rem 1rem', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.8125rem', fontFamily: 'var(--font-sans)', color: '#374151' }}>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.6875rem', color: '#111827', marginBottom: '0.25rem' }}>Payment Instructions</div>
            {hasCustom ? (
              <div style={{ whiteSpace: 'pre-line' }}>{customPayment}</div>
            ) : (
              <div>
                {business?.bank_name && <span><strong>Bank:</strong> {business.bank_name} </span>}
                {business?.bank_account_name && <span>• <strong>Account:</strong> {business.bank_account_name} </span>}
                {business?.bank_account_number && <span>• <strong>Number / IBAN:</strong> {business.bank_account_number} </span>}
                {business?.bank_routing_or_swift && <span>• <strong>SWIFT:</strong> {business.bank_routing_or_swift}</span>}
              </div>
            )}
          </div>
        );
      })()}

      {/* Classic Footer */}
      <div style={{ borderTop: '1px solid #1f2937', paddingTop: '1rem', textAlign: 'center', fontSize: '0.75rem', color: '#6b7280', fontFamily: 'var(--font-sans)' }}>
        <div>Thank you for your valued patronage. Please remit payment promptly.</div>
      </div>
    </div>
  );
}
