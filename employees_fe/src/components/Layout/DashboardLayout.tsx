import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const DashboardLayout: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  // Determine page title based on path
  const getPageInfo = () => {
    switch (location.pathname) {
      case '/dashboard':
      case '/':
        return { title: 'Overview Dashboard', subtitle: 'Real-time human resources and organizational statistics' };
      case '/employees':
        return { title: 'Employee Directory', subtitle: 'Manage employee profiles and records' };
      case '/departments':
        return { title: 'Departments', subtitle: 'Organizational department structure and staffing' };
      case '/positions':
        return { title: 'Positions & Roles', subtitle: 'Manage job designations and experience levels' };
      case '/accounts':
        return { title: 'System Accounts', subtitle: 'User accounts and access management' };
      case '/settings/profile':
        return { title: 'Profile Setting', subtitle: 'Manage your personal account profile details' };
      case '/settings/password':
        return { title: 'Password Setting', subtitle: 'Update and manage your account security password' };
      default:
        return { title: 'Employees Management System', subtitle: 'Employee Management Portal' };
    }
  };

  const { title, subtitle } = getPageInfo();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
      {/* Sidebar Navigation */}
      <Sidebar isCollapsed={isCollapsed} onToggleCollapse={() => setIsCollapsed(!isCollapsed)} />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Header title={title} subtitle={subtitle} />
        
        <main style={{ flex: 1, padding: '2rem', maxWidth: '1440px', width: '100%', margin: '0 auto' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};
