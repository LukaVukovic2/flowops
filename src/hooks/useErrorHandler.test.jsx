/**
 * useErrorHandler Hook Tests
 * Requirements: 20.1, 20.2, 20.5, 20.6, 20.7
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useErrorHandler } from './useErrorHandler.js';

// Mock dependencies
const mockShowError = vi.fn();
const mockT = (key) => {
  const translations = {
    'errors.network': 'Greška u mreži. Provjerite vezu.',
    'errors.unauthorized': 'Niste autorizirani za ovu akciju',
    'errors.forbidden': 'Pristup zabranjen',
    'errors.generic': 'Došlo je do greške',
  };
  return translations[key] || key;
};

vi.mock('../context/NotificationContext', () => ({
  useNotification: () => ({ showError: mockShowError }),
}));

vi.mock('../context/TranslationContext', () => ({
  useTranslation: () => ({ t: mockT }),
}));

// Mock the error handler utility functions
vi.mock('../utils/errorHandler', () => ({
  handleApiError: (err, context, t) => {
    if (!err.response && err.request) {
      return t('errors.network');
    }
    if (err.response?.status === 401) {
      return t('errors.unauthorized');
    }
    if (err.response?.status === 403) {
      return t('errors.forbidden');
    }
    return err.response?.data?.message || t('errors.generic');
  },
  getFieldErrors: (err) => {
    if (err.response?.data?.errors) {
      return err.response.data.errors.reduce((acc, e) => {
        acc[e.path] = e.msg;
        return acc;
      }, {});
    }
    return {};
  },
  isNetworkError: (err) => !err.response && !!err.request,
  isAuthError: (err) => err.response?.status === 401,
  isForbiddenError: (err) => err.response?.status === 403,
  isValidationError: (err) => err.response?.status === 400 && !!err.response.data.errors,
}));

describe('useErrorHandler Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('initializes with no errors', () => {
    const { result } = renderHook(() => useErrorHandler());

    expect(result.current.error).toBeNull();
    expect(result.current.fieldErrors).toEqual({});
    expect(result.current.isNetworkError).toBe(false);
    expect(result.current.hasError).toBe(false);
  });

  it('handles network errors correctly', () => {
    const { result } = renderHook(() => useErrorHandler());

    const networkError = {
      request: {},
      message: 'Network Error',
      response: undefined, // Make sure response is undefined for network error
    };

    act(() => {
      result.current.handleError(networkError);
    });

    expect(result.current.error).toBeTruthy();
    expect(result.current.isNetworkError).toBe(true);
    expect(result.current.hasError).toBe(true);
    expect(mockShowError).toHaveBeenCalledWith('Greška u mreži. Provjerite vezu.');
  });

  it('handles authentication errors (401)', () => {
    const { result } = renderHook(() => useErrorHandler());

    const authError = {
      response: {
        status: 401,
        data: { message: 'Unauthorized' },
      },
    };

    act(() => {
      result.current.handleError(authError);
    });

    expect(result.current.hasError).toBe(true);
    expect(mockShowError).toHaveBeenCalledWith('Niste autorizirani za ovu akciju');
  });

  it('handles forbidden errors (403)', () => {
    const { result } = renderHook(() => useErrorHandler());

    const forbiddenError = {
      response: {
        status: 403,
        data: { message: 'Forbidden' },
      },
    };

    act(() => {
      result.current.handleError(forbiddenError);
    });

    expect(mockShowError).toHaveBeenCalledWith('Pristup zabranjen');
  });

  it('extracts field errors from validation errors', () => {
    const { result } = renderHook(() => useErrorHandler());

    const validationError = {
      response: {
        status: 400,
        data: {
          errors: [
            { path: 'email', msg: 'Email je obavezan' },
            { path: 'password', msg: 'Lozinka je prekratka' },
          ],
        },
      },
    };

    act(() => {
      result.current.handleError(validationError);
    });

    expect(result.current.fieldErrors).toEqual({
      email: 'Email je obavezan',
      password: 'Lozinka je prekratka',
    });
    expect(result.current.hasError).toBe(true);
  });

  it('clears all errors', () => {
    const { result } = renderHook(() => useErrorHandler());

    const error = {
      response: {
        status: 500,
        data: { message: 'Server Error' },
      },
    };

    act(() => {
      result.current.handleError(error);
    });

    expect(result.current.hasError).toBe(true);

    act(() => {
      result.current.clearError();
    });

    expect(result.current.error).toBeNull();
    expect(result.current.fieldErrors).toEqual({});
    expect(result.current.hasError).toBe(false);
  });

  it('clears specific field error', () => {
    const { result } = renderHook(() => useErrorHandler());

    const validationError = {
      response: {
        status: 400,
        data: {
          errors: [
            { path: 'email', msg: 'Email je obavezan' },
            { path: 'password', msg: 'Lozinka je prekratka' },
          ],
        },
      },
    };

    act(() => {
      result.current.handleError(validationError);
    });

    act(() => {
      result.current.clearFieldError('email');
    });

    expect(result.current.fieldErrors).toEqual({
      password: 'Lozinka je prekratka',
    });
  });

  it('gets specific field error', () => {
    const { result } = renderHook(() => useErrorHandler());

    const validationError = {
      response: {
        status: 400,
        data: {
          errors: [{ path: 'email', msg: 'Email je obavezan' }],
        },
      },
    };

    act(() => {
      result.current.handleError(validationError);
    });

    expect(result.current.getFieldError('email')).toBe('Email je obavezan');
    expect(result.current.getFieldError('password')).toBeNull();
  });

  it('respects showNotification option', () => {
    const { result } = renderHook(() =>
      useErrorHandler({ showNotification: false })
    );

    const error = {
      response: {
        status: 500,
        data: { message: 'Server Error' },
      },
    };

    act(() => {
      result.current.handleError(error);
    });

    expect(result.current.hasError).toBe(true);
    expect(mockShowError).not.toHaveBeenCalled();
  });

  it('uses custom message when provided', () => {
    const { result } = renderHook(() => useErrorHandler());

    const error = {
      response: {
        status: 500,
        data: { message: 'Server Error' },
      },
    };

    act(() => {
      result.current.handleError(error, {
        customMessage: 'Custom error message',
      });
    });

    expect(result.current.error).toBe('Custom error message');
    expect(mockShowError).toHaveBeenCalledWith('Custom error message');
  });
});
