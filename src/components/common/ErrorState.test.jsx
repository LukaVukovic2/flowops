/**
 * ErrorState Component Tests
 * Requirements: 20.1, 20.2, 20.5
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import ErrorState from './ErrorState.jsx';
import { TranslationProvider } from '../../context/TranslationContext.jsx';

// Mock translation context
const mockT = (key) => {
  const translations = {
    'common.error': 'Greška',
    'errors.network': 'Greška u mreži. Provjerite vezu.',
    'errors.generic': 'Došlo je do greške',
    'errors.tryAgain': 'Pokušajte ponovno',
    'common.refresh': 'Osvježi',
    'errors.connectionLost': 'Izgubljena veza',
  };
  return translations[key] || key;
};

vi.mock('../../context/TranslationContext.jsx', () => ({
  TranslationProvider: ({ children }) => children,
  useTranslation: () => ({ t: mockT }),
}));

describe('ErrorState Component', () => {
  it('renders error message', () => {
    render(
      <TranslationProvider>
        <ErrorState error="Test error message" />
      </TranslationProvider>
    );

    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('displays network error with appropriate styling', () => {
    render(
      <TranslationProvider>
        <ErrorState error="Network error" isNetworkError={true} />
      </TranslationProvider>
    );

    expect(screen.getByText('Greška u mreži. Provjerite vezu.')).toBeInTheDocument();
    expect(screen.getByText('Izgubljena veza')).toBeInTheDocument();
  });

  it('displays generic error when no specific error provided', () => {
    render(
      <TranslationProvider>
        <ErrorState />
      </TranslationProvider>
    );

    expect(screen.getByText('Došlo je do greške')).toBeInTheDocument();
  });

  it('shows retry button when onRetry is provided', () => {
    const onRetry = vi.fn();

    render(
      <TranslationProvider>
        <ErrorState error="Test error" onRetry={onRetry} />
      </TranslationProvider>
    );

    const retryButton = screen.getByText('Pokušajte ponovno');
    expect(retryButton).toBeInTheDocument();

    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows refresh button for network errors', () => {
    render(
      <TranslationProvider>
        <ErrorState error="Network error" isNetworkError={true} />
      </TranslationProvider>
    );

    expect(screen.getByText('Osvježi')).toBeInTheDocument();
  });

  it('displays custom title when provided', () => {
    render(
      <TranslationProvider>
        <ErrorState error="Test error" title="Custom Error Title" />
      </TranslationProvider>
    );

    expect(screen.getByText('Custom Error Title')).toBeInTheDocument();
  });

  it('does not show retry button when onRetry is not provided', () => {
    render(
      <TranslationProvider>
        <ErrorState error="Test error" />
      </TranslationProvider>
    );

    expect(screen.queryByText('Pokušajte ponovno')).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <TranslationProvider>
        <ErrorState error="Test error" className="custom-class" />
      </TranslationProvider>
    );

    const errorDiv = container.querySelector('.custom-class');
    expect(errorDiv).toBeInTheDocument();
  });
});
