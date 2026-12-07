// frontend/src/pages/InvoiceCreateEditPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Save, 
  Share2, 
  Printer, 
  Download, 
  ArrowLeft, 
  Sparkles, 
  Eye, 
  EyeOff, 
  Palette, 
  Check, 
  Copy,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useBusiness } from '../context/BusinessContext';
import InvoiceEditor from '../components/Invoice/InvoiceEditor';
import InvoiceLivePreview from '../components/Invoice/InvoiceLivePreview';
import TemplateSelector from '../components/Invoice/TemplateSelector';
import BrandingCustomizer from '../components/Invoice/BrandingCustomizer';
import ShareModal from '../components/Invoice/ShareModal';
import { showSwalToast } from '../utils/swal';
import confetti from 'canvas-confetti';

export default function InvoiceCreateEditPage() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { activeBusiness, updateBusiness } = useBusiness();

  const [activeTab, setActiveTab] = useState('editor'); // 'editor', 'templates', 'branding'
  const [showPreviewMobile, setShowPreviewMobile] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingInvoice, setLoadingInvoice] = useState(isEditMode);
  const [notFound, setNotFound] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [clients, setClients] = useState([]);

  const ECOM_SAMPLE_ITEMS = [
    {
      description: 'E-Commerce Frontend UI/UX Development',
      details: 'Custom responsive catalog, search & category filtering, interactive shopping cart, mobile-first checkout flow, and PWA integration.',
      quantity: 1,
      unit_price: 6500.00,
      tax_rate: 0,
      amount: 6500.00
    },
    {
      description: 'Backend Architecture & Payment Gateway Integration',
      details: 'Secure REST API, automated order processing, admin inventory management, Paystack / Mobile Money & Card integration, automated email/SMS receipt dispatch.',
      quantity: 1,
      unit_price: 5500.00,
      tax_rate: 0,
      amount: 5500.00
    },
    {
      description: 'Cloud VPS Server Setup & 1-Year Hosting',
      details: 'High-performance Linux VPS deployment, Nginx web server configuration, database optimization, firewall hardening, and free Automated SSL Certificate (12 Months).',
      quantity: 1,
      unit_price: 1800.00,
      tax_rate: 0,
      amount: 1800.00
    },
    {
      description: 'Domain Registration & DNS Management (1 Year)',
      details: 'Custom domain name registration (.com / .com.gh), Cloudflare DNS setup, and professional corporate email routing.',
      quantity: 1,
      unit_price: 350.00,
      tax_rate: 0,
      amount: 350.00
    },
    {
      description: 'Maintenance & Security Retainer (First 3 Months)',
      details: 'Weekly offsite database backups, security patches & dependency updates, uptime monitoring, and priority technical support (3-month block).',
      quantity: 3,
      unit_price: 650.00,
      tax_rate: 0,
      amount: 1950.00
    }
  ];

  const BLANK_ITEM = {
    description: '',
    details: '',
    quantity: 1,
    unit_price: 0,
    tax_rate: 0,
    amount: 0
  };

  const [invoiceData, setInvoiceData] = useState({
    business_id: activeBusiness?.id || 1,
    invoice_number: 'INV-' + Math.floor(100000 + Math.random() * 900000),
    po_number: '',
    issue_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    status: 'pending',
    template: 'modern',
    currency: activeBusiness?.currency || 'GHS',
    currency_symbol: activeBusiness?.currency_symbol || 'GH₵',
    client_id: '',
    client_name: '',
    client_email: '',
    client_phone: '',
    client_address: '',
    client_tax_id: '',
    subtotal: 0,
    discount_type: 'percentage',
    discount_value: 0,
    discount_amount: 0,
    tax_rate: 0,
    tax_amount: 0,
    shipping: 0,
    total: 0,
    amount_paid: 0,
    balance_due: 0,
    notes: activeBusiness?.payment_terms || 'Thank you for your business! Please remit payment before the due date.',
    terms: 'Payment due within 14 calendar days from invoice issue date.',
    payment_details: '',
    signature_data: activeBusiness?.digital_signature || '',
    items: [BLANK_ITEM]
  });

  const loadPreset = (type) => {
    if (type === 'ecom') {
      setInvoiceData(prev => ({
        ...prev,
        po_number: 'PO-ECOM-2026',
        client_name: 'Acme Retail & Co.',
        client_email: 'billing@acmeretail.com',
        client_phone: '+233 24 000 0000',
        client_address: 'Accra Digital Centre, Ring Road West, Accra, Ghana',
        currency: 'GHS',
        currency_symbol: 'GH₵',
        items: ECOM_SAMPLE_ITEMS,
        discount_type: 'fixed',
        discount_value: 1600.00,
        discount_amount: 1600.00,
        subtotal: 16100.00,
        total: 14500.00,
        balance_due: 14500.00,
        notes: 'Thank you for choosing us for your e-commerce project! 60% mobilization deposit is required to commence development.',
        terms: 'Payment Milestones: 60% upon kickoff, 40% upon final testing, domain launch, and handover. Maintenance retainer starts after 30 days of warranty.',
        payment_details: 'Bank: Ecobank Ghana Ltd\nAccount Name: Acme Retail & Co.\nAccount Number: 1441002938192\nSWIFT: ECOGHAC'
      }));
      showToast('Loaded E-Commerce sample invoice!');
    }
  };

  const { isAuthenticated } = useAuth();

  // Load clients & invoice if editing
  useEffect(() => {
    async function loadData() {
      if (isAuthenticated && activeBusiness?.id) {
        try {
          const cRes = await api.getClients(activeBusiness.id);
          if (cRes.success && cRes.data) {
            setClients(cRes.data);
          }
        } catch (err) {
          console.warn('Clients load skipped:', err.message);
        }
      } else {
        const localClients = JSON.parse(localStorage.getItem('neziz_clients') || '[]');
        setClients(localClients);
      }

      if (isEditMode) {
        setLoadingInvoice(true);
        setNotFound(false);
        if (isAuthenticated) {
          try {
            const invRes = await api.getInvoice(id);
            if (invRes.success && invRes.data) {
              setInvoiceData(invRes.data);
            } else {
              setNotFound(true);
            }
          } catch (err) {
            console.warn('Invoice fetch error:', err.message);
            setNotFound(true);
          } finally {
            setLoadingInvoice(false);
          }
        } else {
          const localInvoices = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
          const found = localInvoices.find(i => String(i.id) === String(id));
          if (found) {
            setInvoiceData(found);
          } else {
            setNotFound(true);
          }
          setLoadingInvoice(false);
        }
      } else {
        setLoadingInvoice(false);
        setNotFound(false);
      }
    }
    loadData();
  }, [id, activeBusiness?.id, isEditMode, isAuthenticated]);

  const validateInvoice = (inv) => {
    const errs = [];
    const items = inv?.items || [];
    items.forEach((item, idx) => {
      const qty = Number(item.quantity);
      const price = Number(item.unit_price);
      if (item.quantity === '' || Number.isNaN(qty) || qty < 0) {
        errs.push(`Item #${idx + 1}: Quantity must be 0 or greater.`);
      }
      if (item.unit_price === '' || Number.isNaN(price) || price < 0) {
        errs.push(`Item #${idx + 1}: Unit price cannot be negative.`);
      }
    });
    const discountVal = Number(inv?.discount_value ?? 0);
    if (Number.isNaN(discountVal) || discountVal < 0) {
      errs.push('Discount cannot be negative.');
    } else if ((inv?.discount_type || 'percentage') === 'percentage' && discountVal > 100) {
      errs.push('Percentage discount must be between 0% and 100%.');
    }
    const taxRate = Number(inv?.tax_rate ?? 0);
    if (Number.isNaN(taxRate) || taxRate < 0 || taxRate > 100) {
      errs.push('Tax rate must be between 0% and 100%.');
    }
    const shipping = Number(inv?.shipping ?? 0);
    if (Number.isNaN(shipping) || shipping < 0) {
      errs.push('Shipping cannot be negative.');
    }
    const amountPaid = Number(inv?.amount_paid ?? 0);
    if (Number.isNaN(amountPaid) || amountPaid < 0) {
      errs.push('Amount paid cannot be negative.');
    }
    return errs;
  };

  const handleInvoiceChange = (fields) => {
    setInvoiceData(prev => {
      const next = { ...prev, ...fields };
      if (validationErrors.length > 0) {
        setValidationErrors(validateInvoice(next));
      }
      return next;
    });
  };

  const showToast = (msg, type = 'success') => {
    showSwalToast(msg, type === 'error' ? 'error' : 'success');
  };

  const handleSave = async (statusOverride) => {
    const errs = validateInvoice(invoiceData);
    setValidationErrors(errs);
    if (errs.length > 0) {
      showToast(errs[0], 'error');
      return;
    }

    setSaving(true);
    const payload = {
      ...invoiceData,
      business_id: activeBusiness?.id || 1,
      status: statusOverride || invoiceData.status || 'pending'
    };

    try {
      if (isAuthenticated) {
        if (isEditMode) {
          await api.updateInvoice({ ...payload, id });
          showToast('Invoice updated successfully!');
        } else {
          const res = await api.createInvoice(payload);
          showToast('Invoice created successfully!');
          const newId = res.data?.id;
          if (newId) {
            setInvoiceData(prev => ({ ...prev, ...res.data, id: newId }));
            navigate(`/invoices/edit/${newId}`, { replace: true });
          }
        }
      } else {
        // Guest mode - generate local unique ID
        const guestId = payload.id || `guest-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
        payload.id = guestId;
        setInvoiceData(prev => ({ ...prev, id: guestId }));
        showToast('Invoice saved locally to device!');
      }

      // Save local backup copy for offline access
      const localInvoices = JSON.parse(localStorage.getItem('neziz_invoices') || '[]');
      const updatedLocal = [payload, ...localInvoices.filter(i => String(i.id) !== String(payload.id))];
      localStorage.setItem('neziz_invoices', JSON.stringify(updatedLocal));

      if (payload.status === 'paid') {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }

      setShareModalOpen(true);
    } catch (err) {
      console.error('Save invoice error:', err);
      showToast(err.message || 'Failed to save invoice.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loadingInvoice) {
    return (
      <div className="container page-wrapper" style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 0.75rem' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading invoice...</p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container page-wrapper" style={{ minHeight: '65vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
        <div className="card glass-panel" style={{ maxWidth: '440px', width: '100%', padding: '2.5rem', textAlign: 'center' }}>
          <AlertCircle size={44} style={{ color: 'var(--danger)', margin: '0 auto 1rem' }} />
          <h1 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: '0.5rem' }}>Invoice Not Found</h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', lineHeight: 1.55 }}>
            This invoice does not exist or you do not have permission to view it.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/invoices" className="btn btn-primary">View My Invoices</Link>
            <Link to="/" className="btn btn-outline">Dashboard</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-wrapper" style={{ paddingTop: '1.5rem', paddingBottom: '4rem' }}>
      
      {/* Inline Validation Errors Banner */}
      {validationErrors.length > 0 && (
        <div
          role="alert"
          style={{
            background: 'var(--danger-bg)',
            border: '1px solid rgba(239, 68, 68, 0.35)',
            borderRadius: 'var(--radius-md)',
            padding: '0.875rem 1.125rem',
            color: 'var(--danger)',
            fontSize: '0.8125rem',
            marginBottom: '1rem'
          }}
        >
          <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.35rem' }}>
            <AlertCircle size={16} /> Please fix the following before saving:
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}

      {/* Toast Alert */}
      {toastMessage && (
        <div className="toast-container">
          <div className={`toast ${toastMessage.type}`}>
            <Check size={18} />
            <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{toastMessage.msg}</span>
          </div>
        </div>
      )}

      {/* Top Header & Fast Action Bar */}
      <div className="glass-panel" style={{
        padding: '1rem 1.5rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={() => navigate('/invoices')}
            className="btn btn-secondary btn-icon"
            title="Back to invoices"
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
              {isEditMode ? `Edit Invoice #${invoiceData.invoice_number}` : 'Create New Invoice'}
            </h1>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>
              {activeBusiness?.name} • Live Instant Customizer
            </p>
          </div>
        </div>

        {/* Tab & View Mode Toggles */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          
          <div style={{ display: 'flex', background: 'var(--bg-subtle)', padding: '0.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`btn btn-sm ${activeTab === 'editor' ? 'btn-primary' : 'btn-outline'}`}
              style={{ border: 'none' }}
            >
              Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('templates')}
              className={`btn btn-sm ${activeTab === 'templates' ? 'btn-primary' : 'btn-outline'}`}
              style={{ border: 'none' }}
            >
              Templates ({invoiceData.template})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('branding')}
              className={`btn btn-sm ${activeTab === 'branding' ? 'btn-primary' : 'btn-outline'}`}
              style={{ border: 'none' }}
            >
              Branding
            </button>
          </div>

          {/* Toggle Mobile Preview */}
          <button
            type="button"
            onClick={() => setShowPreviewMobile(!showPreviewMobile)}
            className="btn btn-secondary btn-sm"
            style={{ display: 'none' }}
            id="mobile-preview-toggle"
          >
            {showPreviewMobile ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{showPreviewMobile ? 'Hide Preview' : 'Show Preview'}</span>
          </button>

          {/* Save & Share Buttons */}
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="btn btn-primary btn-sm"
            style={{ padding: '0.5rem 1rem' }}
          >
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save & Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShareModalOpen(true)}
            className="btn btn-secondary btn-sm"
          >
            <Share2 size={16} />
          </button>

        </div>
      </div>

      {/* Sub Tabs Content (Templates Chooser or Branding Customizer) */}
      {activeTab === 'templates' && (
        <TemplateSelector
          selectedTemplate={invoiceData.template}
          onSelectTemplate={(tmplId) => {
            handleInvoiceChange({ template: tmplId });
            showToast(`Applied ${tmplId.toUpperCase()} template`);
          }}
        />
      )}

      {activeTab === 'branding' && (
        <BrandingCustomizer
          business={activeBusiness}
          onChange={(fields) => updateBusiness({ ...activeBusiness, ...fields })}
        />
      )}

      {/* Main Dual-Pane Studio Layout (Editor on Left, Live Rendered Canvas on Right) */}
      <div className="invoice-studio-grid">
        
        {/* Left Form Pane */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', minWidth: 0 }}>
          <InvoiceEditor
            invoice={invoiceData}
            onChange={handleInvoiceChange}
            clients={clients}
            business={activeBusiness}
          />
        </div>

        {/* Right Live Canvas Pane */}
        <div className="invoice-preview-sticky-pane" style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-secondary)' }}>
                Live Canvas Preview
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setShareModalOpen(true)}
                className="btn btn-secondary btn-sm"
                title="Download PDF or Print"
              >
                <Download size={14} /> Export PDF
              </button>
            </div>
          </div>

          {/* Interactive Live Invoice Canvas */}
          <div style={{
            background: 'var(--bg-subtle)',
            padding: '1rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            maxHeight: 'calc(100vh - 120px)',
            overflowY: 'auto'
          }}>
            <InvoiceLivePreview
              invoice={invoiceData}
              business={activeBusiness}
              elementId="invoice-preview-capture"
            />
          </div>
        </div>

      </div>

      {/* Share & Download Modal */}
      {shareModalOpen && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          invoice={invoiceData}
          business={activeBusiness}
          elementId="invoice-preview-capture"
        />
      )}

    </div>
  );
}
