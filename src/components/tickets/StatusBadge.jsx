/**
 * StatusBadge component for displaying ticket status in Croatian
 */

import React from 'react';

const STATUS_CONFIG = {
  'Novo': {
    label: 'Novo',
    className: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  },
  'U radu': {
    label: 'U radu',
    className: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
  },
  'Na čekanju': {
    label: 'Na čekanju',
    className: 'bg-orange-500/20 text-orange-300 border-orange-500/30'
  },
  'Riješeno': {
    label: 'Riješeno',
    className: 'bg-green-500/20 text-green-300 border-green-500/30'
  },
  'Zatvoreno': {
    label: 'Zatvoreno',
    className: 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  }
};

const PRIORITY_CONFIG = {
  'Niski': {
    label: 'Niski',
    className: 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  },
  'Srednji': {
    label: 'Srednji',
    className: 'bg-blue-500/20 text-blue-300 border-blue-500/30'
  },
  'Visoki': {
    label: 'Visoki',
    className: 'bg-orange-500/20 text-orange-300 border-orange-500/30'
  },
  'Hitni': {
    label: 'Hitni',
    className: 'bg-red-500/20 text-red-300 border-red-500/30'
  }
};

const StatusBadge = ({ status, priority, type = 'status' }) => {
  const config = type === 'priority' ? PRIORITY_CONFIG : STATUS_CONFIG;
  const value = type === 'priority' ? priority : status;
  const badgeConfig = config[value] || {
    label: value,
    className: 'bg-gray-500/20 text-gray-300 border-gray-500/30'
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeConfig.className}`}
    >
      {badgeConfig.label}
    </span>
  );
};

export default StatusBadge;
