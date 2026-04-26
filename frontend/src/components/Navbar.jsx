import React from 'react';
import { Activity, LogOut, FileText, LayoutDashboard, Settings } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => { logout(); navigate('/login'); };
  if (!user) return null;

  const dashPath = `/${user.role === 'hospital' ? 'hospital' : 'user'}/dashboard`;
  const isActive = (path) => location.pathname === path;

  const navLink = (path, label, Icon) => (
    <button
      onClick={() => navigate(path)}
      className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition cursor-pointer"
      style={isActive(path)
        ? { background: 'rgba(74,158,138,0.13)', color: '#4a9e8a' }
        : { color: 'var(--color-subtle)' }
      }
    >
      <Icon className="w-4 h-4" />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  return (
    <nav className="glass-nav w-full sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex justify-between items-center">

        {/* ── Logo ─────────────────────────────────── */}
        <button
          onClick={() => navigate(dashPath)}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm transition-shadow group-hover:shadow-md"
            style={{ background: 'linear-gradient(135deg,#4a9e8a,#3a8a78)' }}
          >
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-extrabold tracking-tight" style={{ color: 'var(--color-dark)' }}>
            health<span style={{ color: '#4a9e8a' }}>camp</span>
          </span>
        </button>

        {/* ── Links ────────────────────────────────── */}
        <div className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto">

          {/* Common — dashboard */}
          {navLink(dashPath, 'Dashboard', LayoutDashboard)}

          {/* User only */}
          {user.role === 'user' && navLink('/user/my-camps', 'My Registrations', FileText)}

          {/* Hospital only */}
          {user.role === 'hospital' && navLink('/hospital/manage-camps', 'Manage Camps', Settings)}

          <div className="w-px h-5 mx-1 sm:mx-2 shrink-0" style={{ background: 'var(--color-border)' }} />

          {/* ── User chip ─────────────────────────── */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div className="hidden sm:flex flex-col items-end leading-tight">
              <span className="text-sm font-bold" style={{ color: 'var(--color-dark)' }}>{user.name}</span>
              <span className="text-xs capitalize" style={{ color: 'var(--color-subtle)' }}>{user.role}</span>
            </div>
            <button
              onClick={handleLogout}
              title="Log out"
              className="w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer"
              style={{ background: 'var(--color-muted)', color: 'var(--color-subtle)' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#fde8e8'; e.currentTarget.style.color = '#c0392b'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'var(--color-muted)'; e.currentTarget.style.color = 'var(--color-subtle)'; }}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </nav>
  );
}
