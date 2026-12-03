import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [token, setToken] = useState(() => localStorage.getItem('access_token'));

  useEffect(() => {
    const syncToken = () => setToken(localStorage.getItem('access_token'));
    window.addEventListener('storage', syncToken);
    window.addEventListener('auth-change', syncToken);
    return () => {
      window.removeEventListener('storage', syncToken);
      window.removeEventListener('auth-change', syncToken);
    };
  }, []);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return children;
}
