/**
 * Table Component Tests
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Table from './Table';

describe('Table Component', () => {
  const mockColumns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Naziv', sortable: true },
    { key: 'status', label: 'Status', sortable: false },
  ];

  const mockData = [
    { id: 1, name: 'Item A', status: 'Active' },
    { id: 2, name: 'Item B', status: 'Inactive' },
    { id: 3, name: 'Item C', status: 'Active' },
  ];

  it('renders table headers correctly', () => {
    render(<Table columns={mockColumns} data={mockData} />);
    
    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Naziv')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
  });

  it('renders table data correctly', () => {
    render(<Table columns={mockColumns} data={mockData} />);
    
    expect(screen.getByText('Item A')).toBeInTheDocument();
    expect(screen.getByText('Item B')).toBeInTheDocument();
    expect(screen.getByText('Item C')).toBeInTheDocument();
  });

  it('displays empty message when no data', () => {
    render(<Table columns={mockColumns} data={[]} />);
    expect(screen.getByText('Nema podataka')).toBeInTheDocument();
  });

  it('displays custom empty message', () => {
    render(<Table columns={mockColumns} data={[]} emptyMessage="Nema rezultata" />);
    expect(screen.getByText('Nema rezultata')).toBeInTheDocument();
  });

  it('sorts data ascending when clicking sortable column', () => {
    render(<Table columns={mockColumns} data={mockData} />);
    
    const nameHeader = screen.getByText('Naziv').closest('th');
    fireEvent.click(nameHeader);
    
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Item A'); // First data row after header
  });

  it('sorts data descending when clicking sortable column twice', () => {
    render(<Table columns={mockColumns} data={mockData} />);
    
    const nameHeader = screen.getByText('Naziv').closest('th');
    fireEvent.click(nameHeader); // First click - ascending
    fireEvent.click(nameHeader); // Second click - descending
    
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Item C'); // First data row after header
  });

  it('clears sort when clicking sortable column three times', () => {
    render(<Table columns={mockColumns} data={mockData} />);
    
    const nameHeader = screen.getByText('Naziv').closest('th');
    fireEvent.click(nameHeader); // First click - ascending
    fireEvent.click(nameHeader); // Second click - descending
    fireEvent.click(nameHeader); // Third click - clear sort
    
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Item A'); // Back to original order
  });

  it('does not sort when clicking non-sortable column', () => {
    render(<Table columns={mockColumns} data={mockData} />);
    
    const statusHeader = screen.getByText('Status').closest('th');
    fireEvent.click(statusHeader);
    
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Item A'); // Order unchanged
  });

  it('uses custom render function for columns', () => {
    const columnsWithRender = [
      { 
        key: 'id', 
        label: 'ID', 
        render: (row) => <span data-testid="custom-id">{row.id * 10}</span> 
      },
    ];
    
    render(<Table columns={columnsWithRender} data={[{ id: 5 }]} />);
    expect(screen.getByTestId('custom-id')).toHaveTextContent('50');
  });

  it('uses sortValue function for custom sorting', () => {
    const columnsWithSortValue = [
      { 
        key: 'name', 
        label: 'Name', 
        sortable: true,
        sortValue: (row) => row.name.toLowerCase(),
        render: (row) => row.name,
      },
    ];
    
    const dataWithMixedCase = [
      { id: 1, name: 'banana' },
      { id: 2, name: 'Apple' },
      { id: 3, name: 'Cherry' },
    ];
    
    render(<Table columns={columnsWithSortValue} data={dataWithMixedCase} />);
    
    const nameHeader = screen.getByText('Name').closest('th');
    fireEvent.click(nameHeader);
    
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('Apple'); // Sorted case-insensitive
  });

  it('calls onSort callback when provided', () => {
    const handleSort = vi.fn();
    render(
      <Table 
        columns={mockColumns} 
        data={mockData} 
        onSort={handleSort}
        currentSort={{ column: null, direction: null }}
      />
    );
    
    const nameHeader = screen.getByText('Naziv').closest('th');
    fireEvent.click(nameHeader);
    
    expect(handleSort).toHaveBeenCalledWith({
      column: 'name',
      direction: 'asc',
    });
  });

  it('disables sorting when sortable is false', () => {
    render(<Table columns={mockColumns} data={mockData} sortable={false} />);
    
    const nameHeader = screen.getByText('Naziv').closest('th');
    expect(nameHeader.className).not.toContain('cursor-pointer');
  });

  it('applies custom className', () => {
    const { container } = render(
      <Table columns={mockColumns} data={mockData} className="custom-table" />
    );
    expect(container.firstChild.className).toContain('custom-table');
  });

  it('applies center alignment to column', () => {
    const columnsWithAlign = [
      { key: 'id', label: 'ID', align: 'center' },
    ];
    
    render(<Table columns={columnsWithAlign} data={[{ id: 1 }]} />);
    
    const header = screen.getByText('ID').closest('th');
    expect(header.className).toContain('text-center');
  });

  it('applies right alignment to column', () => {
    const columnsWithAlign = [
      { key: 'id', label: 'ID', align: 'right' },
    ];
    
    render(<Table columns={columnsWithAlign} data={[{ id: 1 }]} />);
    
    const header = screen.getByText('ID').closest('th');
    expect(header.className).toContain('text-right');
  });

  it('applies custom width to column', () => {
    const columnsWithWidth = [
      { key: 'id', label: 'ID', width: 'w-20' },
    ];
    
    render(<Table columns={columnsWithWidth} data={[{ id: 1 }]} />);
    
    const header = screen.getByText('ID').closest('th');
    expect(header.className).toContain('w-20');
  });

  it('displays correct sort icon for unsorted column', () => {
    const { container } = render(<Table columns={mockColumns} data={mockData} />);
    
    // ChevronsUpDown icon should be present for sortable unsorted columns
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });

  it('handles empty data array gracefully', () => {
    render(<Table columns={mockColumns} data={[]} />);
    expect(screen.getByText('Nema podataka')).toBeInTheDocument();
  });
});
