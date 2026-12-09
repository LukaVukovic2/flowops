/**
 * TicketStatsCard Component
 * Displays ticket statistics broken down by status
 * Requirements: 6.2, 12.1
 */

import React from 'react';
import { Ticket, Clock, PlayCircle, PauseCircle, CheckCircle, XCircle } from 'lucide-react';
import Badge from '../common/Badge';

const TicketStatsCard = ({ ticketStats, compact = false }) => {
  if (!ticketStats) {
    return null;
  }

  const { total, byStatus } = ticketStats;

  // Status configurations with Croatian labels and colors - masculine form
  const statusConfig = {
    'Novi': { 
      label: 'Novi', 
      bgColor: 'bg-blue-500', 
      icon: Clock 
    },
    'U radu': { 
      label: 'U radu', 
      bgColor: 'bg-yellow-500', 
      icon: PlayCircle 
    },
    'Na čekanju': { 
      label: 'Na čekanju', 
      bgColor: 'bg-orange-500', 
      icon: PauseCircle 
    },
    'Riješen': { 
      label: 'Riješen', 
      bgColor: 'bg-green-500', 
      icon: CheckCircle 
    },
    'Zatvoren': { 
      label: 'Zatvoren', 
      bgColor: 'bg-gray-500', 
      icon: XCircle 
    }
  };

  if (compact) {
    // Compact horizontal layout
    return (
      <div className="border border-gray-700 bg-gray-800 rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Ticket size={20} className="text-primary-400" />
          <h3 className="text-lg font-semibold text-white">
            Pregled tiketa po statusu
          </h3>
          <span className="ml-auto text-2xl font-bold text-white">
            {total}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Object.entries(byStatus).map(([status, count]) => {
            const config = statusConfig[status];
            if (!config) return null;

            const StatusIcon = config.icon;

            return (
              <div key={status} className="flex flex-col items-center text-center p-3 bg-gray-900/50 rounded-lg">
                <StatusIcon size={18} className="text-gray-400 mb-2" />
                <span className="text-xs text-gray-400 mb-1">
                  {config.label}
                </span>
                <span className="text-xl font-bold text-white">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Original full layout
  return (
    <div className="border border-gray-700 bg-gray-800 rounded-lg p-6 hover:shadow-lg transition-all duration-200">
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-2">
            Tiketi
          </p>
          <p className="text-3xl font-bold text-white">
            {total}
          </p>
        </div>
        <div className="text-primary-400 opacity-80">
          <Ticket size={32} strokeWidth={1.5} />
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-3">
          Po statusu
        </p>
        {Object.entries(byStatus).map(([status, count]) => {
          const config = statusConfig[status];
          if (!config) return null;

          const StatusIcon = config.icon;
          const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <div key={status} className="flex items-center justify-between py-2 border-b border-gray-700/50 last:border-0">
              <div className="flex items-center gap-3 flex-1">
                <StatusIcon size={16} className="text-gray-400" />
                <span className="text-sm text-gray-300">
                  {config.label}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${config.bgColor} transition-all duration-300`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-white min-w-[2rem] text-right">
                  {count}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TicketStatsCard;
