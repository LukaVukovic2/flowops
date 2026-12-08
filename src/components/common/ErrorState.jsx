/**
 * ErrorState Component
 * Displays error states with retry functionality
 * Requirements: 20.1, 20.2, 20.5, 20.6
 */

import React from 'react';
import { AlertCircle, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import Button from './Button.jsx';
import { useTranslation } from '../../context/TranslationContext.jsx';

/**
 * ErrorState Component
 * @param {Object} props
 * @param {string} props.error - Error message to display
 * @param {Function} props.onRetry - Optional retry callback function
 * @param {boolean} props.isNetworkError - Whether this is a network/connection error
 * @param {string} props.title - Optional custom title
 * @param {string} props.className - Additional CSS classes
 */
const ErrorState = ({ 
  error, 
  onRetry, 
  isNetworkError = false,
  title = null,
  className = '' 
}) => {
  const { t } = useTranslation();

  // Determine icon and colors based on error type
  const Icon = isNetworkError ? WifiOff : AlertCircle;
  const bgColor = isNetworkError ? 'bg-orange-900/20' : 'bg-red-900/20';
  const borderColor = isNetworkError ? 'border-orange-700' : 'border-red-700';
  const textColor = isNetworkError ? 'text-orange-400' : 'text-red-400';
  const iconColor = isNetworkError ? 'text-orange-500' : 'text-red-500';

  // Default title based on error type
  const displayTitle = title || (isNetworkError ? t('errors.network') : t('common.error'));

  return (
    <div className={`rounded-lg border p-6 ${bgColor} ${borderColor} ${className}`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className="flex-shrink-0">
          <div className="rounded-full p-2 bg-gray-800/50">
            <Icon className={`w-6 h-6 ${iconColor}`} />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          <h3 className={`text-lg font-semibold ${textColor} mb-2`}>
            {displayTitle}
          </h3>

          {/* Error Message */}
          <p className="text-gray-300 text-sm mb-4">
            {error || t('errors.generic')}
          </p>

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {onRetry && (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRetry}
                className="inline-flex items-center"
              >
                <RefreshCw size={16} className="mr-2" />
                {t('errors.tryAgain')}
              </Button>
            )}

            {isNetworkError && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => window.location.reload()}
                className="inline-flex items-center"
              >
                <Wifi size={16} className="mr-2" />
                {t('common.refresh')}
              </Button>
            )}
          </div>

          {/* Additional help text for network errors */}
          {isNetworkError && (
            <p className="text-gray-400 text-xs mt-4">
              {t('errors.connectionLost')}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorState;
