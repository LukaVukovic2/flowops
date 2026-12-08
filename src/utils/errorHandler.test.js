/**
 * Error Handler Utility Tests
 * Requirements: 20.1, 20.2, 20.5, 20.6, 20.7
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  getErrorMessage,
  getFieldErrors,
  isNetworkError,
  isAuthError,
  isForbiddenError,
  isValidationError,
  isServerError,
  logError,
  handleApiError,
} from './errorHandler';

describe('errorHandler', () => {
  const mockTranslate = (key) => {
    const translations = {
      'errors.network': 'Greška u mreži. Provjerite vezu.',
      'errors.generic': 'Došlo je do greške',
      'errors.badRequest': 'Neispravan zahtjev',
      'errors.unauthorized': 'Niste autorizirani za ovu akciju',
      'errors.forbidden': 'Pristup zabranjen',
      'errors.notFound': 'Traženi resurs nije pronađen',
      'errors.server': 'Greška na poslužitelju',
    };
    return translations[key] || key;
  };

  describe('getErrorMessage', () => {
    it('should return network error message when no response', () => {
      const error = {
        request: {},
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Greška u mreži. Provjerite vezu.');
    });

    it('should return generic error when no request or response', () => {
      const error = {};

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Došlo je do greške');
    });

    it('should return custom backend message when available', () => {
      const error = {
        response: {
          status: 400,
          data: {
            message: 'Email već postoji',
          },
        },
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Email već postoji');
    });

    it('should return backend error field when available', () => {
      const error = {
        response: {
          status: 500,
          data: {
            error: 'Baza podataka nije dostupna',
          },
        },
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Baza podataka nije dostupna');
    });

    it('should map 401 to unauthorized message', () => {
      const error = {
        response: {
          status: 401,
          data: {},
        },
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Niste autorizirani za ovu akciju');
    });

    it('should map 403 to forbidden message', () => {
      const error = {
        response: {
          status: 403,
          data: {},
        },
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Pristup zabranjen');
    });

    it('should map 404 to not found message', () => {
      const error = {
        response: {
          status: 404,
          data: {},
        },
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Traženi resurs nije pronađen');
    });

    it('should map 500 to server error message', () => {
      const error = {
        response: {
          status: 500,
          data: {},
        },
      };

      const message = getErrorMessage(error, mockTranslate);
      expect(message).toBe('Greška na poslužitelju');
    });

    it('should work without translation function', () => {
      const error = {
        response: {
          status: 500,
          data: {},
        },
      };

      const message = getErrorMessage(error);
      expect(message).toBe('Greška na poslužitelju');
    });
  });

  describe('getFieldErrors', () => {
    it('should extract field errors from express-validator format', () => {
      const error = {
        response: {
          data: {
            errors: [
              { path: 'email', msg: 'Email je obavezan' },
              { param: 'password', msg: 'Lozinka je prekratka' },
            ],
          },
        },
      };

      const fieldErrors = getFieldErrors(error);
      expect(fieldErrors).toEqual({
        email: 'Email je obavezan',
        password: 'Lozinka je prekratka',
      });
    });

    it('should extract field errors from validationErrors object', () => {
      const error = {
        response: {
          data: {
            validationErrors: {
              title: 'Naslov je obavezan',
              description: 'Opis je obavezan',
            },
          },
        },
      };

      const fieldErrors = getFieldErrors(error);
      expect(fieldErrors).toEqual({
        title: 'Naslov je obavezan',
        description: 'Opis je obavezan',
      });
    });

    it('should extract field errors from fields object', () => {
      const error = {
        response: {
          data: {
            fields: {
              name: 'Naziv je obavezan',
            },
          },
        },
      };

      const fieldErrors = getFieldErrors(error);
      expect(fieldErrors).toEqual({
        name: 'Naziv je obavezan',
      });
    });

    it('should return empty object when no validation errors', () => {
      const error = {
        response: {
          data: {
            message: 'Generic error',
          },
        },
      };

      const fieldErrors = getFieldErrors(error);
      expect(fieldErrors).toEqual({});
    });

    it('should return empty object when no response', () => {
      const error = {
        request: {},
      };

      const fieldErrors = getFieldErrors(error);
      expect(fieldErrors).toEqual({});
    });
  });

  describe('Error type checkers', () => {
    it('should identify network errors', () => {
      const error = { request: {} };
      expect(isNetworkError(error)).toBe(true);

      const notNetworkError = { response: { status: 500 } };
      expect(isNetworkError(notNetworkError)).toBe(false);
    });

    it('should identify auth errors', () => {
      const error = { response: { status: 401 } };
      expect(isAuthError(error)).toBe(true);

      const notAuthError = { response: { status: 403 } };
      expect(isAuthError(notAuthError)).toBe(false);
    });

    it('should identify forbidden errors', () => {
      const error = { response: { status: 403 } };
      expect(isForbiddenError(error)).toBe(true);

      const notForbiddenError = { response: { status: 401 } };
      expect(isForbiddenError(notForbiddenError)).toBe(false);
    });

    it('should identify validation errors', () => {
      const error = {
        response: {
          status: 400,
          data: {
            errors: [{ path: 'email', msg: 'Invalid' }],
          },
        },
      };
      expect(isValidationError(error)).toBe(true);

      const notValidationError = {
        response: {
          status: 400,
          data: {
            message: 'Bad request',
          },
        },
      };
      expect(isValidationError(notValidationError)).toBe(false);
    });

    it('should identify server errors', () => {
      const error = { response: { status: 500 } };
      expect(isServerError(error)).toBe(true);

      const error503 = { response: { status: 503 } };
      expect(isServerError(error503)).toBe(true);

      const notServerError = { response: { status: 404 } };
      expect(isServerError(notServerError)).toBe(false);
    });
  });

  describe('logError', () => {
    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should log error in development', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const error = {
        message: 'Test error',
        response: {
          status: 500,
          data: { error: 'Server error' },
        },
        config: {
          url: '/api/v1/test',
        },
      };

      logError(error, 'test context');

      expect(console.error).toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });

    it('should not log error in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      const error = {
        message: 'Test error',
      };

      logError(error);

      expect(console.error).not.toHaveBeenCalled();

      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('handleApiError', () => {
    beforeEach(() => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should log error and return message', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const error = {
        message: 'Test error',
        response: {
          status: 404,
          data: {},
        },
      };

      const message = handleApiError(error, 'test', mockTranslate);

      expect(console.error).toHaveBeenCalled();
      expect(message).toBe('Traženi resurs nije pronađen');

      process.env.NODE_ENV = originalEnv;
    });
  });
});
