/**
 * Table Component
 * Reusable table with sorting functionality
 * Requirements: 14.8, 14.9
 */

import React, { useState } from 'react';
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react';

const Table = ({ 
  columns, 
  data, 
  sortable = true,
  onSort,
  currentSort,
  className = '',
  emptyMessage = 'Nema podataka',
}) => {
  const [localSort, setLocalSort] = useState({ column: null, direction: null });

  // Use controlled sort if provided, otherwise use local state
  const sortState = currentSort || localSort;
  const setSortState = onSort || setLocalSort;

  const handleSort = (columnKey) => {
    if (!sortable || !columnKey) return;

    let newDirection = 'asc';
    
    if (sortState.column === columnKey) {
      if (sortState.direction === 'asc') {
        newDirection = 'desc';
      } else if (sortState.direction === 'desc') {
        newDirection = null;
      }
    }

    const newSort = {
      column: newDirection ? columnKey : null,
      direction: newDirection,
    };

    setSortState(newSort);
  };

  const getSortIcon = (columnKey) => {
    if (sortState.column !== columnKey) {
      return <ChevronsUpDown size={16} className="text-gray-500" />;
    }
    
    if (sortState.direction === 'asc') {
      return <ChevronUp size={16} className="text-primary-400" />;
    }
    
    return <ChevronDown size={16} className="text-primary-400" />;
  };

  // Sort data if using local sort
  const sortedData = React.useMemo(() => {
    if (!onSort && sortState.column && sortState.direction) {
      const column = columns.find(col => col.key === sortState.column);
      if (!column || !column.sortable) return data;

      return [...data].sort((a, b) => {
        const aVal = column.sortValue ? column.sortValue(a) : a[sortState.column];
        const bVal = column.sortValue ? column.sortValue(b) : b[sortState.column];

        if (aVal === bVal) return 0;
        
        const comparison = aVal > bVal ? 1 : -1;
        return sortState.direction === 'asc' ? comparison : -comparison;
      });
    }
    return data;
  }, [data, sortState, columns, onSort]);

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-gray-700">
            {columns.map((column) => (
              <th
                key={column.key}
                className={`
                  px-4 py-3 text-left text-sm font-semibold text-gray-300 uppercase tracking-wider
                  ${column.sortable && sortable ? 'cursor-pointer select-none hover:bg-gray-800/50' : ''}
                  ${column.width ? column.width : ''}
                  ${column.align === 'center' ? 'text-center' : ''}
                  ${column.align === 'right' ? 'text-right' : ''}
                `}
                onClick={() => column.sortable && handleSort(column.key)}
              >
                <div className="flex items-center gap-2">
                  <span>{column.label}</span>
                  {column.sortable && sortable && getSortIcon(column.key)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td 
                colSpan={columns.length} 
                className="px-4 py-8 text-center text-gray-400"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sortedData.map((row, rowIndex) => (
              <tr 
                key={row.id || rowIndex}
                className="border-b border-gray-800 hover:bg-gray-800/30 transition-colors"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`
                      px-4 py-3 text-sm text-gray-300
                      ${column.align === 'center' ? 'text-center' : ''}
                      ${column.align === 'right' ? 'text-right' : ''}
                    `}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Table;
