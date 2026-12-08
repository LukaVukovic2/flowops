/**
 * ProfilePage Component
 * User profile page with view and edit functionality
 * Requirements: User profile management
 */

import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useTranslation } from '../../context/TranslationContext';
import { useNotification } from '../../context/NotificationContext';
import { Card } from '../../components/common';
import ProfileView from '../../components/profile/ProfileView';
import ProfileEdit from '../../components/profile/ProfileEdit';
import { User, Edit, Save, X } from 'lucide-react';

const ProfilePage = () => {
  const { user, refreshUser } = useAuth();
  const { t } = useTranslation();
  const { showNotification } = useNotification();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Refresh user data on component mount to ensure we have the latest data
  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        await refreshUser();
      } catch (error) {
        console.error('Error refreshing user data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserData();
  }, [refreshUser]);

  const handleSave = async () => {
    try {
      await refreshUser();
      setIsEditing(false);
      showNotification('success', t('profile.updateSuccess'));
    } catch (error) {
      console.error('Error refreshing user data:', error);
      showNotification('error', t('profile.updateError'));
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {t('auth.myProfile')}
              </h1>
              <p className="text-sm text-gray-400 mt-1">
                {t('profile.viewAndEditProfile')}
              </p>
            </div>
          </div>

          {/* Edit/Save/Cancel Buttons */}
          <div className="flex items-center space-x-2">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Edit className="h-4 w-4 mr-2" />
                {t('common.edit')}
              </button>
            ) : (
              <>
                <button
                  onClick={handleCancel}
                  className="inline-flex items-center px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <X className="h-4 w-4 mr-2" />
                  {t('common.cancel')}
                </button>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {t('common.save')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <Card>
        {isEditing ? (
          <ProfileEdit user={user} onSave={handleSave} onCancel={handleCancel} />
        ) : (
          <ProfileView user={user} />
        )}
      </Card>
    </div>
  );
};

export default ProfilePage;
