import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { ConnectionStatusBanner } from './components/ConnectionStatusBanner';

// Pages
import { LandingPage } from './pages/LandingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { UploadEWastePage } from './pages/UploadEWastePage';
import { AIAnalysisResultPage } from './pages/AIAnalysisResultPage';
import { DeviceDetailsPage } from './pages/DeviceDetailsPage';
import { CollectionRequestPage } from './pages/CollectionRequestPage';
import { QRCodeTrackingPage } from './pages/QRCodeTrackingPage';
import { MyDevicesPage } from './pages/MyDevicesPage';
import { MyCollectionRequestsPage } from './pages/MyCollectionRequestsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ManageUsersPage } from './pages/ManageUsersPage';
import { ManageDevicesPage } from './pages/ManageDevicesPage';
import { ManageCollectionRequestsPage } from './pages/ManageCollectionRequestsPage';
import { RecyclerManagementPage } from './pages/RecyclerManagementPage';
import { EnvironmentalImpactPage } from './pages/EnvironmentalImpactPage';

// Protected Route for Authenticated Users
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

// Admin Route for Admin Privileges
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800">
          <ConnectionStatusBanner />
          <Navbar />
          <div className="flex-1">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/impact" element={<EnvironmentalImpactPage />} />
              <Route path="/track" element={<QRCodeTrackingPage />} />
              <Route path="/track/:deviceCode" element={<QRCodeTrackingPage />} />

              {/* Protected User Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upload"
                element={
                  <ProtectedRoute>
                    <UploadEWastePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analysis-result"
                element={
                  <ProtectedRoute>
                    <AIAnalysisResultPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/devices/:id"
                element={
                  <ProtectedRoute>
                    <DeviceDetailsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/request-pickup"
                element={
                  <ProtectedRoute>
                    <CollectionRequestPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-devices"
                element={
                  <ProtectedRoute>
                    <MyDevicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-pickups"
                element={
                  <ProtectedRoute>
                    <MyCollectionRequestsPage />
                  </ProtectedRoute>
                }
              />

              {/* Protected Admin Routes */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboardPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <ManageUsersPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/devices"
                element={
                  <AdminRoute>
                    <ManageDevicesPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/pickups"
                element={
                  <AdminRoute>
                    <ManageCollectionRequestsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/recyclers"
                element={
                  <AdminRoute>
                    <RecyclerManagementPage />
                  </AdminRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
