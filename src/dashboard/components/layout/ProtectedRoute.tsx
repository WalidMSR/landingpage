import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredAccess?: string;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredAccess 
}) => {
  const { isAuthenticated, hasAccess } = useAuth();
  console.log('[ProtectedRoute] isAuthenticated:', isAuthenticated, 'hasAccess:', requiredAccess ? hasAccess(requiredAccess) : 'N/A');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredAccess && !hasAccess(requiredAccess)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};