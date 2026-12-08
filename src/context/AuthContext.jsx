/**
 * Authentication Context
 * Manages global authentication state and provides auth operations
 * Requirements: 1.1, 1.4, 11.11
 */

import React, { createContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/authService.js';

export const AuthContext = createContext(null);

/**
 * AuthProvider component
 * Wraps the application and provides authentication context
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Initialize auth state from localStorage on mount
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const token = authService.getToken();
        const storedUser = authService.getUser();

        console.log('[AuthContext] Initializing auth...', {
          hasToken: !!token,
          hasStoredUser: !!storedUser,
          tokenLength: token?.length,
          storedUserEmail: storedUser?.email
        });

        if (token && storedUser) {
          // Verify token is still valid by fetching current user
          try {
            console.log('[AuthContext] Validating token with /auth/me...');
            const currentUser = await authService.getCurrentUser();
            console.log('[AuthContext] ✅ Token valid, user authenticated:', currentUser.email);
            setUser(currentUser);
            setIsAuthenticated(true);
          } catch (error) {
            // Token validation failed
            console.error('[AuthContext] ❌ Token validation failed:', {
              status: error.response?.status,
              statusText: error.response?.statusText,
              data: error.response?.data,
              message: error.message
            });
            
            // Only clear tokens if it's an authentication error (401, 403)
            // Don't clear on 500 errors (server errors) - those are temporary
            if (error.response?.status === 401 || error.response?.status === 403) {
              console.log('[AuthContext] Authentication error - clearing tokens');
              localStorage.removeItem('authToken');
              localStorage.removeItem('user');
              setUser(null);
              setIsAuthenticated(false);
            } else {
              // For other errors (like 500), keep the tokens and try to use them
              // User might still be authenticated, just server is having issues
              console.log('[AuthContext] Server error - keeping tokens, using stored user data');
              setUser(storedUser);
              setIsAuthenticated(true);
            }
          }
        } else {
          console.log('[AuthContext] No token or user found in localStorage');
        }
      } catch (error) {
        console.error('[AuthContext] Auth initialization error:', error);
        setError('Greška pri inicijalizaciji autentifikacije');
      } finally {
        setIsLoading(false);
        console.log('[AuthContext] Auth initialization complete');
      }
    };

    initializeAuth();
  }, []);

  /**
   * Listen for token expiry events from API interceptor
   */
  useEffect(() => {
    const handleTokenExpired = () => {
      setUser(null);
      setIsAuthenticated(false);
      setError('Vaša sesija je istekla. Molimo prijavite se ponovno.');
    };

    window.addEventListener('auth:token-expired', handleTokenExpired);

    return () => {
      window.removeEventListener('auth:token-expired', handleTokenExpired);
    };
  }, []);

  /**
   * Login function
   * @param {string} email - User email
   * @param {string} password - User password
   */
  const login = useCallback(async (email, password) => {
    try {
      setIsLoading(true);
      setError(null);

      const { user: userData, token } = await authService.login(email, password);

      // Store token and user in localStorage
      authService.setToken(token);
      authService.setUser(userData);

      // Update state
      setUser(userData);
      setIsAuthenticated(true);

      return userData;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Greška pri prijavi';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Register function
   * @param {Object} userData - Registration data (email, password, firstName, lastName)
   */
  const register = useCallback(async (userData) => {
    try {
      setIsLoading(true);
      setError(null);

      console.log('[AuthContext] Registering user...');
      const { user: newUser, token } = await authService.register(userData);

      console.log('[AuthContext] Registration successful, storing token and user...', {
        email: newUser.email,
        hasToken: !!token
      });

      // Store token and user in localStorage
      authService.setToken(token);
      authService.setUser(newUser);

      console.log('[AuthContext] Token and user stored in localStorage');

      // Update state
      setUser(newUser);
      setIsAuthenticated(true);

      console.log('[AuthContext] State updated, user authenticated');

      return newUser;
    } catch (error) {
      console.error('[AuthContext] Registration failed:', error);
      const errorMessage = error.response?.data?.message || 'Greška pri registraciji';
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Logout function
   */
  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      await authService.logout();

      // Update state
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear local state even if API call fails
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Clear error message
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Refresh user data from server
   */
  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
      authService.setUser(currentUser);
      return currentUser;
    } catch (error) {
      console.error('Refresh user error:', error);
      throw error;
    }
  }, []);

  const value = {
    user,
    role: user?.role || null,
    isAuthenticated,
    isLoading,
    error,
    login,
    logout,
    register,
    clearError,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
