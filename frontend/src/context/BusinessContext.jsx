// frontend/src/context/BusinessContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const BusinessContext = createContext();

const DEFAULT_BUSINESS = {
  id: 1,
  name: "Neziz Digital Solutions",
  motto: "Quality Services & Professional Excellence",
  description: "Full-service digital engineering, modern design, and global business consulting.",
  logo_url: "/Neziz-logo2.png",
  primary_color: "#e11d48",
  secondary_color: "#9f1239",
  email: "billing@neziz.com",
  phone: "+233 24 000 0000",
  address: "Accra Digital Centre, Ring Road West, Accra, Ghana",
  city: "Accra",
  state: "Greater Accra",
  zip_code: "00233",
  country: "Ghana",
  tax_id: "GH-TIN-8921048",
  currency: "GHS",
  currency_symbol: "GH₵",
  bank_name: "Ecobank Ghana",
  bank_account_name: "Neziz Digital Solutions",
  bank_account_number: "1441002938192",
  bank_routing_or_swift: "ECOGHAC",
  payment_terms: "Payment due within 14 calendar days from the invoice issue date.",
  digital_signature: "",
  is_default: 1
};

export function BusinessProvider({ children }) {
  const { isAuthenticated } = useAuth();
  
  const [businesses, setBusinesses] = useState(() => {
    try {
      const saved = localStorage.getItem('neziz_businesses');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      return [DEFAULT_BUSINESS];
    } catch {
      return [DEFAULT_BUSINESS];
    }
  });

  const [activeBusiness, setActiveBusiness] = useState(() => {
    try {
      const savedActive = localStorage.getItem('neziz_active_business');
      if (savedActive) {
        const parsedActive = JSON.parse(savedActive);
        if (parsedActive && parsedActive.name) return parsedActive;
      }
      const activeId = localStorage.getItem('neziz_active_business_id');
      const saved = localStorage.getItem('neziz_businesses');
      const parsed = saved ? JSON.parse(saved) : [DEFAULT_BUSINESS];
      const found = parsed.find(b => String(b.id) === String(activeId));
      return found || parsed[0] || DEFAULT_BUSINESS;
    } catch {
      return DEFAULT_BUSINESS;
    }
  });

  const [loading, setLoading] = useState(false);

  const fetchBusinesses = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await api.getBusinesses();
      if (res.success && res.data && res.data.length > 0) {
        setBusinesses(res.data);
        localStorage.setItem('neziz_businesses', JSON.stringify(res.data));
        
        // Retain or set active business
        const activeId = localStorage.getItem('neziz_active_business_id');
        const found = res.data.find(b => String(b.id) === String(activeId));
        setActiveBusiness(found || res.data[0]);
      }
    } catch (err) {
      console.warn('Could not fetch businesses from API, keeping local cache:', err.message);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchBusinesses();
    }
  }, [isAuthenticated, fetchBusinesses]);

  useEffect(() => {
    if (businesses && businesses.length > 0) {
      localStorage.setItem('neziz_businesses', JSON.stringify(businesses));
    }
  }, [businesses]);

  useEffect(() => {
    if (activeBusiness) {
      localStorage.setItem('neziz_active_business', JSON.stringify(activeBusiness));
      if (activeBusiness.id) {
        localStorage.setItem('neziz_active_business_id', String(activeBusiness.id));
      }
    }
  }, [activeBusiness]);

  const selectBusiness = (biz) => {
    setActiveBusiness(biz);
    localStorage.setItem('neziz_active_business', JSON.stringify(biz));
    localStorage.setItem('neziz_active_business_id', String(biz.id));
  };

  const createBusiness = async (bizData) => {
    try {
      const res = await api.createBusiness(bizData);
      if (res.success && res.data) {
        setBusinesses(prev => [res.data, ...prev]);
        setActiveBusiness(res.data);
        localStorage.setItem('neziz_active_business_id', res.data.id);
        return { success: true, data: res.data };
      }
    } catch (err) {
      // Local fallback mode
      const newLocalBiz = { ...bizData, id: Date.now() };
      setBusinesses(prev => [newLocalBiz, ...prev]);
      setActiveBusiness(newLocalBiz);
      return { success: true, data: newLocalBiz };
    }
  };

  const updateBusiness = async (bizData) => {
    try {
      const res = await api.updateBusiness(bizData);
      if (res.success && res.data) {
        setBusinesses(prev => prev.map(b => (b.id === res.data.id ? res.data : b)));
        if (activeBusiness?.id === res.data.id) {
          setActiveBusiness(res.data);
        }
        return { success: true, data: res.data };
      }
    } catch (err) {
      // Local fallback mode
      setBusinesses(prev => prev.map(b => (b.id === bizData.id ? { ...b, ...bizData } : b)));
      if (activeBusiness?.id === bizData.id) {
        setActiveBusiness(prev => ({ ...prev, ...bizData }));
      }
      return { success: true, data: bizData };
    }
  };

  const deleteBusiness = async (id) => {
    try {
      await api.deleteBusiness(id);
      const remaining = businesses.filter(b => b.id !== id);
      setBusinesses(remaining);
      if (activeBusiness?.id === id) {
        setActiveBusiness(remaining[0] || DEFAULT_BUSINESS);
      }
      return { success: true };
    } catch (err) {
      return { success: false, message: err.message };
    }
  };

  return (
    <BusinessContext.Provider
      value={{
        businesses,
        activeBusiness,
        loading,
        selectBusiness,
        createBusiness,
        updateBusiness,
        deleteBusiness,
        fetchBusinesses
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

export const useBusiness = () => useContext(BusinessContext);
