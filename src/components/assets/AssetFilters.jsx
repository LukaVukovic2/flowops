/**
 * AssetFilters Component
 * Filter controls for asset list
 * Requirements: 8.8, 8.9
 */

import React, { useState } from 'react';
import { Filter, X } from 'lucide-react';
import Select from '../common/Select';
import Input from '../common/Input';
import Button from '../common/Button';

const AssetFilters = ({ onFilterChange, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    type: initialFilters.type || '',
    status: initialFilters.status || '',
    location: initialFilters.location || '',
  });

  const [showFilters, setShowFilters] = useState(false);

  const typeOptions = [
    { value: '', label: 'Svi tipovi' },
    { value: 'Hardware', label: 'Hardware' },
    { value: 'Software', label: 'Software' },
    { value: 'Network', label: 'Mrežna oprema' },
    { value: 'Peripheral', label: 'Periferija' },
  ];

  const statusOptions = [
    { value: '', label: 'Svi statusi' },
    { value: 'Active', label: 'Aktivan' },
    { value: 'Inactive', label: 'Neaktivan' },
    { value: 'Maintenance', label: 'Održavanje' },
    { value: 'Retired', label: 'Umirovljen' },
  ];

  const handleFilterChange = (field, value) => {
    const newFilters = {
      ...filters,
      [field]: value,
    };
    setFilters(newFilters);
    onFilterChange?.(newFilters);
  };

  const handleClearFilters = () => {
    const clearedFilters = {
      type: '',
      status: '',
      location: '',
    };
    setFilters(clearedFilters);
    onFilterChange?.(clearedFilters);
  };

  const hasActiveFilters = filters.type || filters.status || filters.location;

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
      {/* Filter Toggle Header */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-2 text-white hover:text-blue-400 transition-colors"
        >
          <Filter size={20} />
          <span className="font-medium">Filteri</span>
          {hasActiveFilters && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {[filters.type, filters.status, filters.location].filter(Boolean).length}
            </span>
          )}
        </button>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="small"
            onClick={handleClearFilters}
          >
            <X size={16} className="mr-1" />
            Obriši filtere
          </Button>
        )}
      </div>

      {/* Filter Controls */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Type Filter */}
          <Select
            label="Tip"
            name="type"
            options={typeOptions}
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          />

          {/* Status Filter */}
          <Select
            label="Status"
            name="status"
            options={statusOptions}
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          />

          {/* Location Filter */}
          <Input
            label="Lokacija"
            name="location"
            placeholder="Pretraži po lokaciji..."
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

export default AssetFilters;
