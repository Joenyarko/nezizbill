// frontend/src/components/Templates/TemplateExecutive.jsx
import React from 'react';

export default function TemplateExecutive({ invoice, business }) {
  const primaryColor = business?.primary_color || invoice?.business_primary_color || '#1e3a8a';
  const secondaryColor = business?.secondary_color || invoice?.business_secondary_color || '#0f172a';
  const currency = invoice?.currency_symbol || business?.currency_symbol || '$';

  return (
    <div className="invoice-paper" style={{
      background: '#ffffff',
      color: '#1e293b',
      fontFamily: 'var(--font-sans)',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
      minHeight: 'auto',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between'
    }}>
      <div>
        {/* Executive Header Banner */}
        <div style={{
          background: `linear-gradient(135deg, ${secondaryColor}, ${primaryColor})`,
          color: '#ffffff',
          padding: '2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            {business?.logo_url ? (
              <img 
                src={business.logo_url} 
                alt="Logo" 
                style={{ maxHeight: '60px', maxWidth: '220px', objectFit: 'contain', marginBottom: '0.5rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))' }} 
              />
            ) : (
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
                {business?.name || 'Executive Business'}
              </h2>
            )}
            {business?.motto && (
              <p style={{ margin: '0.25rem 0 0 0', opacity: 0.9, fontSize: '0.875rem', fontStyle: 'italic' }}>
                {business.motto}
              </p>
            )}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '2rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              INVOICE
            </div>
            <div style={{ fontSize: '1.125rem', fontFamily: 'var(--font-mono)', opacity: 0.95 }}>
              #{invoice?.invoice_number || 'INV-001'}
            </div>
          </div>
        </div>

        {/* Corporate Info Bar */}
        <div style={{
          background: '#f1f5f9',
          borderBottom: '2px solid #e2e8f0',
          padding: '1.25rem 2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          fontSize: '0.8125rem',
          color: '#475569'
        }}>
          <div>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', color: primaryColor, marginBottom: '0.25rem', fontSize: '0.6875rem' }}>
              Issued By
            </div>
            <div style={{ fontWeight: 700, color: '#0f172a' }}>{business?.name}</div>
            <div>{business?.address}</div>
            <div>{[business?.city, business?.state, business?.zip_code].filter(Boolean).join(', ')}</div>
            <div>{business?.email} | {business?.phone}</div>
            {business?.tax_id && <div>Tax ID: {business.tax_id}</div>}
          </div>

          <div style={{ textAlign: 'right' }}>
            <div><strong>Issue Date:</strong> {invoice?.issue_date || '-'}</div>
            <div><strong>Due Date:</strong> {invoice?.due_date || '-'}</div>
            {invoice?.po_number && <div><strong>PO Number:</strong> {invoice.po_number}</div>}
            <div style={{ marginTop: '0.35rem' }}>
              <strong>Status: </strong>
              <span style={{
                textTransform: 'uppercase',
                fontWeight: 800,
                color: invoice?.status === 'paid' ? '#10b981' : '#f59e0b'
              }}>
                {invoice?.status || 'Pending'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ padding: '2.5rem' }}>
          {/* Billed To Box */}
          <div style={{
            borderLeft: `4px solid ${primaryColor}`,
            paddingLeft: '1rem',
            marginBottom: '2rem'
          }}>
            <div style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b', letterSpacing: '0.05em' }}>
              Invoice Recipient / Client
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: '0.2rem 0' }}>
              {invoice?.client_name || 'Valued Client'}
            </div>
            <div style={{ fontSize: '0.875rem', color: '#475569', lineHeight: 1.5 }}>
              {invoice?.client_address && <div>{invoice.client_address}</div>}
              {invoice?.client_email && <div>Email: {invoice.client_email}</div>}
              {invoice?.client_phone && <div>Tel: {invoice.client_phone}</div>}
              {invoice?.client_tax_id && <div>Tax ID: {invoice.client_tax_id}</div>}
            </div>
          </div>

          {/* Line Items Table */}
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${primaryColor}`, color: primaryColor }}>
                <th style={{ textAlign: 'left', padding: '0.75rem 0.5rem', fontSize: '0.8125rem', fontWeight: 800, textTransform: 'uppercase' }}>Description</th>
                <th style={{ textAlign: 'center', padding: '0.75rem 0.5rem', fontSize: '0.8125rem', fontWeight: 800, width: '70px', textTransform: 'uppercase' }}>Qty</th>
                <th style={{ textAlign: 'right', padding: '0.75rem 0.5rem', fontSize: '0.8125rem', fontWeight: 800, width: '110px', textTransform: 'uppercase' }}>Price</th>
                <th style={{ textAlign: 'right', padding: '0.75rem 0.5rem', fontSize: '0.8125rem', fontWeight: 800, width: '120px', textTransform: 'uppercase' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(invoice?.items && invoice.items.length > 0 ? invoice.items : [{ description: 'Professional Consulting Services', quantity: 1, unit_price: 250, amount: 250 }]).map((item, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '1rem 0.5rem' }}>
                    <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.875rem' }}>{item.description}</div>
                    {item.details && <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.2rem' }}>{item.details}</div>}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'center', color: '#475569', fontSize: '0.875rem' }}>
                    {item.quantity}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#475569', fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                    {currency}{Number(item.unit_price).toFixed(2)}
                  </td>
                  <td style={{ padding: '1rem 0.5rem', textAlign: 'right', fontWeight: 700, color: '#0f172a', fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                    {currency}{Number(item.amount || (item.quantity * item.unit_price)).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Breakdown */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
            <div style={{ width: '300px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#64748b' }}>
                <span>Subtotal:</span>
                <span style={{ fontWeight: 600, color: '#0f172a', fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.subtotal || 0).toFixed(2)}</span>
              </div>
              {Number(invoice?.discount_amount) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#10b981' }}>
                  <span>Discount:</span>
                  <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>-{currency}{Number(invoice.discount_amount).toFixed(2)}</span>
                </div>
              )}
              {Number(invoice?.tax_amount) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#64748b' }}>
                  <span>Tax ({invoice.tax_rate}%):</span>
                  <span style={{ fontWeight: 600, color: '#0f172a', fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.tax_amount).toFixed(2)}</span>
                </div>
              )}
              {Number(invoice?.shipping) > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#64748b' }}>
                  <span>Shipping:</span>
                  <span style={{ fontWeight: 600, color: '#0f172a', fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.shipping).toFixed(2)}</span>
                </div>
              )}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '0.75rem',
                background: primaryColor,
                color: '#ffffff',
                borderRadius: '6px',
                marginTop: '0.5rem',
                fontSize: '1.125rem',
                fontWeight: 800
              }}>
                <span>Total Due:</span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.total || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Payment Details & Notes */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', fontSize: '0.8125rem', color: '#475569' }}>
            {(() => {
              const customPayment = (invoice?.payment_details || '').trim();
              if (customPayment.toLowerCase() === 'none') return null;

              const hasCustom = customPayment.length > 0;
              const hasBusinessBank = Boolean(business?.bank_name || business?.bank_account_number);

              if (!hasCustom && !hasBusinessBank) return null;

              return (
                <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                  <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem', textTransform: 'uppercase', fontSize: '0.6875rem' }}>Bank & Transfer Details</div>
                  {hasCustom ? (
                    <div style={{ whiteSpace: 'pre-line' }}>{customPayment}</div>
                  ) : (
                    <>
                      {business?.bank_name && <div>Bank: {business.bank_name}</div>}
                      {business?.bank_account_name && <div>Account: {business.bank_account_name}</div>}
                      {business?.bank_account_number && <div>Number: {business.bank_account_number}</div>}
                      {business?.bank_routing_or_swift && <div>Routing / SWIFT: {business.bank_routing_or_swift}</div>}
                    </>
                  )}
                </div>
              );
            })()}

            <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 800, color: '#0f172a', marginBottom: '0.35rem', textTransform: 'uppercase', fontSize: '0.6875rem' }}>Terms of Service</div>
              <div>{invoice?.terms || business?.payment_terms || 'Payment is requested according to terms. Thank you.'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        background: '#0f172a',
        color: '#ffffff',
        padding: '1.25rem 2.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '0.75rem'
      }}>
        <div>{business?.name} - Professional Services</div>
        <div>Page 1 of 1</div>
      </div>
    </div>
  );
}
