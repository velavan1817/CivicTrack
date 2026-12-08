import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth, type UserRole } from '../../context/AuthContext';
import { Navbar } from './Navbar';

export const ProtectedRoute = ({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-linear-to-b from-[#176B5B] to-[#125649] flex items-center justify-center mx-auto mb-4 shadow-md animate-core-breathe">
            <span className="font-syne text-xs font-bold text-white">CivicTrack</span>
          </div>
          <p className="text-[#1F2A28] text-sm font-semibold font-outfit">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/roles?mode=login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={`/${user.role}/dashboard`} replace />;
  }

  return (
    <div className="min-h-screen bg-white text-[#1F2A28] flex flex-col justify-between selection:bg-[#DCEFEA] selection:text-[#176B5B]">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {children}
      </main>
      <footer className="border-t border-[#BFD9D2]/50 py-6 bg-[#F7FAF9] text-xs text-[#5C726E] font-outfit mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-syne font-bold text-[#176B5B]">CivicTrack</span>
            <span>— Societal Engagement &amp; Civic Action</span>
          </div>
          <div className="capitalize">
            Active Portal: <strong className="text-[#1F2A28]">{user.role}</strong>
          </div>
        </div>
      </footer>
    </div>
  );
};
