/**
 * ConfirmModal Component
 * Reusable confirmation dialog
 */

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Potvrda',
  message = 'Jeste li sigurni da želite nastaviti?',
  confirmText = 'Potvrdi',
  cancelText = 'Odustani',
  variant = 'danger',
  loading = false
}) => {
  const handleConfirm = () => {
    onConfirm();
    if (!loading) {
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="bg-gray-800 rounded-lg p-6">
        {/* Icon */}
        <div className={`mx-auto flex items-center justify-center h-12 w-12 rounded-full mb-4 ${
          variant === 'danger' ? 'bg-red-900/20' : 'bg-yellow-900/20'
        }`}>
          <AlertTriangle className={`h-6 w-6 ${
            variant === 'danger' ? 'text-red-500' : 'text-yellow-500'
          }`} />
        </div>

        {/* Title */}
        <h3 className="text-lg font-semibold text-white text-center mb-2">
          {title}
        </h3>

        {/* Message */}
        <p className="text-gray-400 text-center mb-6">
          {message}
        </p>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={loading}
            className="flex-1"
          >
            {cancelText}
          </Button>
          <Button
            variant={variant}
            onClick={handleConfirm}
            loading={loading}
            disabled={loading}
            className="flex-1"
          >
            {confirmText}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
