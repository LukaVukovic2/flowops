import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, RoleRoute } from './routes';
import { AppLayout } from './components/layout';
import { LoadingSkeleton } from './components/common';
import AIChatWidget from './components/ai/AIChatWidget';

// Eager load public pages and authentication pages (critical for initial load)
import { HomePage } from './pages/public';
import { LoginPage, RegisterPage } from './pages/auth';
import AnnouncementsRouter from './pages/announcements/AnnouncementsRouter';

// Lazy load pages for code splitting and performance optimization
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const UserManagementPage = lazy(() => import('./pages/admin/UserManagementPage'));
const WorkflowManagementPage = lazy(() => import('./pages/admin/WorkflowManagementPage'));
const AuditLogsPage = lazy(() => import('./pages/admin/AuditLogsPage'));
const AnnouncementsPage = lazy(() => import('./pages/announcements/AnnouncementsPage'));
const TicketsPage = lazy(() => import('./pages/tickets/TicketsPage'));
const AssetsPage = lazy(() => import('./pages/assets/AssetsPage'));
const MyEquipmentPage = lazy(() => import('./pages/equipment/MyEquipmentPage'));
const WorkflowsPage = lazy(() => import('./pages/workflows/WorkflowsPage'));
const ProfilePage = lazy(() => import('./pages/profile/ProfilePage'));
const ChangePasswordPage = lazy(() => import('./pages/profile/ChangePasswordPage'));

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes - accessible to everyone without authentication */}
        <Route path="/" element={<HomePage />} />
        <Route path="/announcements" element={<AnnouncementsRouter />} />

        {/* Auth routes - without layout */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes - with layout and lazy loading */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppLayout>
                <Suspense fallback={<LoadingSkeleton />}>
                  <Routes>
                    {/* Home route - redirect to dashboard for authenticated users */}
                    <Route path="/home" element={<Navigate to="/dashboard" replace />} />

                    {/* Dashboard route - accessible to authenticated users */}
                    <Route path="/dashboard" element={<DashboardPage />} />

                    {/* Internal Announcements - accessible to all authenticated users with sidebar */}
                    <Route path="/internal/announcements" element={<AnnouncementsPage />} />

                    {/* Ticket routes - accessible to authenticated users */}
                    <Route path="/tickets" element={<TicketsPage />} />

                    {/* Assets routes - accessible to Tehničar and Administrator */}
                    <Route
                      path="/assets"
                      element={
                        <RoleRoute allowedRoles={['Tehničar', 'Administrator']}>
                          <AssetsPage />
                        </RoleRoute>
                      }
                    />

                    {/* My Equipment route - accessible to all authenticated users */}
                    <Route path="/my-equipment" element={<MyEquipmentPage />} />

                    {/* Profile route - accessible to all authenticated users */}
                    <Route path="/profile" element={<ProfilePage />} />

                    {/* Change Password route - accessible to all authenticated users */}
                    <Route path="/change-password" element={<ChangePasswordPage />} />

                    {/* Workflows routes - accessible to Administrator only */}
                    <Route
                      path="/workflows"
                      element={
                        <RoleRoute allowedRoles="Administrator">
                          <WorkflowsPage />
                        </RoleRoute>
                      }
                    />

                    {/* Admin routes - accessible to Administrator only */}
                    <Route
                      path="/admin/users"
                      element={
                        <RoleRoute allowedRoles="Administrator">
                          <UserManagementPage />
                        </RoleRoute>
                      }
                    />
                    <Route
                      path="/admin/audit-logs"
                      element={
                        <RoleRoute allowedRoles="Administrator">
                          <AuditLogsPage />
                        </RoleRoute>
                      }
                    />
                  </Routes>
                </Suspense>
                {/* AI Chat Widget - Available to all authenticated users */}
                <AIChatWidget />
              </AppLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
