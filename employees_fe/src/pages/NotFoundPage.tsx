import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '2rem',
      }}
    >
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: 'var(--radius-xl)',
          backgroundColor: 'var(--warning-light)',
          color: 'var(--warning)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1.5rem',
        }}
      >
        <AlertCircle size={40} />
      </div>

      <h1 className="text-3xl font-bold" style={{ marginBottom: '0.5rem' }}>
        404 - Page Not Found
      </h1>
      <p className="text-secondary" style={{ maxWidth: '420px', marginBottom: '1.75rem' }}>
        The page you are looking for does not exist or has been moved.
      </p>

      <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
        <Home size={18} />
        <span>Back to Dashboard</span>
      </button>
    </div>
  );
};
