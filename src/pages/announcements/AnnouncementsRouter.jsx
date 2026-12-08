import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PublicAnnouncementsPage from '../public/PublicAnnouncementsPage';

/**
 * AnnouncementsRouter - Smart router for announcements
 * Redirects authenticated users to the internal announcements page
 * Shows public page to guests
 */
function AnnouncementsRouter() {
  const { user, isAuthenticated } = useAuth();

  // If user is authenticated, redirect to internal announcements page
  if (isAuthenticated) {
    return <Navigate to="/internal/announcements" replace />;
  }

  // Show public announcements page for guests
  return <PublicAnnouncementsPage />;
}

export default AnnouncementsRouter;
