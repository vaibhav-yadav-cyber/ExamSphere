import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';
import { ShieldCheck, Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
}

/**
 * Robust Client-Side Protected Route Guard (OWASP A01: Broken Access Control)
 * Verifies authenticated session and role claims before mounting sensitive admin views.
 */
export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requiredRole = 'staff' 
}) => {
  const { user, loading, isAdmin } = useAuth();

  // 1. While authentication state is resolving from Supabase, display a secure loader
  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center text-white p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>Verifying authorized session & RBAC credentials...</span>
          </div>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated access attempt: Redirect to login immediately
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }

  // 3. Role enforcement: Staff attempting to access Admin dashboard is redirected
  if (requiredRole === 'admin' && !isAdmin) {
    return <Navigate to="/staff/dashboard" replace />;
  }

  // 4. Authorized session confirmed
  return <>{children}</>;
};

