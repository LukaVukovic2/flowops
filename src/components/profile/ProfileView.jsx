/**
 * ProfileView Component
 * Displays user profile information in read-only mode
 */

import React from 'react';
import { useTranslation } from '../../context/TranslationContext';
import { Mail, User, Shield } from 'lucide-react';

const ProfileView = ({ user }) => {
  const { t } = useTranslation();

  const getRoleDisplayName = (role) => {
    const roleMap = {
      'Posjetitelj': t('users.roles.posjetitelj'),
      'Registrirani_Korisnik': t('users.roles.registrirani_korisnik'),
      'Tehničar': t('users.roles.tehnicar'),
      'Administrator': t('users.roles.administrator')
    };
    return roleMap[role] || role;
  };

  const getRoleBadgeColor = (role) => {
    const colorMap = {
      'Administrator': 'bg-purple-100 text-purple-800',
      'Tehničar': 'bg-blue-100 text-blue-800',
      'Registrirani_Korisnik': 'bg-green-100 text-green-800',
      'Posjetitelj': 'bg-gray-100 text-gray-800'
    };
    return colorMap[role] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="p-6">
      {/* Profile Header */}
      <div className="flex items-center space-x-4 mb-8 pb-6 border-b border-gray-700">
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold">
          {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'K'}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">
            {user.firstName && user.lastName
              ? `${user.firstName} ${user.lastName}`
              : user.email}
          </h2>
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium mt-2 ${getRoleBadgeColor(user.role)}`}>
            <Shield className="h-4 w-4 mr-1" />
            {getRoleDisplayName(user.role)}
          </span>
        </div>
      </div>

      {/* Profile Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Email */}
        <div className="space-y-2">
          <label className="flex items-center text-sm font-medium text-gray-300">
            <Mail className="h-4 w-4 mr-2 text-gray-400" />
            Email adresa
          </label>
          <p className="text-base text-white pl-6">{user.email || '-'}</p>
        </div>

        {/* First Name */}
        <div className="space-y-2">
          <label className="flex items-center text-sm font-medium text-gray-300">
            <User className="h-4 w-4 mr-2 text-gray-400" />
            First Name
          </label>
          <p className="text-base text-white pl-6">{user.firstName || '-'}</p>
        </div>

        {/* Last Name */}
        <div className="space-y-2">
          <label className="flex items-center text-sm font-medium text-gray-300">
            <User className="h-4 w-4 mr-2 text-gray-400" />
            Last Name
          </label>
          <p className="text-base text-white pl-6">{user.lastName || '-'}</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileView;
