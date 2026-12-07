// frontend/src/components/Invoice/InvoiceEditor.jsx
import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Calendar, 
  DollarSign, 
  FileText, 
  User, 
  Percent, 
  Truck, 
  CreditCard,
  Building,
  CheckCircle2,
  Clock,
  AlertCircle
} from 'lucide-react';
import SignaturePad from './SignaturePad';
import { CURRENCIES } from '../../utils/currencies';

export default function InvoiceEditor({ invoice, onChange, clients = [], business }) {
  const [selectedClientId, setSelectedClientId] = useState(invoice?.client_id || '');

  // Calculate totals whenever line items, discount, tax, or shipping change
  useEffect(() => {
    const money = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
    const items = invoice?.items || [];
    let subtotal = 0;

    items.forEach(item => {
      const qty = parseFloat(item.quantity) || 0;
      const price = parseFloat(item.unit_price) || 0;
      subtotal += money(qty * price);
    });
    subtotal = money(subtotal);

    let discountAmount = 0;
    const discountVal = Math.max(0, parseFloat(invoice?.discount_value) || 0);
    if (invoice?.discount_type === 'percentage') {
      const pct = Math.min(100, discountVal);
      discountAmount = money((subtotal * pct) / 100);
    } else {
      discountAmount = money(Math.min(subtotal, discountVal));
    }

    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxRate = Math.min(100, Math.max(0, parseFloat(invoice?.tax_rate) || 0));
    const taxAmount = money((taxableAmount * taxRate) / 100);

    const shipping = money(Math.max(0, parseFloat(invoice?.shipping) || 0));
    const total = money(Math.max(0, taxableAmount + taxAmount + shipping));

    const amountPaid = money(Math.max(0, parseFloat(invoice?.amount_paid) || 0));
    const balanceDue = money(Math.max(0, total - amountPaid));

    onChange({
      subtotal,
      discount_amount: discountAmount,
      tax_amount: taxAmount,
      total,
      balanceDue,
      balance_due: balanceDue
    });
  }, [
    JSON.stringify(invoice?.items),
    invoice?.discount_type,
    invoice?.discount_value,
    invoice?.tax_rate,
    invoice?.shipping,
    invoice?.amount_paid
  ]);

  const handleAddItem = () => {
    const currentItems = invoice?.items || [];
    const newItem = {
      description: '',
      details: '',
      quantity: 1,
      unit_price: 0,
      tax_rate: 0,
      amount: 0
    };
    onChange({ items: [...currentItems, newItem] });
  };

  const handleUpdateItem = (index, field, val) => {
    const updated = [...(invoice?.items || [])];
    updated[index] = { ...updated[index], [field]: val };
    
    // update line amount
    const q = parseFloat(field === 'quantity' ? val : updated[index].quantity) || 0;
    const p = parseFloat(field === 'unit_price' ? val : updated[index].unit_price) || 0;
    updated[index].amount = q * p;

    onChange({ items: updated });
  };

  const handleRemoveItem = (index) => {
    const updated = (invoice?.items || []).filter((_, i) => i !== index);
    onChange({ items: updated });
  };

  const handleClientSelect = (clientId) => {
    setSelectedClientId(clientId);
    if (!clientId) return;
    const found = clients.find(c => String(c.id) === String(clientId));
    if (found) {
      onChange({
        client_id: found.id,
        client_name: found.name,
        client_email: found.email || '',
        client_phone: found.phone || '',
        client_address: found.address || '',
        client_tax_id: found.tax_id || ''
      });
    }
  };

  const currencySymbol = invoice?.currency_symbol || business?.currency_symbol || 'GH₵';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* 1. Header & Meta Information Card */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <FileText size={18} style={{ color: 'var(--primary)' }} /> Invoice Information
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Invoice Number</label>
            <input
              type="text"
              className="input"
              value={invoice?.invoice_number || ''}
              onChange={(e) => onChange({ invoice_number: e.target.value })}
              placeholder="e.g. INV-2026-001"
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">PO / Reference #</label>
            <input
              type="text"
              className="input"
              value={invoice?.po_number || ''}
              onChange={(e) => onChange({ po_number: e.target.value })}
              placeholder="e.g. PO-8910"
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Issue Date</label>
            <input
              type="date"
              className="input"
              value={invoice?.issue_date || ''}
              onChange={(e) => onChange({ issue_date: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Due Date</label>
            <input
              type="date"
              className="input"
              value={invoice?.due_date || ''}
              onChange={(e) => onChange({ due_date: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Currency</label>
            <select
              className="select"
              value={invoice?.currency || 'USD'}
              onChange={(e) => {
                const c = CURRENCIES.find(cur => cur.code === e.target.value);
                onChange({ currency: c?.code || 'USD', currency_symbol: c?.symbol || '$' });
              }}
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Invoice Status</label>
            <select
              className="select"
              value={invoice?.status || 'pending'}
              onChange={(e) => onChange({ status: e.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

        </div>
      </div>

      {/* 2. Client / Recipient Details Card */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <User size={18} style={{ color: 'var(--primary)' }} /> Billed To (Client / Customer)
          </h3>

          {clients.length > 0 && (
            <div style={{ width: '100%', maxWidth: '240px' }}>
              <select
                className="select"
                style={{ padding: '0.35rem 0.6rem', fontSize: '0.8125rem' }}
                value={selectedClientId}
                onChange={(e) => handleClientSelect(e.target.value)}
              >
                <option value="">-- Quick Select Client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} {c.company ? `(${c.company})` : ''}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Client / Company Name *</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. John Doe / Acme Corp"
              value={invoice?.client_name || ''}
              onChange={(e) => onChange({ client_name: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Client Email</label>
            <input
              type="email"
              className="input"
              placeholder="client@example.com"
              value={invoice?.client_email || ''}
              onChange={(e) => onChange({ client_email: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Client Phone / WhatsApp</label>
            <input
              type="text"
              className="input"
              placeholder="+1 555 0192"
              value={invoice?.client_phone || ''}
              onChange={(e) => onChange({ client_phone: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Client Tax ID / VAT</label>
            <input
              type="text"
              className="input"
              placeholder="e.g. VAT-882910"
              value={invoice?.client_tax_id || ''}
              onChange={(e) => onChange({ client_tax_id: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group" style={{ margin: '1rem 0 0 0' }}>
          <label className="form-label">Billing Address & Location</label>
          <textarea
            className="textarea"
            style={{ minHeight: '60px' }}
            placeholder="Street address, Suite, City, State, ZIP & Country"
            value={invoice?.client_address || ''}
            onChange={(e) => onChange({ client_address: e.target.value })}
          />
        </div>
      </div>

      {/* 3. Line Items Table Card */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <CreditCard size={18} style={{ color: 'var(--primary)' }} /> Line Items & Pricing
          </h3>

          <button
            type="button"
            onClick={handleAddItem}
            className="btn btn-primary btn-sm"
          >
            <Plus size={15} /> Add Item
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {(invoice?.items || []).map((item, idx) => (
            <div key={idx} className="line-item-card">
              {/* Row 1: Description & Optional Details */}
              <div className="line-item-desc-block">
                <input
                  type="text"
                  className="input"
                  placeholder="Item Name / Service Description *"
                  style={{ fontWeight: 600 }}
                  value={item.description || ''}
                  onChange={(e) => handleUpdateItem(idx, 'description', e.target.value)}
                />
                <input
                  type="text"
                  className="input"
                  placeholder="Additional item details (optional)"
                  style={{ marginTop: '0.35rem', fontSize: '0.75rem' }}
                  value={item.details || ''}
                  onChange={(e) => handleUpdateItem(idx, 'details', e.target.value)}
                />
              </div>

              {/* Row 2: Quantity, Unit Price, Amount, Delete */}
              <div className="line-item-calc-row">
                <div className="line-item-field-qty">
                  <label className="line-item-label">Qty</label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    className="input"
                    style={{
                      textAlign: 'center',
                      borderColor: Number(item.quantity) < 0 ? 'var(--danger)' : undefined
                    }}
                    placeholder="1"
                    value={item.quantity}
                    onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                  />
                  {Number(item.quantity) < 0 && (
                    <span style={{ fontSize: '0.6875rem', color: 'var(--danger)' }}>Min 0</span>
                  )}
                </div>

                <div className="line-item-field-price">
                  <label className="line-item-label">Unit Price ({currencySymbol})</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    style={{
                      textAlign: 'right',
                      fontFamily: 'var(--font-mono)',
                      borderColor: Number(item.unit_price) < 0 ? 'var(--danger)' : undefined
                    }}
                    placeholder="0.00"
                    value={item.unit_price}
                    onChange={(e) => handleUpdateItem(idx, 'unit_price', e.target.value)}
                  />
                  {Number(item.unit_price) < 0 && (
                    <span style={{ fontSize: '0.6875rem', color: 'var(--danger)' }}>Min 0</span>
                  )}
                </div>

                <div className="line-item-field-total">
                  <label className="line-item-label">Amount</label>
                  <div className="line-item-amount-badge">
                    {currencySymbol}{Number((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0)).toFixed(2)}
                  </div>
                </div>

                <div className="line-item-field-action">
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="btn btn-outline btn-icon"
                    style={{ color: 'var(--danger)', width: '36px', height: '36px', flexShrink: 0 }}
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {(invoice?.items || []).length === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '0.75rem' }}>No items added to this invoice yet.</p>
              <button type="button" onClick={handleAddItem} className="btn btn-secondary btn-sm">
                <Plus size={14} /> Add First Item
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4. Calculations & Adjustments Summary */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <DollarSign size={18} style={{ color: 'var(--primary)' }} /> Calculations & Adjustments
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
          
          {/* Discount */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">
              <span>Discount</span>
              <select
                style={{ fontSize: '0.6875rem', padding: '0.1rem 0.3rem', borderRadius: '4px' }}
                value={invoice?.discount_type || 'percentage'}
                onChange={(e) => onChange({ discount_type: e.target.value })}
              >
                <option value="percentage">% Percent</option>
                <option value="fixed">Fixed ({currencySymbol})</option>
              </select>
            </label>
            <input
              type="number"
              min="0"
              max={(invoice?.discount_type || 'percentage') === 'percentage' ? 100 : undefined}
              step="any"
              className="input"
              style={{
                borderColor:
                  Number(invoice?.discount_value) < 0 ||
                  ((invoice?.discount_type || 'percentage') === 'percentage' && Number(invoice?.discount_value) > 100)
                    ? 'var(--danger)'
                    : undefined
              }}
              value={invoice?.discount_value ?? 0}
              onChange={(e) => onChange({ discount_value: e.target.value })}
            />
            {(Number(invoice?.discount_value) < 0 ||
              ((invoice?.discount_type || 'percentage') === 'percentage' && Number(invoice?.discount_value) > 100)) && (
              <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>
                {(invoice?.discount_type || 'percentage') === 'percentage'
                  ? 'Must be between 0% and 100%'
                  : 'Cannot be negative'}
              </span>
            )}
          </div>

          {/* Tax / VAT */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Tax / VAT Rate (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              className="input"
              style={{
                borderColor:
                  Number(invoice?.tax_rate) < 0 || Number(invoice?.tax_rate) > 100
                    ? 'var(--danger)'
                    : undefined
              }}
              placeholder="e.g. 7.5, 10, 20"
              value={invoice?.tax_rate ?? 0}
              onChange={(e) => onChange({ tax_rate: e.target.value })}
            />
            {(Number(invoice?.tax_rate) < 0 || Number(invoice?.tax_rate) > 100) && (
              <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>Must be between 0% and 100%</span>
            )}
          </div>

          {/* Shipping */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Shipping / Freight ({currencySymbol})</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="input"
              style={{ borderColor: Number(invoice?.shipping) < 0 ? 'var(--danger)' : undefined }}
              value={invoice?.shipping ?? 0}
              onChange={(e) => onChange({ shipping: e.target.value })}
            />
            {Number(invoice?.shipping) < 0 && (
              <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>Cannot be negative</span>
            )}
          </div>

          {/* Amount Paid */}
          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Amount Paid ({currencySymbol})</label>
            <input
              type="number"
              min="0"
              step="0.01"
              className="input"
              style={{ borderColor: Number(invoice?.amount_paid) < 0 ? 'var(--danger)' : undefined }}
              value={invoice?.amount_paid ?? 0}
              onChange={(e) => onChange({ amount_paid: e.target.value })}
            />
            {Number(invoice?.amount_paid) < 0 && (
              <span style={{ fontSize: '0.75rem', color: 'var(--danger)' }}>Cannot be negative</span>
            )}
          </div>

        </div>

        {/* Live Calculation Preview Banner */}
        <div style={{
          marginTop: '1.25rem',
          background: 'var(--bg-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1.5rem',
          justifyContent: 'space-between',
          alignItems: 'center',
          border: '1px solid var(--border-color)'
        }}>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Subtotal</div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{currencySymbol}{Number(invoice?.subtotal || 0).toFixed(2)}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Discount</div>
            <div style={{ fontWeight: 700, color: '#10b981', fontFamily: 'var(--font-mono)' }}>-{currencySymbol}{Number(invoice?.discount_amount || 0).toFixed(2)}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tax Amount</div>
            <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>+{currencySymbol}{Number(invoice?.tax_amount || 0).toFixed(2)}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700 }}>Total Due</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>
              {currencySymbol}{Number(invoice?.total || 0).toFixed(2)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 700 }}>Balance Remaining</div>
            <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ef4444', fontFamily: 'var(--font-mono)' }}>
              {currencySymbol}{Number(invoice?.balance_due ?? invoice?.total ?? 0).toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* 5. Notes, Terms & Digital Signature */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Building size={18} style={{ color: 'var(--primary)' }} /> Payment Notes & Signature
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem', flexWrap: 'wrap', gap: '0.35rem' }}>
              <label className="form-label" style={{ margin: 0 }}>Payment Instructions / Bank Details</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {business?.bank_name && (
                  <button
                    type="button"
                    onClick={() => {
                      const lines = [
                        business.bank_name ? `Bank: ${business.bank_name}` : '',
                        business.bank_account_name ? `Account Name: ${business.bank_account_name}` : '',
                        business.bank_account_number ? `Account Number / IBAN: ${business.bank_account_number}` : '',
                        business.bank_routing_or_swift ? `SWIFT / Routing: ${business.bank_routing_or_swift}` : ''
                      ].filter(Boolean).join('\n');
                      onChange({ payment_details: lines });
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      padding: 0,
                      fontWeight: 600,
                      textDecoration: 'underline'
                    }}
                    title="Load business default bank details into this invoice to customize"
                  >
                    Copy Business Bank Info
                  </button>
                )}
                {invoice?.payment_details && (
                  <button
                    type="button"
                    onClick={() => onChange({ payment_details: '' })}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-secondary)',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                      padding: 0,
                      textDecoration: 'underline'
                    }}
                    title="Reset to default business bank details"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
            <textarea
              className="textarea"
              rows={4}
              placeholder={business?.bank_name 
                ? `Leave empty to use business bank details (${business.bank_name}), or type custom instructions (e.g. Mobile Money, PayPal, wire instructions)...`
                : "e.g. Bank details, Mobile Money (MoMo), PayPal, or Wire instructions..."
              }
              value={invoice?.payment_details || ''}
              onChange={(e) => onChange({ payment_details: e.target.value })}
            />
            <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', display: 'block', marginTop: '0.35rem', lineHeight: 1.3 }}>
              {invoice?.payment_details?.trim().toLowerCase() === 'none'
                ? "Payment information card will be hidden on this invoice."
                : invoice?.payment_details?.trim()
                  ? "Custom payment instructions are active on this invoice."
                  : business?.bank_name
                    ? `Defaulting to business bank details (${business.bank_name}). Type 'none' to hide.`
                    : "No payment instructions specified."}
            </span>
          </div>

          <div className="form-group" style={{ margin: 0 }}>
            <label className="form-label">Client Notes & Appreciation</label>
            <textarea
              className="textarea"
              placeholder="e.g. Thank you for your continued business!"
              value={invoice?.notes || ''}
              onChange={(e) => onChange({ notes: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '1rem' }}>
          <label className="form-label">Terms & Conditions</label>
          <textarea
            className="textarea"
            placeholder="Payment due within 14 days. Late fees apply."
            value={invoice?.terms || ''}
            onChange={(e) => onChange({ terms: e.target.value })}
          />
        </div>

        {/* Digital Signature Component */}
        <SignaturePad
          value={invoice?.signature_data}
          onChange={(sig) => onChange({ signature_data: sig })}
        />
      </div>

    </div>
  );
}
