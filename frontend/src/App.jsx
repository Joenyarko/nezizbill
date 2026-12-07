import React from 'react';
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
import LandingPage from './pages/LandingPage';
import PricingPage from './pages/PricingPage';
import SubscriptionCallbackPage from './pages/SubscriptionCallbackPage';
import PublicInvoiceViewPage from './pages/PublicInvoiceViewPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';

function AppLayout() {
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const isPublicView = location.pathname.startsWith('/invoice/view/');
  const isAdminRoute  = location.pathname.startsWith('/admin');
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';
  const isPricingRoute = location.pathname === '/pricing';
  const isGuestAllowed = typeof window !== 'undefined' && sessionStorage.getItem('neziz_guest_mode') === 'true';
  const isLandingRoute =
    location.pathname === '/welcome' ||
    (location.pathname === '/' && !isAuthenticated && !isGuestAllowed);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '36px', height: '36px', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  // Direct users to login page if accessing protected routes while unauthenticated
  if (!isAuthenticated && !isPublicView && !isAuthRoute && !isGuestAllowed && !isAdminRoute && !isLandingRoute && !isPricingRoute) {
    return <Navigate to="/login" replace />;
  }

  const hideAppChrome = isPublicView || isAdminRoute || isLandingRoute || (isPricingRoute && !isAuthenticated && !isGuestAllowed);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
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
          <Route path="/businesses"              element={<BusinessesPage />} />
          <Route path="/clients"                 element={<ClientsPage />} />
          <Route path="/settings"                element={<SettingsPage />} />
          <Route path="/login"                   element={<LoginPage />} />
          <Route path="/register"                element={<RegisterPage />} />
          <Route path="/invoice/view/:uuid"      element={<PublicInvoiceViewPage />} />
          {/* Admin */}
          <Route path="/admin"                   element={<AdminDashboardPage />} />
          <Route path="/admin/*"                 element={<AdminDashboardPage />} />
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
