// frontend/src/pages/PublicInvoiceViewPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Download, Printer, CheckCircle, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import InvoiceLivePreview from '../components/Invoice/InvoiceLivePreview';
import { generatePdf, printInvoice } from '../services/pdfService';
import ThemeToggle from '../components/Layout/ThemeToggle';

export default function PublicInvoiceViewPage() {
  const { uuid } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    async function loadInvoice() {
      try {
        const res = await api.getPublicInvoice(uuid);
        if (res.success && res.data) {
          setInvoice(res.data);
        } else {
          setError(res.message || 'Invoice not found.');
        }
      } catch (err) {
        setError(err.message || 'Unable to load invoice. Link might be invalid.');
      } finally {
        setLoading(false);
      }
    }
    loadInvoice();
  }, [uuid]);

  const handleDownload = async () => {
    if (!invoice) return;
    setDownloading(true);
    try {
      const fileName = `Invoice_${invoice.invoice_number}_${invoice.business_name || 'Bill'}.pdf`;
      await generatePdf('public-invoice-paper', fileName);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 1rem auto' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Loading secure invoice...</p>
        </div>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div className="card" style={{ maxWidth: '440px', textAlign: 'center', padding: '2.5rem' }}>
          <AlertTriangle size={48} style={{ color: 'var(--danger)', margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '0.5rem' }}>Invoice Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            {error || 'This invoice link may have expired or was removed by the sender.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', padding: '1.5rem 1rem 4rem 1rem' }}>
      
      {/* Top Action Header (hidden in print) */}
      <div className="no-print" style={{ maxWidth: '850px', margin: '0 auto 1.5rem auto', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={20} style={{ color: 'var(--success)' }} />
          <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Verified Client Invoice
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => printInvoice('public-invoice-paper')}
            className="btn btn-secondary btn-sm"
          >
            <Printer size={16} /> Print / Save as PDF
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="btn btn-primary btn-sm"
          >
            <Download size={16} /> {downloading ? 'Downloading...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Invoice Render View */}
      <div style={{ maxWidth: '850px', margin: '0 auto' }}>
        <InvoiceLivePreview
          invoice={invoice}
          business={{
            name: invoice.business_name,
            motto: invoice.business_motto,
            description: invoice.business_description,
            logo_url: invoice.business_logo,
            primary_color: invoice.business_primary_color,
            secondary_color: invoice.business_secondary_color,
            email: invoice.business_email,
            phone: invoice.business_phone,
            address: invoice.business_address,
            city: invoice.business_city,
            state: invoice.business_state,
            zip_code: invoice.business_zip,
            country: invoice.business_country,
            tax_id: invoice.business_tax_id,
            bank_name: invoice.bank_name,
            bank_account_name: invoice.bank_account_name,
            bank_account_number: invoice.bank_account_number,
            bank_routing_or_swift: invoice.bank_routing_or_swift,
            payment_terms: invoice.business_payment_terms,
            digital_signature: invoice.business_signature
          }}
          elementId="public-invoice-paper"
        />
      </div>

    </div>
  );
}
