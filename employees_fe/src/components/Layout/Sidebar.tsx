import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  UserCog,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Settings,
  User,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggleCollapse }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isSettingsActive = location.pathname.startsWith('/settings');
  const [isSettingsOpen, setIsSettingsOpen] = useState(isSettingsActive);

  useEffect(() => {
    if (isSettingsActive) {
      setIsSettingsOpen(true);
    }
  }, [isSettingsActive]);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/employees', label: 'Employees', icon: Users },
    { to: '/departments', label: 'Departments', icon: Building2 },
    { to: '/positions', label: 'Positions', icon: Briefcase },
    { to: '/accounts', label: 'System Accounts', icon: UserCog },
  ];

  const handleToggleSettings = () => {
    if (isCollapsed) {
      onToggleCollapse();
      setIsSettingsOpen(true);
    } else {
      setIsSettingsOpen((prev) => !prev);
    }
  };

  return (
    <aside
      style={{
        width: isCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
        backgroundColor: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        transition: 'width var(--transition-normal)',
      }}
    >
      {/* Brand Logo Header */}
      <div
        style={{
          height: 'var(--header-height)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          padding: isCollapsed ? '0' : '0 1.25rem',
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--primary-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              flexShrink: 0,
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            <ShieldCheck size={22} />
          </div>
          {!isCollapsed && (
            <div>
              <h2 className="text-base font-bold" style={{ whiteSpace: 'nowrap', letterSpacing: '-0.02em' }}>
                Employees System
              </h2>
              <p className="text-xs text-muted" style={{ whiteSpace: 'nowrap' }}>
                Management Portal
              </p>
            </div>
          )}
        </div>

        {!isCollapsed && (
          <button
            onClick={onToggleCollapse}
            className="btn-icon btn-outline"
            style={{ width: '28px', height: '28px', border: 'none' }}
            title="Collapse Sidebar"
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* Collapse button when collapsed */}
      {isCollapsed && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '0.5rem 0' }}>
          <button
            onClick={onToggleCollapse}
            className="btn-icon btn-outline"
            style={{ width: '28px', height: '28px', border: 'none' }}
            title="Expand Sidebar"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* Navigation Links */}
      <nav
        style={{
          flex: 1,
          padding: '1rem 0.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.35rem',
          overflowY: 'auto',
        }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.875rem',
                padding: '0.625rem 0.875rem',
                borderRadius: 'var(--radius-md)',
                color: isActive ? '#ffffff' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.875rem',
                transition: 'all var(--transition-fast)',
                justifyContent: isCollapsed ? 'center' : 'flex-start',
                boxShadow: isActive ? '0 4px 12px rgba(22, 92, 242, 0.35)' : 'none',
              })}
              title={isCollapsed ? item.label : undefined}
            >
              <Icon size={20} style={{ flexShrink: 0 }} />
              {!isCollapsed && <span style={{ whiteSpace: 'nowrap' }}>{item.label}</span>}
            </NavLink>
          );
        })}

        {/* Setting Module with Sub-menu */}
        <div>
          <button
            onClick={handleToggleSettings}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.875rem',
              padding: '0.625rem 0.875rem',
              borderRadius: 'var(--radius-md)',
              color: isSettingsActive || isSettingsOpen ? 'var(--primary)' : 'var(--text-secondary)',
              backgroundColor: isSettingsActive ? 'var(--primary-light)' : 'transparent',
              border: 'none',
              fontWeight: isSettingsActive || isSettingsOpen ? 600 : 500,
              fontSize: '0.875rem',
              cursor: 'pointer',
              transition: 'all var(--transition-fast)',
              justifyContent: isCollapsed ? 'center' : 'space-between',
            }}
            title={isCollapsed ? 'Setting' : undefined}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <Settings size={20} style={{ flexShrink: 0 }} />
              {!isCollapsed && <span style={{ whiteSpace: 'nowrap' }}>Setting</span>}
            </div>
            {!isCollapsed && (
              isSettingsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />
            )}
          </button>

          {/* Sub-menu Links: Profile & Password setting */}
          {!isCollapsed && isSettingsOpen && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                marginTop: '0.25rem',
                marginLeft: '0.75rem',
                paddingLeft: '0.75rem',
                borderLeft: '2px solid var(--border-color)',
              }}
            >
              <NavLink
                to="/settings/profile"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.8125rem',
                  textDecoration: 'none',
                  transition: 'all var(--transition-fast)',
                })}
              >
                <User size={16} />
                <span>Profile</span>
              </NavLink>

              <NavLink
                to="/settings/password"
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.5rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--primary-light)' : 'transparent',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '0.8125rem',
                  textDecoration: 'none',
                  transition: 'all var(--transition-fast)',
                })}
              >
                <KeyRound size={16} />
                <span>Password setting</span>
              </NavLink>
            </div>
          )}
        </div>
      </nav>

      {/* User Footer Profile & Logout */}
      <div
        style={{
          padding: '1rem',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
          gap: '0.5rem',
        }}
      >
        {!isCollapsed && user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', overflow: 'hidden' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--primary-light)',
                color: 'var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.875rem',
                flexShrink: 0,
              }}
            >
              {user.first_name ? user.first_name[0].toUpperCase() : 'U'}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <div
                className="font-semibold text-sm"
                style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}
              >
                {user.first_name} {user.last_name}
              </div>
              <div
                className="text-xs text-muted"
                style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}
              >
                {user.email}
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="btn-icon btn-outline"
          title="Sign Out"
          style={{
            color: 'var(--danger)',
            borderColor: 'transparent',
            flexShrink: 0,
          }}
        >
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};
export default Sidebar;
