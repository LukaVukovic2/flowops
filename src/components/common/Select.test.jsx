/**
 * Select Component Tests
 * Requirements: 12.6, 15.2
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Select from './Select';

describe('Select Component', () => {
  const mockOptions = [
    { value: 'opcija1', label: 'Opcija 1' },
    { value: 'opcija2', label: 'Opcija 2' },
    { value: 'opcija3', label: 'Opcija 3' },
  ];

  it('renders select field with label', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
      />
    );

    expect(screen.getByLabelText('Kategorija')).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('displays required indicator when required prop is true', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
        required
      />
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('renders all options provided', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
      />
    );

    mockOptions.forEach((option) => {
      expect(screen.getByText(option.label)).toBeInTheDocument();
    });
  });

  it('renders placeholder option when provided', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
        placeholder="Odaberi kategoriju"
      />
    );

    expect(screen.getByText('Odaberi kategoriju')).toBeInTheDocument();
  });

  it('displays error message when error prop is provided', () => {
    const errorMessage = 'Kategorija je obavezna';
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
        error={errorMessage}
      />
    );

    expect(screen.getByText(errorMessage)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('applies error styling when error exists', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
        error="Kategorija je obavezna"
      />
    );

    const select = screen.getByRole('combobox');
    expect(select).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables select when disabled prop is true', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={mockOptions}
        disabled
      />
    );

    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  it('renders without label when label prop is not provided', () => {
    render(
      <Select
        name="category"
        options={mockOptions}
      />
    );

    expect(screen.queryByRole('label')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
  });

  it('renders with empty options array', () => {
    render(
      <Select
        label="Kategorija"
        name="category"
        options={[]}
        placeholder="Odaberi"
      />
    );

    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByText('Odaberi')).toBeInTheDocument();
  });
});
