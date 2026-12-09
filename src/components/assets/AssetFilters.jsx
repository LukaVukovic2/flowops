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
    search: initialFilters.search || '',
  });

  const typeOptions = [
    { value: '', label: 'Svi tipovi' },
    { value: 'Hardver', label: 'Hardver' },
    { value: 'Softver', label: 'Softver' },
    { value: 'Mrežna oprema', label: 'Mrežna oprema' },
    { value: 'Periferija', label: 'Periferija' },
  ];

  const statusOptions = [
    { value: '', label: 'Svi statusi' },
    { value: 'Aktivno', label: 'Aktivno' },
    { value: 'Neaktivno', label: 'Neaktivno' },
    { value: 'Održavanje', label: 'Održavanje' },
    { value: 'Otpisano', label: 'Otpisano' },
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
      search: '',
    };
    setFilters(clearedFilters);
    onFilterChange?.(clearedFilters);
  };

  const hasActiveFilters = filters.type || filters.status || filters.location || filters.search;

  return (
    <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
      {/* Filter Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-white">
          <Filter size={20} />
          <span className="font-medium">Filteri</span>
          {hasActiveFilters && (
            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
              {[filters.type, filters.status, filters.location, filters.search].filter(Boolean).length}
            </span>
          )}
        </div>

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

      {/* Filter Controls - Always Visible */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Search Field */}
        <Input
          label="Pretraživanje"
          name="search"
          placeholder="Pretraži po nazivu, modelu, serijskom broju..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
        />

        {/* Location Filter */}
        <Input
          label="Lokacija"
          name="location"
          placeholder="Pretraži po lokaciji..."
          value={filters.location}
          onChange={(e) => handleFilterChange('location', e.target.value)}
        />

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
      </div>
    </div>
  );
};

export default AssetFilters;
