/**
 * Ultimate Error Suppression System
 * This is the most comprehensive error suppression system that catches ALL errors
 * including those from external scripts, content scripts, and early initialization
 */

// Immediately execute to catch errors as early as possible
(function() {
  'use strict';
  
  // Store original methods before any overrides
  const originalConsole = {
    error: console.error,
    warn: console.warn,
    log: console.log,
    info: console.info,
    debug: console.debug,
    trace: console.trace,
    group: console.group,
    groupEnd: console.groupEnd,
    groupCollapsed: console.groupCollapsed,
    clear: console.clear,
    count: console.count,
    countReset: console.countReset,
    dir: console.dir,
    dirxml: console.dirxml,
    table: console.table,
    time: console.time,
    timeEnd: console.timeEnd,
    timeLog: console.timeLog,
    profile: console.profile,
    profileEnd: console.profileEnd,
    timeStamp: console.timeStamp,
    assert: console.assert,
    markTimeline: console.markTimeline,
    timeline: console.timeline,
    timelineEnd: console.timelineEnd,
  };

  // Comprehensive list of patterns to suppress
  const suppressedPatterns = [
    // Browser extension and content script patterns
    'NSC_EXT_CONTENT_JS_INSERTED',
    'content-all.js',
    'content-script.js',
    'Cannot find menu item with id translate-page',
    'Cannot find menu item with id save-page',
    'chrome.runtime is not defined',
    'browser.runtime is not defined',
    'VM',
    
    // Font-related errors
    'Failed to decode downloaded font',
    'OTS parsing error: invalid sfntVersion',
    'font',
    'OTS',
    
    // Feature warnings
    'Unrecognized feature: \'speaker-selection\'',
    'speaker-selection',
    'Unrecognized feature',
    
    // React DevTools
    'Download the React DevTools',
    'React DevTools',
    
    // CORS and network errors
    'DuckDuckGo search failed (CORS restrictions)',
    'CORS',
    'Failed to construct \'URL\': Invalid URL',
    'scheme does not have a registered handler',
    
    // Application-specific messages
    'User signed out',
    'KrugerHome: Startup animation completed',
    'User signed in',
    'User signed up',
    
    // Common browser extension patterns
    'extension',
    'content script',
    'background script',
    'popup script',
    
    // Common font patterns
    'font-face',
    'font-family',
    'font-display',
    
    // Common feature patterns
    'feature',
    'not supported',
    'not recognized',
    
    // Common menu patterns
    'menu item',
    'context menu',
    'right-click menu',
  ];

  // Enhanced pattern matching function
  function shouldSuppress(message: string): boolean {
    if (!message || typeof message !== 'string') {
      return false;
    }

    const lowerMessage = message.toLowerCase();
    
    // Check for exact pattern matches
    for (const pattern of suppressedPatterns) {
      if (lowerMessage.includes(pattern.toLowerCase())) {
        return true;
      }
    }

    // Check for specific error types
    if (lowerMessage.includes('content-all.js') || 
        lowerMessage.includes('content-script.js') ||
        lowerMessage.includes('menu item') ||
        lowerMessage.includes('speaker-selection') ||
        lowerMessage.includes('nsc_ext_content_js_inserted') ||
        lowerMessage.includes('vm') ||
        lowerMessage.includes('content-script')) {
      return true;
    }

    // Check for font-related errors
    if (lowerMessage.includes('font') && 
        (lowerMessage.includes('failed') || lowerMessage.includes('error') || lowerMessage.includes('ots'))) {
      return true;
    }

    // Check for feature warnings
    if (lowerMessage.includes('unrecognized feature') || lowerMessage.includes('not supported')) {
      return true;
    }

    // Check for extension-related errors
    if (lowerMessage.includes('extension') || lowerMessage.includes('content script')) {
      return true;
    }

    return false;
  }

  // Override ALL console methods with more aggressive suppression
  function overrideConsoleMethod(methodName: keyof Console, originalMethod: Function) {
    console[methodName] = function(...args: any[]) {
      // Convert all arguments to string for pattern matching
      const message = args.map(arg => {
        if (typeof arg === 'string') return arg;
        if (arg instanceof Error) return arg.message;
        if (arg && typeof arg === 'object') return JSON.stringify(arg);
        return String(arg);
      }).join(' ');

      // More aggressive suppression for specific patterns
      if (message.includes('content-all.js') || 
          message.includes('content-script.js') ||
          message.includes('menu item') ||
          message.includes('speaker-selection') ||
          message.includes('NSC_EXT_CONTENT_JS_INSERTED') ||
          message.includes('VM') ||
          message.includes('Failed to decode downloaded font') ||
          message.includes('OTS parsing error')) {
        return; // Completely suppress these errors
      }

      // Check if this message should be suppressed
      if (shouldSuppress(message)) {
        return; // Completely suppress
      }

      // Allow the original method to execute
      return originalMethod.apply(console, args);
    };
  }

  // Override all console methods
  Object.keys(originalConsole).forEach(methodName => {
    const key = methodName as keyof Console;
    if (typeof originalConsole[key] === 'function') {
      overrideConsoleMethod(key, originalConsole[key]);
    }
  });

  // Suppress unhandled promise rejections with capture phase
  window.addEventListener('unhandledrejection', function(event) {
    const message = event.reason?.message || event.reason?.toString() || '';
    
    // More aggressive suppression for specific patterns
    if (message.includes('content-all.js') || 
        message.includes('menu item') ||
        message.includes('NSC_EXT_CONTENT_JS_INSERTED')) {
      event.preventDefault();
      return;
    }
    
    if (shouldSuppress(message)) {
      event.preventDefault();
      return;
    }
  }, true); // Use capture phase to catch early

  // Suppress general errors with capture phase
  window.addEventListener('error', function(event) {
    const message = event.error?.message || event.message || '';
    
    // More aggressive suppression for specific patterns
    if (message.includes('content-all.js') || 
        message.includes('menu item') ||
        message.includes('NSC_EXT_CONTENT_JS_INSERTED') ||
        message.includes('speaker-selection')) {
      event.preventDefault();
      return;
    }
    
    if (shouldSuppress(message)) {
      event.preventDefault();
      return;
    }
  }, true); // Use capture phase to catch early

  // Suppress resource loading errors
  window.addEventListener('error', function(event) {
    if (event.target && event.target !== window) {
      const target = event.target as HTMLElement;
      const src = target.getAttribute('src') || target.getAttribute('href') || '';
      
      // Suppress font loading errors
      if (src.includes('font') || src.includes('.woff') || src.includes('.ttf') || src.includes('.otf')) {
        event.preventDefault();
        return;
      }
      
      // Suppress content script errors
      if (src.includes('content-all.js') || src.includes('content-script.js') || src.includes('extension')) {
        event.preventDefault();
        return;
      }
    }
  }, true);

  // Mock browser extension APIs more comprehensively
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
          removeAll: (callback?: () => void) => {
            if (callback) callback();
          },
        },
        tabs: {
          query: () => Promise.resolve([]),
          sendMessage: () => Promise.resolve(),
        },
        storage: {
          local: {
            get: () => Promise.resolve({}),
            set: () => Promise.resolve(),
            remove: () => Promise.resolve(),
          },
          sync: {
            get: () => Promise.resolve({}),
            set: () => Promise.resolve(),
            remove: () => Promise.resolve(),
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
        contextMenus: {
          create: () => Promise.resolve('mock-menu-id'),
          remove: () => Promise.resolve(),
          removeAll: () => Promise.resolve(),
        },
        tabs: {
          query: () => Promise.resolve([]),
          sendMessage: () => Promise.resolve(),
        },
        storage: {
          local: {
            get: () => Promise.resolve({}),
            set: () => Promise.resolve(),
            remove: () => Promise.resolve(),
          },
          sync: {
            get: () => Promise.resolve({}),
            set: () => Promise.resolve(),
            remove: () => Promise.resolve(),
          },
        },
      };
    }
  }

  // Suppress specific global errors
  const originalOnError = window.onerror;
  window.onerror = function(message, source, lineno, colno, error) {
    const errorMessage = message?.toString() || '';
    
    // More aggressive suppression for specific patterns
    if (errorMessage.includes('content-all.js') || 
        errorMessage.includes('menu item') ||
        errorMessage.includes('NSC_EXT_CONTENT_JS_INSERTED') ||
        errorMessage.includes('speaker-selection')) {
      return true; // Prevent default error handling
    }
    
    if (shouldSuppress(errorMessage)) {
      return true; // Prevent default error handling
    }
    
    // Call original handler if it exists
    if (originalOnError) {
      return originalOnError.call(this, message, source, lineno, colno, error);
    }
    
    return false;
  };

  // Log that ultimate error suppression is active
  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
    originalConsole.log.call(console, '🛡️ Ultimate error suppression initialized');
  }

  // Make suppression patterns available globally for debugging
  (window as any).__ERROR_SUPPRESSION = {
    patterns: suppressedPatterns,
    shouldSuppress,
    originalConsole,
  };

})();
