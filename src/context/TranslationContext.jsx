import { createContext, useContext } from 'react';
import hr from '../locales/hr.json';

/**
 * Translation Context
 * Provides Croatian translations throughout the application
 */
const TranslationContext = createContext(null);

/**
 * TranslationProvider Component
 * Wraps the application to provide translation functionality
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
export function TranslationProvider({ children }) {
  /**
   * Translation function
   * Looks up translation keys using dot notation (e.g., "auth.login")
   * Returns the key itself if translation is not found
   * 
   * @param {string} key - Translation key with dot notation
   * @returns {string} Translated text or the key if not found
   */
  const t = (key) => {
    if (!key || typeof key !== 'string') {
      return key;
    }

    const keys = key.split('.');
    let value = hr;
    
    for (const k of keys) {
      value = value?.[k];
      if (value === undefined) {
        // Return the original key if translation not found
        return key;
      }
    }
    
    return value;
  };
  
  return (
    <TranslationContext.Provider value={{ t }}>
      {children}
    </TranslationContext.Provider>
  );
}

/**
 * useTranslation Hook
 * Custom hook to access translation function in components
 * 
 * @throws {Error} If used outside of TranslationProvider
 * @returns {Object} Object containing the translation function
 * @returns {Function} returns.t - Translation function
 */
export function useTranslation() {
  const context = useContext(TranslationContext);
  
  if (!context) {
    throw new Error('useTranslation must be used within TranslationProvider');
  }
  
  return context;
}

export default TranslationContext;
