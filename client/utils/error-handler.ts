import { handleContentScriptError } from './browser-security';
import { suppressReactWarnings } from './react-error-handler';
import { initializeContentScriptHandling, handleContentScriptError as handleContentScriptErrorDirect } from './content-script-handler';
import { errorStatusTracker } from './error-status';

/**
 * Global error handler to catch and handle specific errors gracefully
 */
export const setupGlobalErrorHandling = (): void => {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason;
    
    // Check if this is a known error type that we can handle gracefully
    if (isKnownError(error)) {
      event.preventDefault(); // Prevent the error from appearing in console
      handleKnownError(error);
    }
  });

  // Handle general errors
  window.addEventListener('error', (event) => {
    const error = event.error;
    
    if (isKnownError(error)) {
      event.preventDefault();
      handleKnownError(error);
    }
  });

  // Handle console errors (for development)
  if (process.env.NODE_ENV === 'development') {
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const errorMessage = args.join(' ');
      
      if (isKnownErrorString(errorMessage)) {
        // Don't log known errors in development
        return;
      }
      
      originalConsoleError.apply(console, args);
    };
  }

  // Handle console warnings (for development)
  if (process.env.NODE_ENV === 'development') {
    const originalConsoleWarn = console.warn;
    console.warn = (...args) => {
      const warningMessage = args.join(' ');
      
      if (isKnownErrorString(warningMessage)) {
        // Don't log known warnings in development
        return;
      }
      
      originalConsoleWarn.apply(console, args);
    };
  }
};

/**
 * Check if an error is a known error type that we can handle gracefully
 */
const isKnownError = (error: any): boolean => {
  if (!error) return false;
  
  const message = error.message || error.toString();
  return isKnownErrorString(message);
};

/**
 * Check if an error message is a known error type
 */
const isKnownErrorString = (message: string): boolean => {
  const knownErrors = [
    'Cannot find menu item with id translate-page',
    'Cannot find menu item with id save-page',
    'Failed to launch \'kruger://search',
    'scheme does not have a registered handler',
    'Failed to decode downloaded font',
    'OTS parsing error: invalid sfntVersion',
    'Unrecognized feature: \'speaker-selection\'',
    'DuckDuckGo search failed (CORS restrictions)',
    'content-all.js',
    'Failed to construct \'URL\': Invalid URL',
  ];
  
  return knownErrors.some(knownError => message.includes(knownError));
};

/**
 * Handle known errors gracefully
 */
const handleKnownError = (error: any): void => {
  const message = error.message || error.toString();
  
  // Record error for tracking
  errorStatusTracker.recordError(message, 'known-error', true, true);
  
  // Handle content script errors
  if (message.includes('Cannot find menu item') || message.includes('content-all.js')) {
    if (handleContentScriptErrorDirect(error)) {
      return; // Error was handled by content script handler
    }
    handleContentScriptError(error, 'content-script-menu');
    return;
  }
  
  // Handle protocol handler errors
  if (message.includes('kruger://') || message.includes('scheme does not have a registered handler')) {
    // These are expected when the app is not running as a browser extension
    if (process.env.NODE_ENV === 'development') {
      console.log('Protocol handler error (expected in web context):', message);
    }
    return;
  }
  
  // Handle font loading errors
  if (message.includes('Failed to decode downloaded font') || message.includes('OTS parsing error')) {
    if (process.env.NODE_ENV === 'development') {
      console.log('Font loading error (using fallback fonts):', message);
    }
    return;
  }
  
  // Handle feature support errors
  if (message.includes('Unrecognized feature: \'speaker-selection\'')) {
    if (process.env.NODE_ENV === 'development') {
      console.log('Feature not supported (using fallback):', message);
    }
    return;
  }
  
  // Handle CORS errors
  if (message.includes('CORS restrictions')) {
    if (process.env.NODE_ENV === 'development') {
      console.log('CORS error (expected for certain APIs):', message);
    }
    return;
  }
  
  // Handle URL construction errors
  if (message.includes('Failed to construct \'URL\': Invalid URL')) {
    if (process.env.NODE_ENV === 'development') {
      console.log('URL construction error (handled gracefully):', message);
    }
    return;
  }
};

/**
 * Suppress specific console warnings in development
 */
export const setupConsoleFiltering = (): void => {
  if (process.env.NODE_ENV === 'development') {
    const originalWarn = console.warn;
    console.warn = (...args) => {
      const message = args.join(' ');
      
      // Suppress specific warnings
      const suppressedWarnings = [
        'Download the React DevTools',
        'DuckDuckGo search failed (CORS restrictions)',
        'Unrecognized feature: \'speaker-selection\'',
        'Failed to decode downloaded font',
        'OTS parsing error: invalid sfntVersion',
        'content-all.js',
        'Cannot find menu item with id translate-page',
        'Cannot find menu item with id save-page',
      ];
      
      if (suppressedWarnings.some(warning => message.includes(warning))) {
        return;
      }
      
      originalWarn.apply(console, args);
    };
  }
};

/**
 * Initialize all error handling
 */
export const initializeErrorHandling = (): void => {
  setupGlobalErrorHandling();
  setupConsoleFiltering();
  suppressReactWarnings();
  initializeContentScriptHandling();
};
