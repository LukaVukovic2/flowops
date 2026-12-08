/**
 * Pagination Component Tests
 * Testing pagination controls and functionality
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Pagination from './Pagination';

describe('Pagination Component', () => {
  const mockOnPageChange = vi.fn();
  const mockOnItemsPerPageChange = vi.fn();

  const defaultProps = {
    currentPage: 1,
    totalPages: 5,
    totalItems: 100,
    itemsPerPage: 20,
    onPageChange: mockOnPageChange,
    onItemsPerPageChange: mockOnItemsPerPageChange
  };

  beforeEach(() => {
    mockOnPageChange.mockClear();
    mockOnItemsPerPageChange.mockClear();
  });

  it('renders pagination info correctly', () => {
    render(<Pagination {...defaultProps} />);
    
    expect(screen.getByText('Prikazano 1-20 od 100')).toBeInTheDocument();
  });

  it('renders page numbers', () => {
    render(<Pagination {...defaultProps} />);
    
    // Should show pages 1-5
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('highlights current page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    const page3Button = screen.getByText('3');
    expect(page3Button).toHaveClass('bg-blue-600');
  });

  it('calls onPageChange when clicking page number', () => {
    render(<Pagination {...defaultProps} />);
    
    const page3Button = screen.getByText('3');
    fireEvent.click(page3Button);
    
    expect(mockOnPageChange).toHaveBeenCalledWith(3);
  });

  it('disables previous buttons on first page', () => {
    render(<Pagination {...defaultProps} currentPage={1} />);
    
    const prevButtons = screen.getAllByRole('button').filter(btn => 
      btn.title === 'Prethodna stranica' || btn.title === 'Prva stranica'
    );
    
    prevButtons.forEach(btn => {
      expect(btn).toBeDisabled();
    });
  });

  it('disables next buttons on last page', () => {
    render(<Pagination {...defaultProps} currentPage={5} />);
    
    const nextButtons = screen.getAllByRole('button').filter(btn => 
      btn.title === 'Sljedeća stranica' || btn.title === 'Zadnja stranica'
    );
    
    nextButtons.forEach(btn => {
      expect(btn).toBeDisabled();
    });
  });

  it('calls onItemsPerPageChange when changing items per page', () => {
    render(<Pagination {...defaultProps} />);
    
    const select = screen.getByDisplayValue('20');
    fireEvent.change(select, { target: { value: '50' } });
    
    expect(mockOnItemsPerPageChange).toHaveBeenCalledWith(50);
  });

  it('shows ellipsis for large page counts', () => {
    render(<Pagination {...defaultProps} currentPage={5} totalPages={20} />);
    
    expect(screen.getByText('...')).toBeInTheDocument();
  });

  it('calculates correct item range for middle pages', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    expect(screen.getByText('Prikazano 41-60 od 100')).toBeInTheDocument();
  });

  it('calculates correct item range for last page', () => {
    render(<Pagination {...defaultProps} currentPage={5} totalItems={95} />);
    
    expect(screen.getByText('Prikazano 81-95 od 95')).toBeInTheDocument();
  });

  it('hides pagination controls when only one page', () => {
    render(<Pagination {...defaultProps} totalPages={1} totalItems={15} />);
    
    // Should show info but not controls
    expect(screen.getByText('Prikazano 1-15 od 15')).toBeInTheDocument();
    expect(screen.queryByTitle('Prethodna stranica')).not.toBeInTheDocument();
  });

  it('renders items per page options', () => {
    render(<Pagination {...defaultProps} itemsPerPageOptions={[10, 25, 50]} />);
    
    const select = screen.getByDisplayValue('20');
    fireEvent.click(select);
    
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
  });

  it('handles navigation to first page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    const firstPageButton = screen.getByTitle('Prva stranica');
    fireEvent.click(firstPageButton);
    
    expect(mockOnPageChange).toHaveBeenCalledWith(1);
  });

  it('handles navigation to last page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    const lastPageButton = screen.getByTitle('Zadnja stranica');
    fireEvent.click(lastPageButton);
    
    expect(mockOnPageChange).toHaveBeenCalledWith(5);
  });

  it('handles navigation to previous page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    const prevPageButton = screen.getByTitle('Prethodna stranica');
    fireEvent.click(prevPageButton);
    
    expect(mockOnPageChange).toHaveBeenCalledWith(2);
  });

  it('handles navigation to next page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    const nextPageButton = screen.getByTitle('Sljedeća stranica');
    fireEvent.click(nextPageButton);
    
    expect(mockOnPageChange).toHaveBeenCalledWith(4);
  });

  it('does not call onPageChange when clicking current page', () => {
    render(<Pagination {...defaultProps} currentPage={3} />);
    
    const page3Button = screen.getByText('3');
    fireEvent.click(page3Button);
    
    // Should not call since we're already on page 3
    expect(mockOnPageChange).not.toHaveBeenCalled();
  });
});
