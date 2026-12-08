/**
 * AnnouncementsPage Component
 * Main page for announcement management with list, create, detail, and edit views
 * Optimized with useCallback to prevent unnecessary rerenders
 * Requirements: 3.1, 3.2, 3.3, 3.6, 3.7, 3.8, 12.1, 17.2, 36.1
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import AnnouncementList from '../../components/announcements/AnnouncementList';
import AnnouncementDetail from '../../components/announcements/AnnouncementDetail';
import AnnouncementForm from '../../components/announcements/AnnouncementForm';
import Modal from '../../components/common/Modal';
import Button from '../../components/common/Button';
import { getAnnouncements, createAnnouncement, updateAnnouncement } from '../../services/announcementService';
import { useAuth } from '../../hooks/useAuth';
import { useNotification } from '../../context/NotificationContext';
import { useTranslation } from '../../context/TranslationContext';
import { handleApiError, isNetworkError } from '../../utils/errorHandler';

const AnnouncementsPage = () => {
  const { user } = useAuth();
  const { showSuccess, showError } = useNotification();
  const { t } = useTranslation();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({});
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState(null);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAnnouncements();
  }, [filters]);

  const loadAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load ALL announcements - no filtering by author
      // All users see all announcements
      // Editing permissions are controlled in AnnouncementDetail component
      const response = await getAnnouncements(filters);
      // API returns {success, data: [], pagination}
      const announcementsArray = response.data || response.announcements || response;
      setAnnouncements(Array.isArray(announcementsArray) ? announcementsArray : []);
    } catch (err) {
      // Use centralized error handling - Requirements: 20.1, 20.2
      const errorMessage = handleApiError(err, 'AnnouncementsPage.loadAnnouncements', t);
      setError(errorMessage);
      
      // Show appropriate notification based on error type
      if (isNetworkError(err)) {
        showError(t('errors.network'));
      } else {
        showError(t('announcements.loadError'));
      }
    } finally {
      setLoading(false);
    }
  }, [filters, t, showError]);

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  const handleAnnouncementClick = useCallback((announcement) => {
    setSelectedAnnouncementId(announcement.id);
    setIsDetailModalOpen(true);
  }, []);

  const handleCreateAnnouncement = useCallback(async (formData) => {
    try {
      setSubmitting(true);
      const newAnnouncement = await createAnnouncement(formData);
      setAnnouncements(prev => [newAnnouncement, ...prev]);
      setIsCreateModalOpen(false);
      showSuccess(t('announcements.createSuccess'));
    } catch (err) {
      // Use centralized error handling - Requirements: 20.1, 20.2, 20.7
      const errorMessage = handleApiError(err, 'AnnouncementsPage.handleCreateAnnouncement', t);
      showError(errorMessage);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [showSuccess, showError, t]);

  const handleEditAnnouncement = useCallback(async (formData) => {
    try {
      setSubmitting(true);
      const updatedAnnouncement = await updateAnnouncement(editingAnnouncement.id, formData);
      setAnnouncements(prev =>
        prev.map(announcement =>
          announcement.id === updatedAnnouncement.id ? updatedAnnouncement : announcement
        )
      );
      setIsEditModalOpen(false);
      setEditingAnnouncement(null);
      showSuccess(t('announcements.updateSuccess'));
    } catch (err) {
      // Use centralized error handling - Requirements: 20.1, 20.2, 20.7
      const errorMessage = handleApiError(err, 'AnnouncementsPage.handleEditAnnouncement', t);
      showError(errorMessage);
      throw err;
    } finally {
      setSubmitting(false);
    }
  }, [editingAnnouncement, showSuccess, showError, t]);

  const handleAnnouncementUpdate = useCallback((updatedAnnouncement) => {
    setAnnouncements(prev =>
      prev.map(announcement =>
        announcement.id === updatedAnnouncement.id ? updatedAnnouncement : announcement
      )
    );
  }, []);

  const handleAnnouncementDelete = useCallback((announcementId) => {
    setAnnouncements(prev => prev.filter(announcement => announcement.id !== announcementId));
    setIsDetailModalOpen(false);
  }, []);

  const handleEditClick = useCallback((announcement) => {
    setEditingAnnouncement(announcement);
    setIsDetailModalOpen(false);
    setIsEditModalOpen(true);
  }, []);

  // Check if user can create announcements (Tehničar or Administrator)
  const canCreateAnnouncement = user?.role === 'Tehničar' || user?.role === 'Administrator';

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Objave</h1>
            <p className="text-gray-400 mt-1">
              {canCreateAnnouncement 
                ? 'Pregledajte i upravljajte objavama'
                : 'Pregledajte objave i obavijesti'}
            </p>
          </div>
          {canCreateAnnouncement && (
            <Button
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <Plus size={20} className="mr-2" />
              Nova objava
            </Button>
          )}
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-400">
            {error}
          </div>
        )}

        {/* Announcement List */}
        <AnnouncementList
          announcements={announcements}
          loading={loading}
          onAnnouncementClick={handleAnnouncementClick}
          onFilterChange={handleFilterChange}
          showFilters={true}
          emptyMessage={
            filters.categoryId || filters.authorId
              ? 'Nema objava koje odgovaraju odabranim filterima'
              : 'Nema objava za prikaz'
          }
        />

        {/* Create Announcement Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Nova objava"
          size="large"
        >
          <AnnouncementForm
            onSubmit={handleCreateAnnouncement}
            onCancel={() => setIsCreateModalOpen(false)}
            isLoading={submitting}
          />
        </Modal>

        {/* Edit Announcement Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingAnnouncement(null);
          }}
          title="Uredi objavu"
          size="large"
        >
          {editingAnnouncement && (
            <AnnouncementForm
              announcement={editingAnnouncement}
              onSubmit={handleEditAnnouncement}
              onCancel={() => {
                setIsEditModalOpen(false);
                setEditingAnnouncement(null);
              }}
              isLoading={submitting}
            />
          )}
        </Modal>

        {/* Announcement Detail Modal */}
        <Modal
          isOpen={isDetailModalOpen}
          onClose={() => setIsDetailModalOpen(false)}
          title="Detalji objave"
          size="xlarge"
        >
          {selectedAnnouncementId && (
            <AnnouncementDetail
              announcementId={selectedAnnouncementId}
              onClose={() => setIsDetailModalOpen(false)}
              onUpdate={handleAnnouncementUpdate}
              onDelete={handleAnnouncementDelete}
              onEdit={handleEditClick}
            />
          )}
        </Modal>
      </div>
    </div>
  );
};

export default AnnouncementsPage;
