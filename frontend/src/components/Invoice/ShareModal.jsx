// frontend/src/components/Invoice/ShareModal.jsx
import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Printer, 
  Share2, 
  Mail, 
  Copy, 
  Check, 
  MessageSquareShare, 
  ExternalLink 
} from 'lucide-react';
import { generatePdf, viewPdfInTab, printInvoice, shareViaWhatsApp, shareViaEmail } from '../../services/pdfService';

export default function ShareModal({ isOpen, onClose, invoice, business, elementId = 'invoice-preview-capture' }) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [viewingTab, setViewingTab] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [lastBlobUrl, setLastBlobUrl] = useState(null);

  if (!isOpen || !invoice) return null;

  const publicUrl = invoice?.public_uuid 
    ? `${window.location.origin}/invoice/view/${invoice.public_uuid}` 
    : window.location.href;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    setDownloadSuccess(false);
    try {
      const fileName = `Invoice_${invoice.invoice_number || 'INV'}_${business?.name || 'Neziz'}.pdf`;
      const res = await generatePdf(elementId, fileName);
      if (res && res.blobUrl) {
        setLastBlobUrl(res.blobUrl);
        setDownloadSuccess(true);
      } else if (res !== false) {
        setDownloadSuccess(true);
      }
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenPdfInTab = async () => {
    if (lastBlobUrl) {
      window.open(lastBlobUrl, '_blank');
      return;
    }
    setViewingTab(true);
    try {
      const fileName = `Invoice_${invoice.invoice_number || 'INV'}_${business?.name || 'Neziz'}.pdf`;
      const res = await viewPdfInTab(elementId, fileName);
      if (res && res.blobUrl) {
        setLastBlobUrl(res.blobUrl);
      }
    } catch (err) {
      console.error('PDF view error:', err);
    } finally {
      setViewingTab(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0, 0, 0, 0.65)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div className="card glass-panel" style={{
        maxWidth: '520px',
        width: '100%',
        padding: '1.75rem',
        position: 'relative',
        boxShadow: 'var(--shadow-xl)',
        animation: 'modalPop 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="btn btn-secondary btn-icon"
          style={{ position: 'absolute', top: '1rem', right: '1rem' }}
        >
          <X size={18} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Share2 size={22} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              Export & Share Invoice
            </h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', margin: 0 }}>
              Invoice #{invoice.invoice_number} • Total: {invoice.currency_symbol || '$'}{Number(invoice.total || 0).toFixed(2)}
            </p>
          </div>
        </div>

        {/* Public Share Link Box */}
        <div style={{ background: 'var(--bg-subtle)', padding: '0.875rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
          <label className="form-label" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Client Public Web Link
          </label>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.35rem' }}>
            <input
              type="text"
              readOnly
              value={publicUrl}
              className="input"
              style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', background: 'var(--bg-card)' }}
            />
            <button
              type="button"
              onClick={handleCopyLink}
              className="btn btn-primary btn-sm"
              style={{ padding: '0 0.875rem' }}
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Share Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
          
          {/* Download PDF */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="btn btn-primary"
            style={{ 
              padding: '0.875rem', 
              display: 'flex', 
              gap: '0.5rem', 
              justifyContent: 'flex-start',
              background: downloadSuccess ? '#10b981' : undefined,
              borderColor: downloadSuccess ? '#10b981' : undefined
            }}
          >
            {downloadSuccess ? <Check size={18} /> : <Download size={18} />}
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                {downloading ? 'Creating PDF...' : downloadSuccess ? 'Downloaded!' : 'Download PDF'}
              </div>
              <div style={{ fontSize: '0.6875rem', opacity: 0.85 }}>
                {downloadSuccess ? 'Saved to Downloads' : '1-Sheet High-Res A4'}
              </div>
            </div>
          </button>

          {/* Open / View PDF in Browser Tab */}
          <button
            type="button"
            onClick={handleOpenPdfInTab}
            disabled={viewingTab}
            className="btn btn-secondary"
            style={{ padding: '0.875rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-start' }}
          >
            <ExternalLink size={18} style={{ color: 'var(--primary)' }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                {viewingTab ? 'Opening...' : 'Open PDF in Tab'}
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Direct full-screen view</div>
            </div>
          </button>

          {/* Instant Print / Save as PDF */}
          <button
            type="button"
            onClick={() => {
              onClose();
              setTimeout(() => printInvoice(elementId), 200);
            }}
            className="btn btn-secondary"
            style={{ padding: '0.875rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-start' }}
          >
            <Printer size={18} style={{ color: 'var(--primary)' }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Print / Save as PDF</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Native browser print</div>
            </div>
          </button>

          {/* WhatsApp Share */}
          <button
            type="button"
            onClick={() => shareViaWhatsApp(invoice, publicUrl)}
            className="btn btn-secondary"
            style={{ padding: '0.875rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-start' }}
          >
            <MessageSquareShare size={18} style={{ color: '#22c55e' }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Send WhatsApp</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Direct chat message</div>
            </div>
          </button>

          {/* Email Share */}
          <button
            type="button"
            onClick={() => shareViaEmail(invoice, publicUrl)}
            className="btn btn-secondary"
            style={{ padding: '0.875rem', display: 'flex', gap: '0.5rem', justifyContent: 'flex-start' }}
          >
            <Mail size={18} style={{ color: '#3b82f6' }} />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>Send via Email</div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>Open email client</div>
            </div>
          </button>
        </div>

        {/* Download Success Notice with Instant View Link */}
        {downloadSuccess && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid #10b981',
            borderRadius: 'var(--radius-md)',
            padding: '0.625rem 0.875rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.75rem',
            color: '#065f46'
          }}>
            <span><strong>Success:</strong> PDF downloaded to your computer!</span>
            <button
              type="button"
              onClick={handleOpenPdfInTab}
              style={{
                background: '#10b981',
                color: '#ffffff',
                border: 'none',
                borderRadius: '4px',
                padding: '0.25rem 0.6rem',
                fontSize: '0.6875rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Open in Tab
            </button>
          </div>
        )}

        {/* View as Client Button */}
        {invoice.public_uuid && (
          <a
            href={`/invoice/view/${invoice.public_uuid}`}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
            style={{ width: '100%', fontSize: '0.8125rem' }}
          >
            <ExternalLink size={15} /> Preview Public Client Landing Page
          </a>
        )}
      </div>
    </div>
  );
}
