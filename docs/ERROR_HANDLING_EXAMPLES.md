# Frontend Error Handling - Complete Examples

This document provides real-world examples of implementing comprehensive error handling in FlowOps frontend components.

## Example 1: Complete Page Component with Error Handling

This example shows a complete page component with all error handling patterns integrated.

```jsx
/**
 * UsersPage.jsx - Complete example with error handling
 * Shows list, create, edit, and delete operations with proper error handling
 */

import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button, Modal, ErrorState, LoadingSkeleton } from '../components/common';
import UserList from '../components/users/UserList';
import UserForm from '../components/users/UserForm';
import { getUsers, createUser, updateUser, deleteUser } from '../services/userService';
import { useNotification } from '../context/NotificationContext';
import { useTranslation } from '../context/TranslationContext';
import { useErrorHandler } from '../hooks/useErrorHandler';

const UsersPage = () => {
  const { showSuccess } = useNotification();
  const { t } = useTranslation();
  
  // Use error handler hook for page-level errors
  const { 
    error, 
    isNetworkError, 
    handleError, 
    clearError 
  } = useErrorHandler({
    context: 'UsersPage'
  });

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load users on mount
  useEffect(() => {
    loadUsers();
  }, []);

  /**
   * Load users with proper error handling
   */
  const loadUsers = async () => {
    try {
      setLoading(true);
      clearError(); // Clear any previous errors
      
      const data = await getUsers();
      setUsers(data.users || data);
    } catch (err) {
      // Centralized error handling - Requirements: 20.1, 20.2
      handleError(err, {
        customMessage: t('users.loadError')
      });
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create user with error handling
   */
  const handleCreateUser = async (formData) => {
    try {
      setSubmitting(true);
      
      const newUser = await createUser(formData);
      setUsers(prev => [newUser, ...prev]);
      setIsCreateModalOpen(false);
      
      showSuccess(t('users.createSuccess'));
    } catch (err) {
      // Let the form component handle field-specific errors
      // This will be caught by the form's error handler
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Update user with error handling
   */
  const handleUpdateUser = async (userId, formData) => {
    try {
      setSubmitting(true);
      
      const updatedUser = await updateUser(userId, formData);
      setUsers(prev =>
        prev.map(user => user.id === userId ? updatedUser : user)
      );
      setEditingUser(null);
      
      showSuccess(t('users.updateSuccess'));
    } catch (err) {
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Delete user with confirmation and error handling
   */
  const handleDeleteUser = async (userId) => {
    if (!confirm(t('users.deleteConfirm'))) {
      return;
    }

    try {
      await deleteUser(userId);
      setUsers(prev => prev.filter(user => user.id !== userId));
      
      showSuccess(t('users.deleteSuccess'));
    } catch (err) {
      handleError(err, {
        customMessage: t('users.deleteError')
      });
    }
  };

  // Loading state
  if (loading && !error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <LoadingSkeleton count={5} height={80} />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">
              {t('users.title')}
            </h1>
            <p className="text-gray-400 mt-1">
              {t('users.manageUsersDescription')}
            </p>
          </div>
          <Button
            variant="primary"
            onClick={() => setIsCreateModalOpen(true)}
          >
            <Plus size={20} className="mr-2" />
            {t('users.newUser')}
          </Button>
        </div>

        {/* Error Display with Retry - Requirements: 20.1, 20.2, 20.5 */}
        {error && (
          <div className="mb-6">
            <ErrorState
              error={error}
              onRetry={loadUsers}
              isNetworkError={isNetworkError}
            />
          </div>
        )}

        {/* User List */}
        {!error && (
          <UserList
            users={users}
            onEdit={(user) => setEditingUser(user)}
            onDelete={handleDeleteUser}
          />
        )}

        {/* Create User Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title={t('users.newUser')}
        >
          <UserForm
            onSubmit={handleCreateUser}
            onCancel={() => setIsCreateModalOpen(false)}
            isLoading={submitting}
          />
        </Modal>

        {/* Edit User Modal */}
        <Modal
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          title={t('users.editUser')}
        >
          {editingUser && (
            <UserForm
              user={editingUser}
              onSubmit={(data) => handleUpdateUser(editingUser.id, data)}
              onCancel={() => setEditingUser(null)}
              isLoading={submitting}
            />
          )}
        </Modal>
      </div>
    </div>
  );
};

export default UsersPage;
```

## Example 2: Form Component with Field Error Handling

This example shows how to handle field-specific validation errors in forms.

```jsx
/**
 * UserForm.jsx - Form with field-level error handling
 * Shows validation errors next to each field
 */

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button, Select, FormFieldError } from '../components/common';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { useTranslation } from '../context/TranslationContext';
import { userSchema } from '../schemas/userSchemas';

const UserForm = ({ user = null, onSubmit, onCancel, isLoading = false }) => {
  const { t } = useTranslation();
  
  // Error handler for API errors (not form validation)
  const { 
    fieldErrors: apiFieldErrors, 
    handleError, 
    clearFieldError 
  } = useErrorHandler({ 
    showNotification: false // Form will show inline errors
  });

  // React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors: formErrors }
  } = useForm({
    resolver: zodResolver(userSchema),
    defaultValues: {
      email: user?.email || '',
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      role: user?.role || 'Registrirani_Korisnik',
    },
  });

  const handleFormSubmit = async (data) => {
    try {
      await onSubmit(data);
      // Success handled by parent component
    } catch (err) {
      // Extract field errors from API response - Requirement: 20.1
      handleError(err);
    }
  };

  /**
   * Get error for a field (combines form validation and API errors)
   * Requirement: 20.1 - Display field-specific validation errors
   */
  const getFieldErrorMessage = (fieldName) => {
    // Form validation errors take precedence
    if (formErrors[fieldName]) {
      return formErrors[fieldName].message;
    }
    // Then show API validation errors
    return apiFieldErrors[fieldName] || null;
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Email Field */}
      <div>
        <Input
          label={t('auth.email')}
          type="email"
          placeholder="korisnik@primjer.com"
          error={getFieldErrorMessage('email')}
          disabled={isLoading}
          {...register('email', {
            onChange: () => clearFieldError('email')
          })}
        />
      </div>

      {/* First Name Field */}
      <div>
        <Input
          label={t('auth.firstName')}
          placeholder={t('auth.firstNamePlaceholder')}
          error={getFieldErrorMessage('firstName')}
          disabled={isLoading}
          {...register('firstName', {
            onChange: () => clearFieldError('firstName')
          })}
        />
      </div>

      {/* Last Name Field */}
      <div>
        <Input
          label={t('auth.lastName')}
          placeholder={t('auth.lastNamePlaceholder')}
          error={getFieldErrorMessage('lastName')}
          disabled={isLoading}
          {...register('lastName', {
            onChange: () => clearFieldError('lastName')
          })}
        />
      </div>

      {/* Role Select */}
      <div>
        <Select
          label={t('users.role')}
          error={getFieldErrorMessage('role')}
          disabled={isLoading}
          {...register('role')}
        >
          <option value="Registrirani_Korisnik">
            {t('users.roles.registrirani_korisnik')}
          </option>
          <option value="Tehničar">
            {t('users.roles.tehnicar')}
          </option>
          <option value="Administrator">
            {t('users.roles.administrator')}
          </option>
        </Select>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4">
        <Button
          type="button"
          variant="ghost"
          onClick={onCancel}
          disabled={isLoading}
        >
          {t('common.cancel')}
        </Button>
        <Button
          type="submit"
          variant="primary"
          loading={isLoading}
          disabled={isLoading}
        >
          {user ? t('common.save') : t('common.create')}
        </Button>
      </div>
    </form>
  );
};

export default UserForm;
```

## Example 3: Using useApiCall Hook

This example shows the simplest pattern using the higher-level hook.

```jsx
/**
 * DashboardStats.jsx - Using useApiCall for simple data fetching
 */

import React, { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button, LoadingSkeleton, ErrorState } from '../components/common';
import { useApiCall } from '../hooks/useApiCall';
import { getDashboardStats } from '../services/dashboardService';
import { useTranslation } from '../context/TranslationContext';
import StatCard from './StatCard';

const DashboardStats = () => {
  const { t } = useTranslation();

  // useApiCall hook handles all error logic - Requirement: 20.1, 20.2, 20.5
  const {
    data: stats,
    loading,
    error,
    execute: loadStats,
  } = useApiCall(getDashboardStats, {
    showErrorNotification: true,
  });

  useEffect(() => {
    loadStats();
  }, []);

  // Auto-refresh every 60 seconds
  useEffect(() => {
    const interval = setInterval(loadStats, 60000);
    return () => clearInterval(interval);
  }, [loadStats]);

  if (loading && !stats) {
    return <LoadingSkeleton count={4} height={120} />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={loadStats} />;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-white">
          {t('dashboard.statistics')}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={loadStats}
          disabled={loading}
        >
          <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
          {t('common.refresh')}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('dashboard.totalTickets')}
          value={stats?.totalTickets || 0}
          icon="ticket"
        />
        <StatCard
          title={t('dashboard.openTickets')}
          value={stats?.openTickets || 0}
          icon="alert-circle"
        />
        <StatCard
          title={t('dashboard.totalAssets')}
          value={stats?.totalAssets || 0}
          icon="server"
        />
        <StatCard
          title={t('dashboard.activeWorkflows')}
          value={stats?.activeWorkflows || 0}
          icon="zap"
        />
      </div>
    </div>
  );
};

export default DashboardStats;
```

## Example 4: Handling Specific Error Types

This example shows how to handle different error types with custom logic.

```jsx
/**
 * ProtectedAction.jsx - Handling authentication and authorization errors
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { useTranslation } from '../context/TranslationContext';
import { performSecureAction } from '../services/secureService';

const ProtectedAction = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  
  const {
    handleError,
    isAuthError,
    isForbiddenError,
  } = useErrorHandler({ context: 'ProtectedAction' });

  const handleAction = async () => {
    try {
      setLoading(true);
      await performSecureAction();
      // Success
    } catch (err) {
      // Handle specific error types - Requirements: 20.2, 20.5
      handleError(err);

      // Custom handling for auth errors
      if (isAuthError(err)) {
        // Token expired, redirect to login
        setTimeout(() => navigate('/login'), 2000);
      }

      // Custom handling for forbidden errors
      if (isForbiddenError(err)) {
        // User doesn't have permission, redirect to home
        setTimeout(() => navigate('/'), 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleAction}
      loading={loading}
      disabled={loading}
    >
      {t('actions.performSecureAction')}
    </Button>
  );
};

export default ProtectedAction;
```

## Example 5: Inline Error Display

Simple inline error display without full ErrorState component.

```jsx
/**
 * QuickAction.jsx - Simple inline error display
 */

import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '../components/common';
import { handleApiError } from '../utils/errorHandler';
import { useTranslation } from '../context/TranslationContext';
import { quickAction } from '../services/actionService';

const QuickAction = () => {
  const { t } = useTranslation();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    try {
      setLoading(true);
      setError(null);
      
      await quickAction();
      // Success
    } catch (err) {
      // Simple error handling - Requirement: 20.1, 20.2, 20.7
      const errorMessage = handleApiError(err, 'QuickAction', t);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Button onClick={handleClick} loading={loading}>
        {t('actions.quickAction')}
      </Button>

      {/* Simple inline error - Requirement: 20.5 */}
      {error && (
        <div className="mt-3 flex items-start gap-2 text-red-400 text-sm bg-red-900/20 border border-red-700 rounded p-3">
          <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default QuickAction;
```

## Summary

These examples demonstrate:

1. **Page-level error handling** - Using `useErrorHandler` for list/CRUD operations
2. **Form field errors** - Combining form validation with API validation errors
3. **Simple data fetching** - Using `useApiCall` hook for straightforward cases
4. **Specific error types** - Custom handling for auth/forbidden errors
5. **Inline errors** - Simple error display without full ErrorState component

All examples follow requirements:
- ✅ 20.1: Field-specific validation errors
- ✅ 20.2: Network error handling
- ✅ 20.5: Consistent error display with dismiss functionality
- ✅ 20.6: Graceful server error handling
- ✅ 20.7: No technical details exposed to users
