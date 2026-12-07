// frontend/src/components/Layout/ThemeToggle.jsx
import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme mode"
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`btn btn-secondary btn-icon ${className}`}
      style={{
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)'
      }}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-amber-400" style={{ animation: 'spinIn 0.3s ease' }} />
      ) : (
        <Moon className="w-5 h-5 text-slate-700" style={{ animation: 'spinIn 0.3s ease' }} />
      )}
    </button>
  );
}
