// frontend/src/pages/LandingPage.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  FileText,
  Share2,
  BarChart3,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Zap,
  Receipt
} from 'lucide-react';
import ThemeToggle from '../components/Layout/ThemeToggle';

const FEATURES = [
  {
    icon: Building2,
    title: 'Multi-Business Profiles',
    description:
      'Manage multiple companies or brands under one account with custom logos, brand colors, and mottos.'
  },
  {
    icon: FileText,
    title: 'Branded PDF Invoices',
    description:
      'Choose from clean professional templates and export crisp, print-ready PDF invoices in a single click.'
  },
  {
    icon: Share2,
    title: 'Live Shareable Links',
    description:
      'Send clients a dedicated online invoice link they can view on any device — no attachments required.'
  },
  {
    icon: BarChart3,
    title: 'Real-Time Tracking',
    description:
      'Stay on top of paid, pending, and overdue balances with clear client records and revenue summaries.'
  }
];

const STEPS = [
  {
    step: '01',
    title: 'Sign In or Create an Account',
    description: 'Set up your profile and business branding in less than a minute.'
  },
  {
    step: '02',
    title: 'Build Your Invoice',
    description: 'Pick a client, add line items, taxes, or discounts, and preview live.'
  },
  {
    step: '03',
    title: 'Share & Get Paid',
    description: 'Download a polished PDF or share a live client link right away.'
  }
];

export default function LandingPage() {
  const navigate = useNavigate();

  const handleGuestDemo = () => {
    sessionStorage.setItem('neziz_guest_mode', 'true');
    navigate('/');
  };

  return (
    <div className="landing-page">
      {/* Decorative background glow */}
      <div className="landing-bg-glow" aria-hidden="true" />

      {/* Top Navigation */}
      <header className="landing-header glass-panel">
        <div className="container landing-header-inner">
          <Link to="/" className="landing-brand">
            <img
              src="/Neziz-logo2.png"
              alt="Neziz Digital Solutions"
              className="navbar-brand-logo"
            />
            <span className="navbar-pwa-badge">Invoice PWA</span>
          </Link>

          <div className="landing-header-actions">
            <Link to="/pricing" className="btn btn-outline btn-sm landing-signin-btn">
              Pricing
            </Link>
            <ThemeToggle />
            <Link to="/login" className="btn btn-outline btn-sm landing-signin-btn">
              Sign In
            </Link>
            <Link to="/login" className="btn btn-primary btn-sm">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="landing-hero container">
        <div className="landing-hero-copy">
          <div className="landing-pill">
            <Sparkles size={14} />
            <span>Smart Multi-Business Invoicing</span>
          </div>

          <h1 className="landing-title">
            Create &amp; Send Professional Invoices{' '}
            <span className="landing-title-accent">in Seconds</span>
          </h1>

          <p className="landing-subtitle">
            Neziz Invoice helps freelancers, agencies, and growing businesses create
            custom-branded invoices, manage clients, export print-ready PDFs, and track
            every payment from one fast workspace.
          </p>

          <div className="landing-cta-group">
            <Link to="/login" className="btn btn-primary btn-lg">
              Get Started <ArrowRight size={18} />
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Create Free Account
            </Link>
          </div>

          <div className="landing-trust-row">
            <span>
              <CheckCircle2 size={15} /> Free to start
            </span>
            <span>
              <Zap size={15} /> Instant PDF export
            </span>
            <span>
              <ShieldCheck size={15} /> Works on desktop &amp; mobile
            </span>
          </div>
        </div>

        {/* Live Invoice Preview Mockup */}
        <div className="landing-hero-visual" aria-hidden="true">
          <div className="card glass-panel landing-mockup">
            <div className="landing-mockup-top">
              <div className="landing-mockup-brand">
                <div className="landing-mockup-icon">
                  <Receipt size={18} />
                </div>
                <div>
                  <div className="landing-mockup-biz">Neziz Studio</div>
                  <div className="landing-mockup-inv">INV-2026-0042</div>
                </div>
              </div>
              <span className="badge badge-paid">Paid</span>
            </div>

            <div className="landing-mockup-meta">
              <div>
                <span className="landing-mockup-label">Billed To</span>
                <strong>Acme Creative Ltd.</strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className="landing-mockup-label">Due Date</span>
                <strong>Dec 21, 2026</strong>
              </div>
            </div>

            <div className="landing-mockup-items">
              <div className="landing-mockup-row landing-mockup-row-head">
                <span>Description</span>
                <span>Amount</span>
              </div>
              <div className="landing-mockup-row">
                <span>Brand Identity &amp; UI Design</span>
                <span>$1,800.00</span>
              </div>
              <div className="landing-mockup-row">
                <span>Web Application Development</span>
                <span>$2,450.00</span>
              </div>
              <div className="landing-mockup-row">
                <span>Priority Launch Support</span>
                <span>$350.00</span>
              </div>
            </div>

            <div className="landing-mockup-total">
              <span>Total Paid</span>
              <strong>$4,600.00</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="landing-section container">
        <div className="landing-section-head">
          <h2>Everything you need to bill with confidence</h2>
          <p>Built for speed, clarity, and multi-brand flexibility right out of the box.</p>
        </div>

        <div className="landing-features-grid">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="card landing-feature-card">
                <div className="landing-feature-icon">
                  <Icon size={22} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="landing-section container">
        <div className="landing-section-head">
          <h2>How it works</h2>
          <p>Go from sign-in to your first sent invoice in three simple steps.</p>
        </div>

        <div className="landing-steps-grid">
          {STEPS.map((item) => (
            <div key={item.step} className="card landing-step-card">
              <span className="landing-step-num">{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="landing-section container">
        <div className="card glass-panel landing-bottom-cta">
          <h2>Ready to streamline your invoicing?</h2>
          <p>
            Sign in to your workspace or explore the interactive demo to see how Neziz
            Invoice works.
          </p>
          <div className="landing-cta-group" style={{ justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary btn-lg">
              Get Started <ArrowRight size={18} />
            </Link>
            <button
              type="button"
              onClick={handleGuestDemo}
              className="btn btn-outline btn-lg"
            >
              <Sparkles size={16} style={{ color: '#eab308' }} />
              Try Demo Mode
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container landing-footer-inner">
          <span>© {new Date().getFullYear()} Neziz Invoice Generator</span>
          <div className="landing-footer-links">
            <Link to="/pricing">Pricing</Link>
            <Link to="/login">Sign In</Link>
            <Link to="/register">Register</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
