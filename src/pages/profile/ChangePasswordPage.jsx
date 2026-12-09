import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ChangePasswordForm from '../../components/profile/ChangePasswordForm';

/**
 * ChangePasswordPage
 * 
 * Dedicated page for changing user password.
 * Provides navigation back to profile settings.
 */
const ChangePasswordPage = () => {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // Navigate back to profile after successful password change
    setTimeout(() => {
      navigate('/profile');
    }, 2000);
  };

  const handleCancel = () => {
    navigate('/profile');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate('/profile')}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Natrag na profil</span>
        </button>

        {/* Change Password Form */}
        <ChangePasswordForm
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />

        {/* Security Tips */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-blue-900 mb-2">
            Savjeti za sigurnu lozinku:
          </h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Koristite kombinaciju velikih i malih slova</li>
            <li>Uključite brojeve i posebne znakove (@, #, $, itd.)</li>
            <li>Izbjegavajte lako pogodljive riječi ili datume</li>
            <li>Ne koristite istu lozinku na više platformi</li>
            <li>Redovito mijenjajte lozinku (preporuka: svakih 90 dana)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
