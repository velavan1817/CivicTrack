import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { IssueProvider } from './context/IssueContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';

import SplashScreen from './pages/SplashScreen';
import Home from './pages/Home';
import RoleSelection from './pages/RoleSelection';
import Login from './pages/Login';
import CitizenDashboard from './pages/citizen/Dashboard';
import ReportIssue from './pages/citizen/ReportIssue';
import TrackStatus from './pages/citizen/TrackStatus';
import AdminDashboard from './pages/admin/Dashboard';
import OfficerDashboard from './pages/officer/Dashboard';
import AdminMap from './pages/admin/Map';

function AppRoutes() {
  const { user, loading } = useAuth();
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem('civictrack_splash_seen') !== 'true';
    } catch {
      return false;
    }
  });

  if (showSplash && !loading && !user) {
    return (
      <SplashScreen
        onFinish={() => {
          try {
            sessionStorage.setItem('civictrack_splash_seen', 'true');
          } catch {
            // ignore
          }
          setShowSplash(false);
        }}
      />
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/roles" element={<RoleSelection />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Login />} />

      {/* Protected Citizen Routes */}
      <Route
        path="/citizen/dashboard"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/report"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <ReportIssue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/citizen/track"
        element={
          <ProtectedRoute allowedRoles={['citizen']}>
            <TrackStatus />
          </ProtectedRoute>
        }
      />

      {/* Protected Officer Routes */}
      <Route
        path="/officer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['officer']}>
            <OfficerDashboard />
          </ProtectedRoute>
        }
      />

      {/* Protected Admin Routes */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/map"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminMap />
          </ProtectedRoute>
        }
      />

      {/* Fallback Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <IssueProvider>
        <NotificationProvider>
          <Router>
            <AppRoutes />
          </Router>
        </NotificationProvider>
      </IssueProvider>
    </AuthProvider>
  );
}

export default App;
