// frontend/src/components/Templates/TemplateTech.jsx
import React from 'react';

export default function TemplateTech({ invoice, business }) {
  const primaryColor = business?.primary_color || invoice?.business_primary_color || '#06b6d4';
  const currency = invoice?.currency_symbol || business?.currency_symbol || '$';

  return (
    <div className="invoice-paper" style={{
      background: '#090d16',
      color: '#e2e8f0',
      fontFamily: 'var(--font-mono)',
      padding: '2.5rem',
      borderRadius: '12px',
      border: `1px solid ${primaryColor}40`,
      minHeight: 'auto',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      boxShadow: `0 0 30px ${primaryColor}20`
    }}>
      <div>
        {/* Cyber Tech Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: `1px solid ${primaryColor}30`, paddingBottom: '1.5rem', marginBottom: '2rem' }}>
          <div>
            <div style={{ color: primaryColor, fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em', marginBottom: '0.35rem' }}>
              // PROTOCOL_BILLING_TRANSACTION
            </div>
            {business?.logo_url ? (
              <img src={business.logo_url} alt="Logo" style={{ maxHeight: '50px', maxWidth: '180px', objectFit: 'contain', marginBottom: '0.5rem' }} />
            ) : (
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#ffffff', margin: 0, fontFamily: 'var(--font-tech)' }}>
                {business?.name || 'SYS_CORP'}
              </h2>
            )}
            {business?.motto && (
              <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                &gt; {business.motto}
              </div>
            )}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: primaryColor, letterSpacing: '0.05em' }}>
              INV#{invoice?.invoice_number || '001'}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
              <div>DATE: {invoice?.issue_date}</div>
              <div>DUE: {invoice?.due_date}</div>
              <div>STATUS: [{invoice?.status?.toUpperCase()}]</div>
            </div>
          </div>
        </div>

        {/* Client & Vendor Matrix */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem', fontSize: '0.8125rem' }}>
          <div style={{ background: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <div style={{ color: primaryColor, fontSize: '0.6875rem', fontWeight: 700, marginBottom: '0.25rem' }}>&gt; CLIENT_INFO</div>
            <div style={{ fontWeight: 700, color: '#ffffff' }}>{invoice?.client_name || 'ANONYMOUS_CLIENT'}</div>
            <div style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
              {invoice?.client_address && <div>{invoice.client_address}</div>}
              {invoice?.client_email && <div>{invoice.client_email}</div>}
            </div>
          </div>

          <div style={{ background: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <div style={{ color: primaryColor, fontSize: '0.6875rem', fontWeight: 700, marginBottom: '0.25rem' }}>&gt; VENDOR_ENTITY</div>
            <div style={{ fontWeight: 700, color: '#ffffff' }}>{business?.name}</div>
            <div style={{ color: '#94a3b8', marginTop: '0.25rem' }}>
              {business?.email && <div>{business.email}</div>}
              {business?.tax_id && <div>TAX_ID: {business.tax_id}</div>}
            </div>
          </div>
        </div>

        {/* Tech Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem', fontSize: '0.8125rem' }}>
          <thead>
            <tr style={{ background: '#111827', color: primaryColor, borderBottom: `1px solid ${primaryColor}` }}>
              <th style={{ textAlign: 'left', padding: '0.75rem', fontWeight: 700 }}># LINE_ITEM</th>
              <th style={{ textAlign: 'center', padding: '0.75rem', width: '60px' }}>QTY</th>
              <th style={{ textAlign: 'right', padding: '0.75rem', width: '110px' }}>RATE</th>
              <th style={{ textAlign: 'right', padding: '0.75rem', width: '120px' }}>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {(invoice?.items && invoice.items.length > 0 ? invoice.items : [{ description: 'Cloud Computing Infrastructure', quantity: 1, unit_price: 299, amount: 299 }]).map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #1e293b' }}>
                <td style={{ padding: '0.75rem' }}>
                  <div style={{ color: '#ffffff', fontWeight: 600 }}>{item.description}</div>
                  {item.details && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.details}</div>}
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'center', color: '#94a3b8' }}>{item.quantity}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right', color: '#94a3b8' }}>{currency}{Number(item.unit_price).toFixed(2)}</td>
                <td style={{ padding: '0.75rem', textAlign: 'right', color: '#38bdf8', fontWeight: 700 }}>
                  {currency}{Number(item.amount || (item.quantity * item.unit_price)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Tech Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
          <div style={{ width: '300px', background: '#111827', padding: '1rem', borderRadius: '8px', border: '1px solid #1f2937' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', color: '#94a3b8', fontSize: '0.8125rem' }}>
              <span>SUBTOTAL:</span>
              <span>{currency}{Number(invoice?.subtotal || 0).toFixed(2)}</span>
            </div>
            {Number(invoice?.tax_amount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', color: '#94a3b8', fontSize: '0.8125rem' }}>
                <span>TAX ({invoice.tax_rate}%):</span>
                <span>+{currency}{Number(invoice.tax_amount).toFixed(2)}</span>
              </div>
            )}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '0.5rem',
              marginTop: '0.5rem',
              borderTop: `1px solid ${primaryColor}50`,
              color: primaryColor,
              fontWeight: 800,
              fontSize: '1.125rem'
            }}>
              <span>TOTAL_NET:</span>
              <span>{currency}{Number(invoice?.total || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tech Payment Details */}
      {(() => {
        const customPayment = (invoice?.payment_details || '').trim();
        if (customPayment.toLowerCase() === 'none') return null;
        const hasCustom = customPayment.length > 0;
        const hasBusinessBank = Boolean(business?.bank_name || business?.bank_account_number);
        if (!hasCustom && !hasBusinessBank) return null;

        return (
          <div style={{ background: '#0b1120', border: '1px solid #1f2937', borderRadius: '6px', padding: '0.75rem 1rem', marginBottom: '1.5rem', fontSize: '0.75rem', color: '#94a3b8' }}>
            <div style={{ fontWeight: 800, textTransform: 'uppercase', fontSize: '0.6875rem', color: primaryColor, marginBottom: '0.25rem' }}>// REMITTANCE_INSTRUCTIONS</div>
            {hasCustom ? (
              <div style={{ whiteSpace: 'pre-line' }}>{customPayment}</div>
            ) : (
              <div>
                {business?.bank_name && <span>BANK: {business.bank_name} </span>}
                {business?.bank_account_name && <span>| ACC: {business.bank_account_name} </span>}
                {business?.bank_account_number && <span>| IBAN: {business.bank_account_number} </span>}
                {business?.bank_routing_or_swift && <span>| SWIFT: {business.bank_routing_or_swift}</span>}
              </div>
            )}
          </div>
        );
      })()}

      {/* Tech Footer */}
      <div style={{ borderTop: `1px solid ${primaryColor}30`, paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.6875rem', color: '#64748b' }}>
        <div>HASH_VERIFIED: {invoice?.public_uuid || '0x7942A8E1'}</div>
        <div>POWERED_BY_NEZIZ_PWA</div>
      </div>
    </div>
  );
}
