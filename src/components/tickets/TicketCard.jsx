/**
 * TicketCard component for displaying individual ticket in list view
 * Optimized with React.memo for performance
 * Requirements: 2.3, 2.4, 36.1
 */

import React, { memo } from 'react';
import { Clock, User } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatRelativeTime } from '../../utils/dateFormatter';

const TicketCard = memo(({ ticket, onClick }) => {
  const {
    id,
    title,
    status,
    priority,
    createdAt,
    updatedAt,
    creator,
    assignee
  } = ticket;

  return (
    <div
      onClick={onClick}
      className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-blue-500 transition-colors cursor-pointer"
    >
      {/* Header with title and status */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3 className="text-lg font-medium text-white flex-1 line-clamp-2">
          {title}
        </h3>
        <StatusBadge status={status} />
      </div>

      {/* Priority badge */}
      {priority && (
        <div className="mb-3">
          <StatusBadge priority={priority} type="priority" />
        </div>
      )}

      {/* Metadata */}
      <div className="space-y-2 text-sm text-gray-400">
        {/* Creator */}
        <div className="flex items-center gap-2">
          <User size={14} />
          <span>
            Kreirao: {creator 
              ? `${creator.firstName} ${creator.lastName}`
              : 'Nepoznato'}
          </span>
        </div>

        {/* Assignee */}
        <div className="flex items-center gap-2">
          <User size={14} />
          <span>
            Dodijeljen: {assignee
              ? `${assignee.firstName} ${assignee.lastName}`
              : <span className="text-gray-500 italic">Nije dodijeljen</span>}
          </span>
        </div>

        {/* Timestamps */}
        <div className="flex items-center gap-2">
          <Clock size={14} />
          <span>Kreirano {formatRelativeTime(createdAt)}</span>
        </div>

        {updatedAt && updatedAt !== createdAt && (
          <div className="flex items-center gap-2">
            <Clock size={14} />
            <span>Ažurirano {formatRelativeTime(updatedAt)}</span>
          </div>
        )}
      </div>
    </div>
  );
});

TicketCard.displayName = 'TicketCard';

export default TicketCard;
