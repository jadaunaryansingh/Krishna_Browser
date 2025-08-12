/**
 * Comprehensive console override system
 * This provides more aggressive error suppression
 */

// Store original console methods
const originalConsole = {
  error: console.error,
  warn: console.warn,
  log: console.log,
  info: console.info,
  debug: console.debug,
};

// Patterns to suppress
const suppressedPatterns = [
  'Download the React DevTools',
  'Failed to decode downloaded font',
  'OTS parsing error: invalid sfntVersion',
  'Cannot find menu item with id translate-page',
  'Cannot find menu item with id save-page',
  'Unrecognized feature: \'speaker-selection\'',
  'content-all.js',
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
  return suppressedPatterns.some(pattern => message.includes(pattern));
}

// Override console methods
console.error = function(...args: any[]) {
  const message = args.join(' ');
  if (shouldSuppress(message)) {
    // Suppress the error
    return;
  }
  originalConsole.error.apply(console, args);
};

console.warn = function(...args: any[]) {
  const message = args.join(' ');
  if (shouldSuppress(message)) {
    // Suppress the warning
    return;
  }
  originalConsole.warn.apply(console, args);
};

console.log = function(...args: any[]) {
  const message = args.join(' ');
  if (shouldSuppress(message)) {
    // Suppress the log
    return;
  }
  originalConsole.log.apply(console, args);
};

console.info = function(...args: any[]) {
  const message = args.join(' ');
  if (shouldSuppress(message)) {
    // Suppress the info
    return;
  }
  originalConsole.info.apply(console, args);
};

console.debug = function(...args: any[]) {
  const message = args.join(' ');
  if (shouldSuppress(message)) {
    // Suppress the debug
    return;
  }
  originalConsole.debug.apply(console, args);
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

// Mock browser extension APIs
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

// Export for potential use elsewhere
export const consoleOverride = {
  originalConsole,
  shouldSuppress,
  suppressedPatterns,
};
