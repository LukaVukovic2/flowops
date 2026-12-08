/**
 * AverageResolutionTimeCard Component
 * Displays average ticket resolution time for administrators
 */

import React from 'react';
import { Clock } from 'lucide-react';

const AverageResolutionTimeCard = ({ avgResolutionTime }) => {
  // Format hours into a readable format
  const formatTime = (hours) => {
    if (hours === 0) return 'Nema podataka';
    if (hours < 1) return `${Math.round(hours * 60)} min`;
    if (hours < 24) return `${hours.toFixed(1)} h`;
    
    const days = Math.floor(hours / 24);
    const remainingHours = Math.round(hours % 24);
    
    if (remainingHours === 0) return `${days} ${days === 1 ? 'dan' : 'dana'}`;
    return `${days}d ${remainingHours}h`;
  };

  return (
    <div className="border border-gray-700 bg-gray-800 rounded-lg p-6 hover:shadow-lg transition-all duration-200">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-2">
            Prosječno vrijeme rješavanja
          </p>
          <p className="text-3xl font-bold text-blue-400">
            {formatTime(avgResolutionTime)}
          </p>
        </div>
        <div className="text-blue-400 opacity-80">
          <Clock size={32} strokeWidth={1.5} />
        </div>
      </div>
      
      <p className="text-xs text-gray-500 mt-2">
        Od kreiranja do rješavanja tiketa
      </p>
    </div>
  );
};

export default AverageResolutionTimeCard;
