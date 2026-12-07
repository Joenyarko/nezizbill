// frontend/src/components/Templates/TemplateCreative.jsx
import React from 'react';

export default function TemplateCreative({ invoice, business }) {
  const primaryColor = business?.primary_color || invoice?.business_primary_color || '#ec4899';
  const secondaryColor = business?.secondary_color || invoice?.business_secondary_color || '#8b5cf6';
  const currency = invoice?.currency_symbol || business?.currency_symbol || '$';

  return (
    <div className="invoice-paper" style={{
      background: '#ffffff',
      color: '#18181b',
      fontFamily: 'var(--font-sans)',
      padding: '2.5rem',
      borderRadius: '16px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      minHeight: 'auto',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      position: 'relative'
    }}>
      <div>
        {/* Creative Top Gradient Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingBottom: '2rem',
          borderBottom: '2px dashed #f43f5e'
        }}>
          <div>
            {business?.logo_url ? (
              <img src={business.logo_url} alt="Logo" style={{ maxHeight: '64px', maxWidth: '200px', objectFit: 'contain', marginBottom: '0.5rem' }} />
            ) : (
              <div style={{
                fontSize: '1.75rem',
                fontWeight: 900,
                background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: '0.25rem'
              }}>
                {business?.name || 'Creative Studio'}
              </div>
            )}
            {business?.motto && (
              <div style={{ fontSize: '0.875rem', color: '#71717a', fontWeight: 500 }}>
                ✨ {business.motto}
              </div>
            )}
          </div>

          <div style={{
            background: `linear-gradient(135deg, ${primaryColor}, ${secondaryColor})`,
            color: '#ffffff',
            padding: '1rem 1.5rem',
            borderRadius: '12px',
            textAlign: 'right',
            boxShadow: '0 4px 14px rgba(236, 72, 153, 0.3)'
          }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              INVOICE STATEMENT
            </div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
              #{invoice?.invoice_number || 'INV-001'}
            </div>
          </div>
        </div>

        {/* Info Grid Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', margin: '2rem 0' }}>
          <div style={{ background: '#fdf2f8', padding: '1.25rem', borderRadius: '12px', border: '1px solid #fce7f3' }}>
            <div style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', color: primaryColor, marginBottom: '0.35rem' }}>From</div>
            <div style={{ fontWeight: 700, color: '#18181b', fontSize: '0.9375rem' }}>{business?.name}</div>
            <div style={{ fontSize: '0.8125rem', color: '#71717a', marginTop: '0.25rem' }}>
              {business?.address && <div>{business.address}</div>}
              {business?.email && <div>{business.email}</div>}
              {business?.phone && <div>{business.phone}</div>}
            </div>
          </div>

          <div style={{ background: '#f5f3ff', padding: '1.25rem', borderRadius: '12px', border: '1px solid #ede9fe' }}>
            <div style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', color: secondaryColor, marginBottom: '0.35rem' }}>Billed To</div>
            <div style={{ fontWeight: 700, color: '#18181b', fontSize: '0.9375rem' }}>{invoice?.client_name || 'Valued Client'}</div>
            <div style={{ fontSize: '0.8125rem', color: '#71717a', marginTop: '0.25rem' }}>
              {invoice?.client_address && <div>{invoice.client_address}</div>}
              {invoice?.client_email && <div>{invoice.client_email}</div>}
              {invoice?.client_phone && <div>{invoice.client_phone}</div>}
            </div>
          </div>

          <div style={{ background: '#f8fafc', padding: '1.25rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', color: '#64748b', marginBottom: '0.35rem' }}>Invoice Dates</div>
            <div style={{ fontSize: '0.8125rem', color: '#334155', lineHeight: 1.6 }}>
              <div><strong>Issue:</strong> {invoice?.issue_date || '-'}</div>
              <div><strong>Due:</strong> {invoice?.due_date || '-'}</div>
              {invoice?.po_number && <div><strong>PO:</strong> {invoice.po_number}</div>}
            </div>
          </div>
        </div>

        {/* Creative Table */}
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '0 8px', marginBottom: '2rem' }}>
          <thead>
            <tr style={{ color: '#71717a', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase' }}>
              <th style={{ textAlign: 'left', padding: '0.5rem 1rem' }}>Item & Service</th>
              <th style={{ textAlign: 'center', padding: '0.5rem', width: '70px' }}>Qty</th>
              <th style={{ textAlign: 'right', padding: '0.5rem', width: '110px' }}>Rate</th>
              <th style={{ textAlign: 'right', padding: '0.5rem 1rem', width: '120px' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {(invoice?.items && invoice.items.length > 0 ? invoice.items : [{ description: 'Creative Design & Branding Package', quantity: 1, unit_price: 350, amount: 350 }]).map((item, idx) => (
              <tr key={idx} style={{ background: '#fafafa', borderRadius: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <td style={{ padding: '1rem', borderTopLeftRadius: '10px', borderBottomLeftRadius: '10px' }}>
                  <div style={{ fontWeight: 700, color: '#18181b', fontSize: '0.875rem' }}>{item.description}</div>
                  {item.details && <div style={{ fontSize: '0.75rem', color: '#71717a', marginTop: '0.2rem' }}>{item.details}</div>}
                </td>
                <td style={{ padding: '1rem 0.5rem', textAlign: 'center', fontWeight: 600, color: '#52525b', fontSize: '0.875rem' }}>
                  {item.quantity}
                </td>
                <td style={{ padding: '1rem 0.5rem', textAlign: 'right', color: '#52525b', fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}>
                  {currency}{Number(item.unit_price).toFixed(2)}
                </td>
                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 800, color: '#18181b', fontSize: '0.875rem', fontFamily: 'var(--font-mono)', borderTopRightRadius: '10px', borderBottomRightRadius: '10px' }}>
                  {currency}{Number(item.amount || (item.quantity * item.unit_price)).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Creative Total Box */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '2rem' }}>
          <div style={{
            background: `linear-gradient(135deg, ${primaryColor}10, ${secondaryColor}10)`,
            border: `1px solid ${primaryColor}30`,
            borderRadius: '16px',
            padding: '1.5rem',
            width: '320px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#71717a' }}>
              <span>Subtotal:</span>
              <span style={{ fontWeight: 700, color: '#18181b', fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.subtotal || 0).toFixed(2)}</span>
            </div>
            {Number(invoice?.discount_amount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#10b981' }}>
                <span>Discount:</span>
                <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>-{currency}{Number(invoice.discount_amount).toFixed(2)}</span>
              </div>
            )}
            {Number(invoice?.tax_amount) > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', fontSize: '0.875rem', color: '#71717a' }}>
                <span>Tax ({invoice.tax_rate}%):</span>
                <span style={{ fontWeight: 700, color: '#18181b', fontFamily: 'var(--font-mono)' }}>+{currency}{Number(invoice.tax_amount).toFixed(2)}</span>
              </div>
            )}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingTop: '0.75rem',
              marginTop: '0.75rem',
              borderTop: '2px dashed #e4e4e7',
              fontSize: '1.25rem',
              fontWeight: 900,
              color: '#18181b'
            }}>
              <span>Total:</span>
              <span style={{ color: primaryColor, fontFamily: 'var(--font-mono)' }}>{currency}{Number(invoice?.total || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Instructions */}
      {(() => {
        const customPayment = (invoice?.payment_details || '').trim();
        if (customPayment.toLowerCase() === 'none') return null;
        const hasCustom = customPayment.length > 0;
        const hasBusinessBank = Boolean(business?.bank_name || business?.bank_account_number);
        if (!hasCustom && !hasBusinessBank) return null;

        return (
          <div style={{ background: '#f4f4f5', borderRadius: '8px', padding: '0.75rem 1rem', marginTop: '1rem', marginBottom: '1rem', fontSize: '0.75rem', color: '#3f3f46' }}>
            <div style={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.6875rem', color: primaryColor, marginBottom: '0.25rem' }}>Payment Instructions</div>
            {hasCustom ? (
              <div style={{ whiteSpace: 'pre-line' }}>{customPayment}</div>
            ) : (
              <div>
                {business?.bank_name && <span><strong>Bank:</strong> {business.bank_name} </span>}
                {business?.bank_account_name && <span>• <strong>Account:</strong> {business.bank_account_name} </span>}
                {business?.bank_account_number && <span>• <strong>Number:</strong> {business.bank_account_number} </span>}
                {business?.bank_routing_or_swift && <span>• <strong>SWIFT:</strong> {business.bank_routing_or_swift}</span>}
              </div>
            )}
          </div>
        );
      })()}

      {/* Footer Notes */}
      <div style={{ borderTop: '1px solid #f4f4f5', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '0.8125rem', color: '#71717a' }}>
          {invoice?.notes || 'Thank you for choosing our creative agency!'}
        </div>
        {invoice?.signature_data && (
          <img src={invoice.signature_data} alt="Signature" style={{ maxHeight: '45px', maxWidth: '120px' }} />
        )}
      </div>
    </div>
  );
}
