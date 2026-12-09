/**
 * ProfileEdit Component
 * Form for editing user profile information
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../../context/TranslationContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { User, Mail, Lock } from 'lucide-react';

const ProfileEdit = ({ user, onSave, onCancel }) => {
  const { t } = useTranslation();
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user.firstName || '',
    last_name: user.lastName || '',
    email: user.email || ''
  });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim()) {
      newErrors.first_name = t('validation.required');
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = t('validation.required');
    }

    // Only validate email for administrators
    if (user.role === 'Administrator') {
      if (!formData.email.trim()) {
        newErrors.email = t('validation.required');
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = t('validation.email');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare update data - only include email if user is Administrator
      const updateData = {
        first_name: formData.first_name,
        last_name: formData.last_name
      };

      // Only include email if user is Administrator
      if (user.role === 'Administrator') {
        updateData.email = formData.email;
      }

      const response = await api.put(`/users/${user.id}`, updateData);

      if (response.data) {
        showNotification('success', t('profile.updateSuccess'));
        onSave();
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      const errorMessage = error.response?.data?.message || t('profile.updateError');
      showNotification('error', errorMessage);
      
      // Handle specific validation errors from backend
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };


  return (
    <div className="p-6">
      {/* Edit Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email - Read-only for non-admin users */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            <Mail className="h-4 w-4 mr-2 text-gray-400" />
            Email adresa
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled={user.role !== 'Administrator'}
            className={`w-full px-4 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              user.role !== 'Administrator' ? 'opacity-60 cursor-not-allowed' : ''
            } ${
              errors.email ? 'border-red-500' : 'border-gray-600'
            }`}
            placeholder={t('auth.emailPlaceholder')}
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-400">{errors.email}</p>
          )}
        </div>

        {/* First Name */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            <User className="h-4 w-4 mr-2 text-gray-400" />
            First Name
          </label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className={`w-full px-4 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.first_name ? 'border-red-500' : 'border-gray-600'
            }`}
            placeholder={t('auth.firstNamePlaceholder')}
          />
          {errors.first_name && (
            <p className="mt-1 text-sm text-red-400">{errors.first_name}</p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <label className="flex items-center text-sm font-medium text-gray-300 mb-2">
            <User className="h-4 w-4 mr-2 text-gray-400" />
            Last Name
          </label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className={`w-full px-4 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.last_name ? 'border-red-500' : 'border-gray-600'
            }`}
            placeholder={t('auth.lastNamePlaceholder')}
          />
          {errors.last_name && (
            <p className="mt-1 text-sm text-red-400">{errors.last_name}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('common.cancel')}
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? t('common.loading') : t('common.save')}
          </button>
        </div>
      </form>

      {/* Change Password Button */}
      <div className="mt-6 pt-6 border-t border-gray-700">
        <button
          type="button"
          onClick={() => navigate('/change-password')}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          <Lock className="h-4 w-4" />
          Promijeni lozinku
        </button>
      </div>
    </div>
  );
};

export default ProfileEdit;
