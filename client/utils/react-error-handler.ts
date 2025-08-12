/**
 * React-specific error handling utilities
 */

import { handleContentScriptError } from './browser-security';

/**
 * Handle React-specific errors that occur during rendering
 */
export const handleReactError = (error: Error, errorInfo?: any): void => {
  const message = error.message || error.toString();
  
  // Check if this is a known error type
  if (isKnownReactError(message)) {
    // Suppress known React errors
    if (process.env.NODE_ENV === 'development') {
      console.log('React error (suppressed):', message);
    }
    return;
  }
  
  // Handle content script errors that might occur during React rendering
  if (message.includes('Cannot find menu item') || message.includes('content-all.js')) {
    handleContentScriptError(error, 'react-content-script');
    return;
  }
  
  // Handle feature support errors in React components
  if (message.includes('Unrecognized feature: \'speaker-selection\'')) {
    if (process.env.NODE_ENV === 'development') {
      console.log('React feature support error (suppressed):', message);
    }
    return;
  }
  
  // For unknown errors, let them propagate to the error boundary
  throw error;
};

/**
 * Check if an error is a known React error type
 */
const isKnownReactError = (message: string): boolean => {
  const knownReactErrors = [
    'Cannot find menu item with id translate-page',
    'Cannot find menu item with id save-page',
    'Unrecognized feature: \'speaker-selection\'',
    'content-all.js',
    'Failed to decode downloaded font',
    'OTS parsing error: invalid sfntVersion',
  ];
  
  return knownReactErrors.some(knownError => message.includes(knownError));
};

/**
 * Enhanced error boundary handler for React components
 */
export const createReactErrorHandler = () => {
  return {
    handleError: handleReactError,
    isKnownError: isKnownReactError,
  };
};

/**
 * Suppress React development warnings
 */
export const suppressReactWarnings = (): void => {
  if (process.env.NODE_ENV === 'development') {
    const originalConsoleWarn = console.warn;
    console.warn = (...args) => {
      const message = args.join(' ');
      
      // Suppress React DevTools warning
      if (message.includes('Download the React DevTools')) {
        return;
      }
      
      // Suppress feature support warnings
      if (message.includes('Unrecognized feature: \'speaker-selection\'')) {
        return;
      }
      
      // Suppress other known React warnings
      if (message.includes('content-all.js')) {
        return;
      }
      
      originalConsoleWarn.apply(console, args);
    };
  }
};
