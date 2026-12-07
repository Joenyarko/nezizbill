// frontend/src/components/Layout/MobileBottomNav.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  Plus, 
  Users, 
  Building2 
} from 'lucide-react';

export default function MobileBottomNav() {
  return (
    <nav className="mobile-bottom-nav no-print">
      <ul>
        {/* Dashboard */}
        <li>
          <NavLink 
            to="/" 
            end
            className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={20} />
            <span>Overview</span>
          </NavLink>
        </li>

        {/* Invoices */}
        <li>
          <NavLink 
            to="/invoices" 
            className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
          >
            <FileText size={20} />
            <span>Invoices</span>
          </NavLink>
        </li>

        {/* Center Primary Action: + Create */}
        <li>
          <NavLink 
            to="/invoices/new" 
            className="mobile-nav-item create-btn"
            aria-label="Create New Invoice"
            title="Create New Invoice"
          >
            <Plus size={24} />
          </NavLink>
        </li>

        {/* Clients */}
        <li>
          <NavLink 
            to="/clients" 
            className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
          >
            <Users size={20} />
            <span>Clients</span>
          </NavLink>
        </li>

        {/* Businesses / Brands */}
        <li>
          <NavLink 
            to="/businesses" 
            className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}
          >
            <Building2 size={20} />
            <span>Brands</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}
