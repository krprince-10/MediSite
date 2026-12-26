import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, adminRequired = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container section">
        <div className="skeleton" style={{ height: 220 }} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" state={{ from: location.pathname }} replace />;
  }

  if (adminRequired && user.role !== 'admin') {
    return (
      <div className="container section">
        <div className="card" style={{ textAlign: 'center', padding: 40 }}>
          <h2 style={{ margin: '0 0 8px', color: '#0f2942' }}>Admin Access Required</h2>
          <p style={{ color: '#506575', margin: 0 }}>
            Please sign in with the Jamalpur Kendra store manager account to access this console.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
