// frontend/src/pages/ClientsPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Users, 
  Plus, 
  Search, 
  Mail, 
  Phone, 
  MapPin, 
  FileText, 
  Edit3, 
  Trash2, 
  ArrowRight 
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { confirmDialog, alertError, showSwalToast } from '../utils/swal';
import { useBusiness } from '../context/BusinessContext';

export default function ClientsPage() {
  const { isAuthenticated } = useAuth();
  const { activeBusiness } = useBusiness();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);

  const initialForm = {
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    city: '',
    state: '',
    zip_code: '',
    country: '',
    tax_id: '',
    notes: ''
  };

  const [formData, setFormData] = useState(initialForm);

  const fetchClients = async () => {
    setLoading(true);

    // In guest / offline mode, read directly from local storage without calling protected API
    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_clients') || '[]');
      setClients(local);
      setLoading(false);
      return;
    }

    try {
      const res = await api.getClients(activeBusiness?.id);
      if (res.success && res.data) {
        setClients(res.data);
      }
    } catch (err) {
      console.warn('Clients API fetch fallback:', err);
      const local = JSON.parse(localStorage.getItem('neziz_clients') || '[]');
      setClients(local);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClients();
  }, [activeBusiness?.id, isAuthenticated]);

  const handleOpenCreate = () => {
    setEditingClient(null);
    setFormData(initialForm);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingClient(c);
    setFormData(c);
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_clients') || '[]');
      if (editingClient) {
        const updated = local.map(c => String(c.id) === String(editingClient.id) ? { ...formData, id: editingClient.id } : c);
        localStorage.setItem('neziz_clients', JSON.stringify(updated));
      } else {
        const newClient = {
          ...formData,
          id: `guest-client-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          created_at: new Date().toISOString()
        };
        localStorage.setItem('neziz_clients', JSON.stringify([newClient, ...local]));
      }
      fetchClients();
      setIsModalOpen(false);
      return;
    }

    try {
      if (editingClient) {
        await api.updateClient({ ...formData, id: editingClient.id });
      } else {
        await api.createClient({ ...formData, business_id: activeBusiness?.id });
      }
      fetchClients();
      setIsModalOpen(false);
    } catch (err) {
      console.error('Save client error:', err);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await confirmDialog({
      title: 'Delete this client?',
      text: 'This action cannot be undone.',
      confirmText: 'Yes, delete'
    });
    if (!confirmed) return;
    
    if (!isAuthenticated) {
      const local = JSON.parse(localStorage.getItem('neziz_clients') || '[]');
      const filtered = local.filter(c => String(c.id) !== String(id));
      localStorage.setItem('neziz_clients', JSON.stringify(filtered));
      setClients(filtered);
      showSwalToast('Client deleted');
      return;
    }

    try {
      await api.deleteClient(id);
      setClients(prev => prev.filter(c => c.id !== id));
      showSwalToast('Client deleted');
    } catch (err) {
      console.error('Delete client error:', err);
      alertError('Delete failed', err.message || 'Failed to delete client.');
    }
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container page-wrapper" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            Client Address Book
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
            Maintain contact details, tax numbers, and billing addresses for your customers.
          </p>
        </div>

        <button type="button" onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} /> Add New Client
        </button>
      </div>

      {/* Search Bar */}
      <div className="card" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            className="input"
            style={{ paddingLeft: '2.25rem' }}
            placeholder="Search clients by name, company or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Client Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '1.25rem'
      }}>
        {filteredClients.map((client) => (
          <div key={client.id} className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
                    {client.name}
                  </h3>
                  {client.company && (
                    <div style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 600, marginTop: '0.15rem' }}>
                      {client.company}
                    </div>
                  )}
                </div>

                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800
                }}>
                  {client.name.charAt(0)}
                </div>
              </div>

              <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                {client.email && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>{client.email}</span>
                  </div>
                )}
                {client.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={14} style={{ color: 'var(--text-muted)' }} />
                    <span>{client.phone}</span>
                  </div>
                )}
                {client.address && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <MapPin size={14} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{client.address}</span>
                  </div>
                )}
                {client.tax_id && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    Tax / VAT: <strong>{client.tax_id}</strong>
                  </div>
                )}
              </div>
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Link
                to={`/invoices/new`}
                className="btn btn-primary btn-sm"
                style={{ fontSize: '0.75rem' }}
              >
                Create Invoice <ArrowRight size={12} />
              </Link>

              <div style={{ display: 'flex', gap: '0.35rem' }}>
                <button
                  type="button"
                  onClick={() => handleOpenEdit(client)}
                  className="btn btn-secondary btn-icon btn-sm"
                  title="Edit client"
                >
                  <Edit3 size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(client.id)}
                  className="btn btn-outline btn-icon btn-sm"
                  style={{ color: 'var(--danger)' }}
                  title="Delete client"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredClients.length === 0 && (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 1rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
            <Users size={32} style={{ color: 'var(--text-muted)', margin: '0 auto 0.5rem auto' }} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>No clients found</h3>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Add client profiles to quickly prefill client information on future invoices.
            </p>
          </div>
        )}
      </div>

      {/* Add / Edit Client Modal */}
      {isModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '1rem'
        }}>
          <div className="card glass-panel" style={{
            maxWidth: '560px',
            width: '100%',
            padding: '1.75rem',
            position: 'relative'
          }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '1.25rem', color: 'var(--text-primary)' }}>
              {editingClient ? 'Edit Client Details' : 'Add New Client'}
            </h2>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Client Name *</label>
                  <input
                    type="text"
                    required
                    className="input"
                    placeholder="Full name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Company / Organization</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="Company name"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="client@domain.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Phone Number</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Billing Address</label>
                <textarea
                  className="textarea"
                  style={{ minHeight: '60px' }}
                  placeholder="Street address, City, State, ZIP & Country"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Tax ID / VAT Registration</label>
                <input
                  type="text"
                  className="input"
                  placeholder="e.g. EU-VAT-99210"
                  value={formData.tax_id}
                  onChange={(e) => setFormData({ ...formData, tax_id: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Client
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
