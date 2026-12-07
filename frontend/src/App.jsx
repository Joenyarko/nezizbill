import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BusinessProvider } from './context/BusinessContext';
import { SubscriptionProvider } from './context/SubscriptionContext';

import Navbar from './components/Layout/Navbar';
import MobileBottomNav from './components/Layout/MobileBottomNav';
import InstallPrompt from './components/InstallPrompt';
import UpgradeModal from './components/Pricing/UpgradeModal';

import DashboardPage from './pages/DashboardPage';
import InvoicesListPage from './pages/InvoicesListPage';
import InvoiceCreateEditPage from './pages/InvoiceCreateEditPage';
import BusinessesPage from './pages/BusinessesPage';
import ClientsPage from './pages/ClientsPage';
import SettingsPage from './pages/SettingsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LandingPage from './pages/LandingPage';
import PricingPage from './pages/PricingPage';
import SubscriptionCallbackPage from './pages/SubscriptionCallbackPage';
import PublicInvoiceViewPage from './pages/PublicInvoiceViewPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

const ROUTE_SEO = {
  '/': {
    title: 'Neziz Bill — Free Online Invoice Generator & Multi-Business Billing PWA',
    description: 'Create and send professional branded invoices in seconds with Neziz Bill. Manage multiple businesses, track payments, export PDFs, and share live invoice links.',
    canonical: 'https://nezizbill.online/',
    robots: 'index, follow'
  },
  '/welcome': {
    title: 'Neziz Bill — Free Online Invoice Generator & Multi-Business Billing PWA',
    description: 'Create and send professional branded invoices in seconds with Neziz Bill.',
    canonical: 'https://nezizbill.online/',
    robots: 'index, follow'
  },
  '/pricing': {
    title: 'Pricing — Free & Pro Plans | Neziz Bill',
    description: 'Start free with 5 invoices/month or upgrade to Neziz Bill Pro for unlimited invoices, up to 10 businesses, and all 6 premium invoice templates.',
    canonical: 'https://nezizbill.online/pricing',
    robots: 'index, follow'
  },
  '/login': {
    title: 'Sign In | Neziz Bill',
    description: 'Sign in to your Neziz Bill workspace to create invoices, manage clients, and track payments.',
    canonical: 'https://nezizbill.online/login',
    robots: 'index, follow'
  },
  '/register': {
    title: 'Create Free Account | Neziz Bill',
    description: 'Register your business on Neziz Bill and start sending custom-branded PDF invoices in seconds.',
    canonical: 'https://nezizbill.online/register',
    robots: 'index, follow'
  }
};

function RouteSeo() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = ROUTE_SEO[pathname] || {
      title: 'Neziz Bill — Smart Business Invoicing',
      description: 'Manage your invoices, clients, and business profiles in Neziz Bill.',
      canonical: `https://nezizbill.online${pathname}`,
      robots: 'noindex, nofollow'
    };
    document.title = meta.title;
    const setMeta = (name, content) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };
    setMeta('description', meta.description);
    setMeta('robots', meta.robots);
    let canon = document.querySelector('link[rel="canonical"]');
    if (!canon) {
      canon = document.createElement('link');
      canon.setAttribute('rel', 'canonical');
      document.head.appendChild(canon);
    }
    canon.setAttribute('href', meta.canonical);
  }, [pathname]);
  return null;
}

function AppLayout() {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const isPublicView = location.pathname.startsWith('/invoice/view/');
  const isAdminRoute  = location.pathname.startsWith('/admin');
  const isAuthRoute =
    location.pathname === '/login' ||
    location.pathname === '/register' ||
    location.pathname === '/forgot-password';
  const isPricingRoute = location.pathname === '/pricing';
  const isGuestAllowed = typeof window !== 'undefined' && sessionStorage.getItem('neziz_guest_mode') === 'true';
  const isLandingRoute =
    location.pathname === '/welcome' ||
    (location.pathname === '/' && !isAuthenticated && !isGuestAllowed);

  if (loading && !isPublicView) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  // Direct users to login page if accessing protected routes while unauthenticated
  const knownProtectedPrefixes = ['/invoices', '/businesses', '/clients', '/settings', '/subscription'];
  const isProtectedPath = knownProtectedPrefixes.some((p) => location.pathname === p || location.pathname.startsWith(`${p}/`));
  if (!isAuthenticated && !isGuestAllowed && isProtectedPath) {
    return <Navigate to="/login" replace />;
  }

  const hideAppChrome =
    isPublicView ||
    isAdminRoute ||
    isLandingRoute ||
    isAuthRoute ||
    (isPricingRoute && !isAuthenticated && !isGuestAllowed);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <RouteSeo />
      {!hideAppChrome && <Navbar />}

      <main style={{ flex: 1 }}>
        <Routes>
          <Route
            path="/"
            element={isAuthenticated || isGuestAllowed ? <DashboardPage /> : <LandingPage />}
          />
          <Route path="/welcome"                 element={<LandingPage />} />
          <Route path="/pricing"                 element={<PricingPage />} />
          <Route path="/subscription/callback"   element={<SubscriptionCallbackPage />} />
          <Route path="/invoices"                element={<InvoicesListPage />} />
          <Route path="/invoices/new"            element={<InvoiceCreateEditPage />} />
          <Route path="/invoices/edit/:id"       element={<InvoiceCreateEditPage />} />
          <Route path="/invoices/:id/edit"       element={<InvoiceCreateEditPage />} />
          <Route path="/businesses"              element={<BusinessesPage />} />
          <Route path="/clients"                 element={<ClientsPage />} />
          <Route path="/settings"                element={<SettingsPage />} />
          <Route path="/login"                   element={<LoginPage />} />
          <Route path="/register"                element={<RegisterPage />} />
          <Route path="/forgot-password"         element={<ForgotPasswordPage />} />
          <Route path="/invoice/view/:uuid"      element={<PublicInvoiceViewPage />} />
          {/* Admin */}
          <Route path="/admin"                   element={<AdminDashboardPage />} />
          <Route path="/admin/*"                 element={<AdminDashboardPage />} />
          {/* Catch-all 404 */}
          <Route path="*"                        element={<NotFoundPage />} />
        </Routes>
      </main>

      {!hideAppChrome && <MobileBottomNav />}
      {!isPublicView && !isAdminRoute && <InstallPrompt />}
      <UpgradeModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SubscriptionProvider>
          <BusinessProvider>
            <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <AppLayout />
            </BrowserRouter>
          </BusinessProvider>
        </SubscriptionProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
