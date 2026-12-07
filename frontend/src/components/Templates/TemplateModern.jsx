// frontend/src/components/Templates/TemplateModern.jsx
import React from 'react';

export default function TemplateModern({ invoice, business }) {
  const primaryColor = business?.primary_color || invoice?.business_primary_color || '#e11d48';
  const currency = invoice?.currency_symbol || business?.currency_symbol || '$';

  return (
    <div className="invoice-paper" style={{
      background: '#ffffff',
      color: '#1e293b',
      fontFamily: 'var(--font-sans)',
      padding: '1.5rem 1.75rem',
      borderRadius: '8px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'relative',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      {/* Decorative top accent line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '5px',
        background: primaryColor,
        borderTopLeftRadius: '8px',
        borderTopRightRadius: '8px'
      }} />

      <div>
        {/* Header: Business Info & Invoice Meta */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div>
            {business?.logo_url ? (
              <img 
                src={business.logo_url} 
                alt="Logo" 
                style={{ maxHeight: '48px', maxWidth: '180px', objectFit: 'contain', marginBottom: '0.4rem' }} 
              />
            ) : (
              <div style={{ 
                fontSize: '1.35rem', 
                fontWeight: 800, 
                color: primaryColor, 
                letterSpacing: '-0.02em',
                marginBottom: '0.2rem' 
              }}>
                {business?.name || 'Business Name'}
              </div>
            )}
            
            {business?.motto && (
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontStyle: 'italic', marginBottom: '0.35rem', maxWidth: '300px' }}>
                "{business.motto}"
              </div>
            )}

            <div style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1.4 }}>
              {business?.address && <div>{business.address}</div>}
              {(business?.city || business?.state || business?.zip_code) && (
                <div>{[business?.city, business?.state, business?.zip_code].filter(Boolean).join(', ')}</div>
              )}
              {business?.country && <div>{business.country}</div>}
              {business?.email && <div>Email: {business.email}</div>}
              {business?.phone && <div>Tel: {business.phone}</div>}
              {business?.tax_id && <div>Tax ID: {business.tax_id}</div>}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: primaryColor, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.35rem' }}>
              INVOICE
            </h1>
            <div style={{ display: 'inline-block', background: '#f8fafc', padding: '0.5rem 0.85rem', borderRadius: '6px', border: '1px solid #e2e8f0', textAlign: 'right' }}>
              <div style={{ fontSize: '0.6875rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Invoice Number</div>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0f172a', fontFamily: 'var(--font-mono)' }}>
                #{invoice?.invoice_number || 'INV-001'}
              </div>
              {invoice?.po_number && (
                <div style={{ fontSize: '0.6875rem', color: '#64748b', marginTop: '0.15rem' }}>PO #: {invoice.po_number}</div>
              )}
            </div>

            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b', lineHeight: 1.5 }}>
              <div><strong style={{ color: '#334155' }}>Issue Date:</strong> {invoice?.issue_date || '-'}</div>
              <div><strong style={{ color: '#334155' }}>Due Date:</strong> {invoice?.due_date || '-'}</div>
              {invoice?.status && (
                <div style={{ marginTop: '0.2rem' }}>
                  <span style={{
                    display: 'inline-block',
                    padding: '0.15rem 0.5rem',
                    borderRadius: '999px',
                    fontSize: '0.625rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    background: invoice.status === 'paid' ? '#ecfdf5' : '#eff6ff',
                    color: invoice.status === 'paid' ? '#10b981' : primaryColor,
                    border: `1px solid ${invoice.status === 'paid' ? '#a7f3d0' : '#bfdbfe'}`
                  }}>
                    {invoice.status}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Bill To / Client Details */}
        <div style={{
          background: '#f8fafc',
          borderRadius: '6px',
          padding: '0.875rem 1rem',
          marginBottom: '1rem',
          border: '1px solid #e2e8f0'
        }}>
          <div style={{ fontSize: '0.625rem', fontWeight: 700, textTransform: 'uppercase', color: primaryColor, letterSpacing: '0.05em', marginBottom: '0.2rem' }}>
            Billed To
          </div>
          <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>
            {invoice?.client_name || 'Client / Recipient Name'}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#64748b', lineHeight: 1.4, marginTop: '0.15rem' }}>
            {invoice?.client_address && <span>{invoice.client_address} • </span>}
            {invoice?.client_email && <span>{invoice.client_email} • </span>}
            {invoice?.client_phone && <span>{invoice.client_phone}</span>}
            {invoice?.client_tax_id && <div>Tax ID: {invoice.client_tax_id}</div>}
          </div>
        </div>

        {/* Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
          <thead>
            <tr style={{ background: primaryColor, color: '#ffffff' }}>
              <th style={{ textAlign: 'left', padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, borderTopLeftRadius: '4px' }}>Item & Description</th>
              <th style={{ textAlign: 'center', padding: '0.5rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, width: '60px' }}>Qty</th>
              <th style={{ textAlign: 'right', padding: '0.5rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, width: '95px' }}>Rate</th>
              {invoice?.items?.some(i => Number(i.tax_rate) > 0) && (
                <th style={{ textAlign: 'center', padding: '0.5rem 0.5rem', fontSize: '0.75rem', fontWeight: 700, width: '60px' }}>Tax</th>
              )}
              <th style={{ textAlign: 'right', padding: '0.5rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, width: '105px', borderTopRightRadius: '4px' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {(invoice?.items && invoice.items.length > 0 ? invoice.items : [{ description: 'Sample Service / Item', quantity: 1, unit_price: 100, amount: 100 }]).map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', background: idx % 2 === 0 ? '#ffffff' : '#fcfcfd' }}>
                <td style={{ padding: '0.5rem 0.75rem' }}>
                  <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.8125rem' }}>{item.description}</div>
                  {item.details && <div style={{ fontSize: '0.6875rem', color: '#64748b', marginTop: '0.1rem', lineHeight: 1.3 }}>{item.details}</div>}
                </td>
                <td style={{ padding: '0.5rem 0.5rem', textAlign: 'center', color: '#475569', fontSize: '0.8125rem' }}>
                  {item.quantity}
                </td>
                <td style={{ padding: '0.5rem 0.5rem', textAlign: 'right', color: '#475569', fontSize: '0.8125rem', fontFamily: 'var(--font-mono)' }}>
                  {currency}{Number(item.unit_price).toFixed(2)}
                </td>
                {invoice?.items?.some(i => Number(i.tax_rate) > 0) && (
                  <td style={{ padding: '0.5rem 0.5rem', textAlign: 'center', color: '#64748b', fontSize: '0.75rem' }}>
                    {item.tax_rate ? `${item.tax_rate}%` : '-'}
                  </td>
                )}
                <td style={{ padding: '0.5rem 0.75rem', textAlign: 'right', fontWeight: 700, color: '#0f172a', fontSize: '0.8125rem', fontFamily: 'var(--font-mono)' }}>
                  {currency}{Number(item.amount || (item.quantity * item.unit_price)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Calculations & Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
          <div style={{ width: '280px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', fontSize: '0.8125rem', color: '#64748b' }}>
              <span>Subtotal:</span>
              <span style={{ fontWeight: 600, color: '#1e293b', fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.subtotal || 0).toFixed(2)}</span>
            </div>

            {Number(invoice?.discount_amount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', fontSize: '0.8125rem', color: '#10b981' }}>
                <span>Discount ({invoice.discount_type === 'percentage' ? `${invoice.discount_value}%` : 'Fixed'}):</span>
                <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>-{currency}{Number(invoice.discount_amount).toFixed(2)}</span>
              </div>
            )}

            {Number(invoice?.tax_amount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', fontSize: '0.8125rem', color: '#64748b' }}>
                <span>Tax ({invoice.tax_rate}%):</span>
                <span style={{ fontWeight: 600, color: '#1e293b', fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.tax_amount).toFixed(2)}</span>
              </div>
            )}

            {Number(invoice?.shipping) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', fontSize: '0.8125rem', color: '#64748b' }}>
                <span>Shipping:</span>
                <span style={{ fontWeight: 600, color: '#1e293b', fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.shipping).toFixed(2)}</span>
              </div>
            )}

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.5rem 0',
              marginTop: '0.25rem',
              borderTop: '2px solid #0f172a',
              borderBottom: '2px solid #0f172a',
              fontSize: '1rem',
              fontWeight: 800,
              color: '#0f172a'
            }}>
              <span>Total Amount:</span>
              <span style={{ color: primaryColor, fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.total || 0).toFixed(2)}</span>
            </div>

            {Number(invoice?.amount_paid) > 0 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', fontSize: '0.8125rem', color: '#10b981' }}>
                  <span>Amount Paid:</span>
                  <span style={{ fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice.amount_paid).toFixed(2)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.25rem 0', fontSize: '0.875rem', fontWeight: 800, color: '#ef4444' }}>
                  <span>Balance Due:</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.balance_due ?? 0).toFixed(2)}</span>
                </div>
              </>
            )}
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
            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '0.75rem 1rem',
              marginBottom: '0.875rem',
              fontSize: '0.75rem',
              lineHeight: 1.4
            }}>
              <div style={{ fontWeight: 700, color: primaryColor, textTransform: 'uppercase', fontSize: '0.6875rem', marginBottom: '0.2rem' }}>
                Payment Information
              </div>
              {hasCustom ? (
                <div style={{ whiteSpace: 'pre-line' }}>{customPayment}</div>
              ) : (
                <>
                  {business?.bank_name && <div><strong>Bank:</strong> {business.bank_name}</div>}
                  {business?.bank_account_name && <div><strong>Account Name:</strong> {business.bank_account_name}</div>}
                  {business?.bank_account_number && <div><strong>Account Number / IBAN:</strong> {business.bank_account_number}</div>}
                  {business?.bank_routing_or_swift && <div><strong>SWIFT / Routing:</strong> {business.bank_routing_or_swift}</div>}
                </>
              )}
            </div>
          );
        })()}

        {/* Notes & Terms */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', fontSize: '0.75rem', color: '#64748b' }}>
          {(invoice?.notes || business?.description) && (
            <div>
              <div style={{ fontWeight: 700, color: '#334155', textTransform: 'uppercase', fontSize: '0.625rem', marginBottom: '0.15rem' }}>Notes & Instructions</div>
              <p style={{ whiteSpace: 'pre-line' }}>{invoice?.notes || business?.description}</p>
            </div>
          )}

          {(invoice?.terms || business?.payment_terms) && (
            <div>
              <div style={{ fontWeight: 700, color: '#334155', textTransform: 'uppercase', fontSize: '0.625rem', marginBottom: '0.15rem' }}>Terms & Conditions</div>
              <p style={{ whiteSpace: 'pre-line' }}>{invoice?.terms || business?.payment_terms}</p>
            </div>
          )}
        </div>
      </div>

      {/* Signature & Footer */}
      <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div style={{ fontSize: '0.6875rem', color: '#94a3b8' }}>
          Thank you for your business! Generated with Neziz Invoice PWA.
        </div>

        {(invoice?.signature_data || business?.digital_signature) && (
          <div style={{ textAlign: 'center' }}>
            <img 
              src={invoice?.signature_data || business?.digital_signature} 
              alt="Signature" 
              style={{ maxHeight: '40px', maxWidth: '120px', objectFit: 'contain' }} 
            />
            <div style={{ fontSize: '0.625rem', color: '#64748b', borderTop: '1px solid #cbd5e1', paddingTop: '0.15rem', marginTop: '0.15rem', width: '120px' }}>
              Authorized Signature
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
