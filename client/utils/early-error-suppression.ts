/**
 * Early error suppression - runs immediately when script loads
 * This catches errors that occur before the main error handling system is initialized
 */

// Immediately suppress console warnings and errors
(function() {
  'use strict';
  
  // Store original console methods
  const originalConsoleError = console.error;
  const originalConsoleWarn = console.warn;
  const originalConsoleLog = console.log;
  
  // Known error patterns to suppress
  const suppressedPatterns = [
    'Download the React DevTools',
    'Failed to decode downloaded font',
    'OTS parsing error: invalid sfntVersion',
    'Cannot find menu item with id translate-page',
    'Cannot find menu item with id save-page',
    'Unrecognized feature: \'speaker-selection\'',
    'content-all.js',
    'content-script.js',
    'VM',
    'DuckDuckGo search failed (CORS restrictions)',
    'Failed to construct \'URL\': Invalid URL',
    'chrome.runtime is not defined',
    'browser.runtime is not defined',
    'scheme does not have a registered handler',
    'NSC_EXT_CONTENT_JS_INSERTED',
    'User signed out',
    'KrugerHome: Startup animation completed',
  ];
  
  // Check if a message should be suppressed
  function shouldSuppress(message: string): boolean {
    // More comprehensive pattern matching
    return suppressedPatterns.some(pattern => {
      // Handle exact matches and partial matches
      if (message.includes(pattern)) {
        return true;
      }
      
      // Handle specific error patterns
      if (pattern === 'content-all.js' && message.includes('content-all.js')) {
        return true;
      }
      
      // Handle font-related errors
      if ((pattern === 'Failed to decode downloaded font' || pattern === 'OTS parsing error') && 
          (message.includes('font') || message.includes('OTS'))) {
        return true;
      }
      
      // Handle menu item errors
      if (pattern.includes('menu item') && message.includes('menu item')) {
        return true;
      }
      
      // Handle feature warnings
      if (pattern.includes('speaker-selection') && message.includes('speaker-selection')) {
        return true;
      }
      
      return false;
    });
  }
  
  // Override console.error
  console.error = function(...args: any[]) {
    const message = args.join(' ');
    if (shouldSuppress(message)) {
      // Suppress the error
      return;
    }
    originalConsoleError.apply(console, args);
  };
  
  // Override console.warn
  console.warn = function(...args: any[]) {
    const message = args.join(' ');
    if (shouldSuppress(message)) {
      // Suppress the warning
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
  
  // Override console.log to filter out some messages
  console.log = function(...args: any[]) {
    const message = args.join(' ');
    if (shouldSuppress(message)) {
      // Suppress the log
      return;
    }
    originalConsoleLog.apply(console, args);
  };
  
  // Suppress unhandled promise rejections
  window.addEventListener('unhandledrejection', function(event) {
    const message = event.reason?.message || event.reason?.toString() || '';
    if (shouldSuppress(message)) {
      event.preventDefault();
      return;
    }
  });
  
  // Suppress general errors
  window.addEventListener('error', function(event) {
    const message = event.error?.message || event.message || '';
    if (shouldSuppress(message)) {
      event.preventDefault();
      return;
    }
  });
  
  // Additional error suppression for specific patterns
  const originalError = console.error;
  console.error = function(...args) {
    const message = args.join(' ');
    
    // Suppress specific error patterns more aggressively
    if (message.includes('content-all.js') || 
        message.includes('menu item') ||
        message.includes('speaker-selection') ||
        message.includes('NSC_EXT_CONTENT_JS_INSERTED')) {
      return; // Completely suppress these errors
    }
    
    // Use the general suppression logic for other errors
    if (shouldSuppress(message)) {
      return;
    }
    
    originalError.apply(console, args);
  };
  
  // Mock browser extension APIs if they don't exist
  if (typeof window !== 'undefined') {
    // Mock chrome API
    if (typeof chrome === 'undefined') {
      (window as any).chrome = {
        runtime: {
          id: 'krugerx-web-app',
          sendMessage: () => Promise.resolve(),
          onMessage: {
            addListener: () => {},
            removeListener: () => {},
          },
        },
        contextMenus: {
          create: (properties: any, callback?: () => void) => {
            if (callback) callback();
            return 'mock-menu-id';
          },
          remove: (id: string, callback?: () => void) => {
            if (callback) callback();
          },
        },
      };
    }
    
    // Mock browser API
    if (typeof browser === 'undefined') {
      (window as any).browser = {
        runtime: {
          id: 'krugerx-web-app',
          sendMessage: () => Promise.resolve(),
          onMessage: {
            addListener: () => {},
            removeListener: () => {},
          },
        },
      };
    }
  }
  
  // Log that early error suppression is active
  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
    originalConsoleLog.call(console, '🔧 Early error suppression initialized');
  }
})();
