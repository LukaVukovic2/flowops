/**
 * WorkflowCard component for displaying individual workflow rule
 * Requirements: 4.10, 12.1
 */

import React from 'react';
import { Activity, Play, Pause, Clock, Zap } from 'lucide-react';
import Badge from '../common/Badge';
import { formatDateTime } from '../../utils/dateFormatter';

const WorkflowCard = ({ workflow, onToggle, onClick, isToggling }) => {
  const {
    id,
    name,
    description,
    isEnabled,
    triggerType,
    actions,
    createdAt
  } = workflow;

  // Get Croatian label for trigger type
  const getTriggerLabel = (type) => {
    const labels = {
      'ticket_created': 'Tiket kreiran',
      'ticket_status_changed': 'Status tiketa promijenjen',
      'time_scheduled': 'Vremenski raspored',
      'external_status_changed': 'Vanjski status promijenjen'
    };
    return labels[type] || type;
  };

  // Get icon for trigger type
  const getTriggerIcon = (type) => {
    const icons = {
      'ticket_created': Zap,
      'ticket_status_changed': Activity,
      'time_scheduled': Clock,
      'external_status_changed': Activity
    };
    const Icon = icons[type] || Activity;
    return <Icon size={16} />;
  };

  // Handle toggle click
  const handleToggleClick = (e) => {
    e.stopPropagation(); // Prevent card click
    onToggle(id, isEnabled);
  };

  return (
    <div
      onClick={() => onClick && onClick(workflow)}
      className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:border-blue-500 transition-colors cursor-pointer"
    >
      {/* Header with name and toggle */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1">
          <h3 className="text-lg font-medium text-white mb-1 line-clamp-2">
            {name}
          </h3>
          {description && (
            <p className="text-sm text-gray-400 line-clamp-2">
              {description}
            </p>
          )}
        </div>

        {/* Enable/Disable Toggle */}
        <button
          onClick={handleToggleClick}
          disabled={isToggling}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
            ${isEnabled 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
            }
            ${isToggling ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          title={isEnabled ? 'Deaktiviraj workflow' : 'Aktiviraj workflow'}
        >
          {isToggling ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              <span>...</span>
            </>
          ) : isEnabled ? (
            <>
              <Play size={16} fill="currentColor" />
              <span>Aktivno</span>
            </>
          ) : (
            <>
              <Pause size={16} />
              <span>Pauzirano</span>
            </>
          )}
        </button>
      </div>

      {/* Workflow details */}
      <div className="space-y-2">
        {/* Trigger type */}
        <div className="flex items-center gap-2 text-sm">
          <Badge variant="info" className="flex items-center gap-1.5">
            {getTriggerIcon(triggerType)}
            <span>{getTriggerLabel(triggerType)}</span>
          </Badge>
        </div>

        {/* Action count */}
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <Activity size={14} />
          <span>
            {actions?.length || 0} {actions?.length === 1 ? 'akcija' : 'akcije'}
          </span>
        </div>

        {/* Created date */}
        {createdAt && (
          <div className="text-xs text-gray-500 mt-3">
            Kreirano: {formatDateTime(createdAt)}
          </div>
        )}
      </div>
    </div>
  );
};

export default WorkflowCard;
