import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, RoleRoute } from './routes';
import { AppLayout } from './components/layout';
import { LoadingSkeleton } from './components/common';

// Eager load authentication pages (critical for initial load)
import { LoginPage, RegisterPage } from './pages/auth';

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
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
                    {/* Home route - redirect to dashboard */}
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />

                    {/* Dashboard route - accessible to authenticated users */}
                    <Route path="/dashboard" element={<DashboardPage />} />

                    {/* Ticket routes - accessible to authenticated users */}
                    <Route path="/tickets" element={<TicketsPage />} />

                    {/* Announcement routes - accessible to all users */}
                    <Route path="/announcements" element={<AnnouncementsPage />} />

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
              </AppLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
