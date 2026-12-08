import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { useTranslation } from './useTranslation';
import { TranslationProvider } from '../context/TranslationContext';

describe('useTranslation hook (re-export)', () => {
  it('should export useTranslation hook from context', () => {
    expect(useTranslation).toBeDefined();
    expect(typeof useTranslation).toBe('function');
  });

  it('should work the same as importing from TranslationContext', () => {
    function TestComponent() {
      const { t } = useTranslation();
      return <div>{t('common.save')}</div>;
    }

    const { container } = render(
      <TranslationProvider>
        <TestComponent />
      </TranslationProvider>
    );

    expect(container.textContent).toBe('Spremi');
  });

  it('should throw error when used outside provider', () => {
    // Suppress console.error for this test
    const originalError = console.error;
    console.error = () => {};

    function TestComponent() {
      useTranslation();
      return null;
    }

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useTranslation must be used within TranslationProvider');

    // Restore console.error
    console.error = originalError;
  });
});
