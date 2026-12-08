/**
 * TechnicianWorkloadWidget Component
 * Displays technician workload statistics for administrators
 */

import React from 'react';
import { Users, AlertCircle } from 'lucide-react';

const TechnicianWorkloadWidget = ({ workloadData }) => {
  if (!workloadData || workloadData.length === 0) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-purple-900/30 rounded-lg">
            <Users className="text-purple-400" size={24} />
          </div>
          <h3 className="text-lg font-semibold text-white">
            Opterećenje tehničara
          </h3>
        </div>
        <div className="flex items-center gap-2 text-gray-400">
          <AlertCircle size={18} />
          <p className="text-sm">Nema aktivnih tehničara</p>
        </div>
      </div>
    );
  }

  // Find max workload for bar chart scaling
  const maxWorkload = Math.max(...workloadData.map(t => t.activeTickets), 1);

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-900/30 rounded-lg">
          <Users className="text-purple-400" size={24} />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">
            Opterećenje tehničara
          </h3>
          <p className="text-sm text-gray-400">
            Broj aktivnih tiketa po tehničaru
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {workloadData.map((technician) => (
          <div key={technician.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white">
                  {technician.name}
                </p>
                <p className="text-xs text-gray-500">
                  {technician.email}
                </p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-purple-400">
                  {technician.activeTickets}
                </span>
                <span className="text-sm text-gray-400 ml-1">
                  {technician.activeTickets === 1 ? 'tiket' : 'tiketa'}
                </span>
              </div>
            </div>
            
            {/* Progress bar */}
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  technician.activeTickets === 0
                    ? 'bg-green-500'
                    : technician.activeTickets <= maxWorkload * 0.33
                    ? 'bg-green-500'
                    : technician.activeTickets <= maxWorkload * 0.66
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{
                  width: `${maxWorkload > 0 ? (technician.activeTickets / maxWorkload) * 100 : 0}%`
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-700">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-gray-400">Ukupno tehničara</p>
            <p className="text-lg font-semibold text-white">
              {workloadData.length}
            </p>
          </div>
          <div>
            <p className="text-gray-400">Ukupno aktivnih tiketa</p>
            <p className="text-lg font-semibold text-white">
              {workloadData.reduce((sum, t) => sum + t.activeTickets, 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TechnicianWorkloadWidget;
