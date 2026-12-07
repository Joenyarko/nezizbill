// frontend/src/services/api.js

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('neziz_token');
  
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  } else {
    const isPublicEndpoint = 
      endpoint.includes('/auth/login') || 
      endpoint.includes('/auth/register') || 
      endpoint.includes('/auth/forgot-password') || 
      endpoint.includes('/auth/reset-password') || 
      endpoint.includes('/invoices/view.php') ||
      endpoint.includes('/invoices/public.php') ||
      endpoint.includes('/subscription/plans.php') ||
      endpoint.includes('/payments/');
    if (!isPublicEndpoint) {
      throw new ApiError('Authentication required. Operating in offline/guest demo mode.', 401);
    }
  }

  // Support FormData uploads
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  try {
    const cleanEndpoint = endpoint.startsWith('/api/') ? endpoint.substring(4) : endpoint;
    const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${cleanEndpoint}`;
    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // Plan limit / premium feature hit -> let the app show the upgrade dialog
      if (response.status === 402 && data.code === 'upgrade_required' && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('neziz:upgrade', {
          detail: { message: data.message, feature: data.feature }
        }));
      }
      if (response.status === 401 && !endpoint.includes('/auth/login')) {
        // Token expired or invalid
        localStorage.removeItem('neziz_token');
        localStorage.removeItem('neziz_user');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('neziz:unauthorized'));
        }
      }
      throw new ApiError(data.message || 'An unexpected error occurred.', response.status, data);
    }

    return data;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(err.message || 'Network error, please check connection.', 0);
  }
}

export const api = {
  // Auth
  register: (payload) => request('/auth/register.php', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => request('/auth/login.php', { method: 'POST', body: JSON.stringify(payload) }),
  forgotPassword: (email) => request('/auth/forgot-password.php', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload) => request('/auth/reset-password.php', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => request('/auth/me.php', { method: 'GET' }),

  // Businesses
  getBusinesses: () => request('/businesses/index.php', { method: 'GET' }),
  createBusiness: (payload) => request('/businesses/create.php', { method: 'POST', body: JSON.stringify(payload) }),
  updateBusiness: (payload) => request('/businesses/update.php', { method: 'POST', body: JSON.stringify(payload) }),
  deleteBusiness: (id) => request('/businesses/delete.php', { method: 'POST', body: JSON.stringify({ id }) }),
  uploadLogo: (formData) => request('/businesses/upload-logo.php', { method: 'POST', body: formData }),

  // Invoices
  getInvoices: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/invoices/index.php?${query}`, { method: 'GET' });
  },
  getInvoice: (id) => request(`/invoices/get.php?id=${id}`, { method: 'GET' }),
  createInvoice: (payload) => request('/invoices/create.php', { method: 'POST', body: JSON.stringify(payload) }),
  updateInvoice: (payload) => request('/invoices/update.php', { method: 'POST', body: JSON.stringify(payload) }),
  deleteInvoice: (id) => request('/invoices/delete.php', { method: 'POST', body: JSON.stringify({ id }) }),
  duplicateInvoice: (id) => request('/invoices/duplicate.php', { method: 'POST', body: JSON.stringify({ id }) }),
  getPublicInvoice: (uuid) => request(`/invoices/public.php?uuid=${uuid}`, { method: 'GET' }),

  // Clients
  getClients: (businessId) => request(`/clients/index.php${businessId ? `?business_id=${businessId}` : ''}`, { method: 'GET' }),
  createClient: (payload) => request('/clients/create.php', { method: 'POST', body: JSON.stringify(payload) }),
  updateClient: (payload) => request('/clients/update.php', { method: 'POST', body: JSON.stringify(payload) }),
  deleteClient: (id) => request('/clients/delete.php', { method: 'POST', body: JSON.stringify({ id }) }),

  // Subscription
  getPlans: () => request('/subscription/plans.php', { method: 'GET' }),
  getSubscription: () => request('/subscription/status.php', { method: 'GET' }),
  startCheckout: (interval) => request('/subscription/checkout.php', { method: 'POST', body: JSON.stringify({ interval }) }),
  verifyPayment: (reference) => request(`/subscription/verify.php?reference=${encodeURIComponent(reference)}`, { method: 'GET' }),

  // Generic methods (used by admin pages & other dynamic calls)
  get:    (endpoint, opts = {}) => request(endpoint, { method: 'GET', ...opts }),
  post:   (endpoint, body, opts = {}) => request(endpoint, { method: 'POST', body: JSON.stringify(body), ...opts }),
  patch:  (endpoint, body, opts = {}) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body), ...opts }),
  put:    (endpoint, body, opts = {}) => request(endpoint, { method: 'PUT', body: JSON.stringify(body), ...opts }),
  delete: (endpoint, body, opts = {}) => request(endpoint, { method: 'DELETE', body: JSON.stringify(body), ...opts }),
};

export default api;
