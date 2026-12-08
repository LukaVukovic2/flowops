/**
 * Textarea Component Tests
 * Requirements: 12.6, 15.2
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Textarea from './Textarea';

describe('Textarea Component', () => {
  it('renders textarea field with label', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
      />
    );

    expect(screen.getByLabelText('Opis problema')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('displays required indicator when required prop is true', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
        required
      />
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('displays error message when error prop is provided', () => {
    const errorMessage = 'Opis je obavezan';
    render(
      <Textarea
        label="Opis problema"
        name="description"
        error={errorMessage}
      />
    );

    expect(screen.getByText(errorMessage)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('applies error styling when error exists', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
        error="Opis je obavezan"
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables textarea when disabled prop is true', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
        disabled
      />
    );

    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('renders with placeholder text', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
        placeholder="Unesite detaljan opis problema..."
      />
    );

    expect(screen.getByPlaceholderText('Unesite detaljan opis problema...')).toBeInTheDocument();
  });

  it('renders with custom rows attribute', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
        rows={8}
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('rows', '8');
  });

  it('renders with default rows when rows prop is not provided', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('rows', '4');
  });

  it('renders without label when label prop is not provided', () => {
    render(
      <Textarea
        name="description"
        placeholder="Enter description"
      />
    );

    expect(screen.queryByRole('label')).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter description')).toBeInTheDocument();
  });

  it('associates error message with textarea using aria-describedby', () => {
    render(
      <Textarea
        label="Opis problema"
        name="description"
        error="Opis je obavezan"
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveAttribute('aria-describedby', 'description-error');
  });
});
