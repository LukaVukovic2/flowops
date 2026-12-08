/**
 * AssetCard Component
 * Card display for asset with type, status, and key information
 * Requirements: 8.8, 8.9, 12.2
 */

import React, { memo } from 'react';
import { Package, MapPin, Calendar, Hash, User } from 'lucide-react';
import { formatDate } from '../../utils/dateFormatter.js';
import Badge from '../common/Badge.jsx';

const AssetCard = memo(({ asset, onClick, showActions = true }) => {
  const {
    id,
    name,
    type,
    status,
    location,
    serial_number,
    warranty_expiry,
    model,
    manufacturer,
    assigned_to_user
  } = asset;

  // Map status to badge variant
  const statusVariant = {
    'Active': 'success',
    'Inactive': 'default',
    'Maintenance': 'warning',
    'Retired': 'danger'
  }[status] || 'default';

  // Map type to badge color
  const typeVariant = {
    'Hardver': 'info',
    'Softver': 'success',
    'Mreža': 'warning',
    'Periferija': 'default'
  }[type] || 'default';

  // Check if warranty is expiring soon or expired
  const warrantyStatus = warranty_expiry ? (() => {
    const expiryDate = new Date(warranty_expiry);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiryDate - today) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return { text: 'Istekla', variant: 'danger' };
    if (daysUntilExpiry <= 30) return { text: 'Uskoro ističe', variant: 'warning' };
    return { text: 'Aktivna', variant: 'success' };
  })() : null;

  return (
    <article 
      className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer border border-gray-700 hover:border-blue-500"
      onClick={() => onClick?.(asset)}
    >
      <div className="p-6">
        {/* Header with badges */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={typeVariant}>{type}</Badge>
            <Badge variant={statusVariant}>{status}</Badge>
          </div>
          
          {warrantyStatus && (
            <Badge variant={warrantyStatus.variant} size="small">
              {`Jamstvo ${warrantyStatus.text === 'Aktivna' ? '+' : '-'}`}
            </Badge>
          )}
        </div>

        {/* Asset Name */}
        <h3 className="text-xl font-semibold text-white mb-2 hover:text-blue-400 transition-colors">
          {name}
        </h3>

        {/* Model & Manufacturer */}
        {(model || manufacturer) && (
          <p className="text-gray-400 text-sm mb-4">
            {manufacturer && <span className="font-medium">{manufacturer}</span>}
            {manufacturer && model && <span> - </span>}
            {model && <span>{model}</span>}
          </p>
        )}

        {/* Asset Details */}
        <div className="space-y-2 text-sm text-gray-300">
          {/* Assigned User */}
          {assigned_to_user && (
            <div className="flex items-center gap-2">
              <User size={16} className="text-gray-500 flex-shrink-0" />
              <span className="truncate">
                {assigned_to_user.first_name} {assigned_to_user.last_name}
              </span>
            </div>
          )}

          {/* Location */}
          {location && (
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-gray-500 flex-shrink-0" />
              <span className="truncate">{location}</span>
            </div>
          )}

          {/* Serial Number */}
          {serial_number && (
            <div className="flex items-center gap-2">
              <Hash size={16} className="text-gray-500 flex-shrink-0" />
              <span className="truncate font-mono text-xs">{serial_number}</span>
            </div>
          )}

          {/* Warranty Expiry */}
          {warranty_expiry && (
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-gray-500 flex-shrink-0" />
              <span>Garancija do: {formatDate(warranty_expiry)}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
});

AssetCard.displayName = 'AssetCard';

export default AssetCard;
