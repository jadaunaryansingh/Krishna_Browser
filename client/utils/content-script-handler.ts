/**
 * Content Script Handler for Browser Extension Compatibility
 * Provides proper context menu management and error handling
 */

// Track registered menu items with creation status
const registeredMenuItems = new Set();
const menuCreationPromises = new Map();

// Check if we're in a content script context
export function isContentScriptContext(): boolean {
  return typeof window !== 'undefined' && 
         (window.location.protocol === 'chrome-extension:' || 
          window.location.protocol === 'moz-extension:' ||
          typeof chrome !== 'undefined' ||
          typeof browser !== 'undefined');
}

// Safe translation menu handler
function safeTranslateMenuHandler() {
  const translateMenuId = 'translate-page';
  
  // Check if translate menu exists
  if (!registeredMenuItems.has(translateMenuId)) {
    console.warn('Translate menu not found, creating it now...');
    
    // Create the translate menu
    const menuProperties = {
      id: translateMenuId,
      title: 'Translate this page',
      contexts: ['page']
    };
    
    try {
      if (typeof chrome !== 'undefined' && chrome.contextMenus) {
        chrome.contextMenus.create(menuProperties, () => {
          if (chrome.runtime.lastError) {
            console.warn('Failed to create translate menu:', chrome.runtime.lastError.message);
          } else {
            registeredMenuItems.add(translateMenuId);
            console.log('Translate menu created successfully');
          }
        });
      } else if (typeof browser !== 'undefined' && browser.contextMenus) {
        browser.contextMenus.create(menuProperties).then(() => {
          registeredMenuItems.add(translateMenuId);
          console.log('Translate menu created successfully');
        }).catch((error) => {
          console.warn('Failed to create translate menu:', error);
        });
      } else {
        // Mock implementation
        registeredMenuItems.add(translateMenuId);
        console.log('Translate menu created (mock)');
      }
    } catch (error) {
      console.warn('Error creating translate menu:', error);
    }
  }
}

// Safe menu creation with tracking
function safeCreateMenu(properties: any, callback?: () => void): string | Promise<string> {
  const id = properties.id || `menu-${Date.now()}`;
  
  // Track that we're creating this menu
  menuCreationPromises.set(id, true);
  
  try {
    if (typeof chrome !== 'undefined' && chrome.contextMenus) {
      const result = chrome.contextMenus.create(properties, () => {
        registeredMenuItems.add(id);
        menuCreationPromises.delete(id);
        if (callback) callback();
      });
      return result || id;
    } else if (typeof browser !== 'undefined' && browser.contextMenus) {
      return browser.contextMenus.create(properties).then((result) => {
        registeredMenuItems.add(id);
        menuCreationPromises.delete(id);
        return result || id;
      });
    } else {
      // Mock implementation
      registeredMenuItems.add(id);
      menuCreationPromises.delete(id);
      if (callback) callback();
      return id;
    }
  } catch (error) {
    console.warn(`Failed to create menu item "${id}":`, error);
    menuCreationPromises.delete(id);
    if (callback) callback();
    return id;
  }
}

// Safe menu update with existence checking
function safeUpdateMenu(id: string, properties: any, callback?: () => void): void | Promise<void> {
  // Special handling for translate-page menu
  if (id === 'translate-page') {
    safeTranslateMenuHandler();
  }
  
  // Check if menu exists or is being created
  if (!registeredMenuItems.has(id) && !menuCreationPromises.has(id)) {
    console.warn(`Menu item "${id}" not found. Creating it first.`);
    // Create the menu first, then update it
    safeCreateMenu({ id, ...properties }, () => {
      if (callback) callback();
    });
    return;
  }
  
  try {
    if (typeof chrome !== 'undefined' && chrome.contextMenus) {
      chrome.contextMenus.update(id, properties, callback);
    } else if (typeof browser !== 'undefined' && browser.contextMenus) {
      return browser.contextMenus.update(id, properties).then(() => {
        if (callback) callback();
      });
    } else {
      // Mock implementation
      if (callback) callback();
    }
  } catch (error) {
    console.warn(`Failed to update menu item "${id}":`, error);
    if (callback) callback();
  }
}

// Safe menu removal with existence checking
function safeRemoveMenu(id: string, callback?: () => void): void | Promise<void> {
  if (!registeredMenuItems.has(id)) {
    console.warn(`Menu item "${id}" not found. Skipping removal.`);
    if (callback) callback();
    return;
  }
  
  try {
    if (typeof chrome !== 'undefined' && chrome.contextMenus) {
      chrome.contextMenus.remove(id, () => {
        registeredMenuItems.delete(id);
        if (callback) callback();
      });
    } else if (typeof browser !== 'undefined' && browser.contextMenus) {
      return browser.contextMenus.remove(id).then(() => {
        registeredMenuItems.delete(id);
        if (callback) callback();
      });
    } else {
      // Mock implementation
      registeredMenuItems.delete(id);
      if (callback) callback();
    }
  } catch (error) {
    console.warn(`Failed to remove menu item "${id}":`, error);
    registeredMenuItems.delete(id);
    if (callback) callback();
  }
}

// Suppress content script errors
export function suppressContentScriptErrors(): void {
  // Mock chrome API if not available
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
        create: safeCreateMenu,
        update: safeUpdateMenu,
        remove: safeRemoveMenu,
        removeAll: (callback?: () => void) => {
          registeredMenuItems.clear();
          menuCreationPromises.clear();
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

  // Mock browser API if not available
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
        create: safeCreateMenu,
        update: safeUpdateMenu,
        remove: safeRemoveMenu,
        removeAll: () => {
          registeredMenuItems.clear();
          menuCreationPromises.clear();
          return Promise.resolve();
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
}

// Handle specific content script error patterns
export function handleContentScriptError(error: Error): boolean {
  const errorMessage = error.message.toLowerCase();
  
  // Check for menu item errors
  if (errorMessage.includes('cannot find menu item') || 
      errorMessage.includes('menu item with id')) {
    console.warn('Content script menu item error suppressed:', error.message);
    return true; // Error handled
  }
  
  // Check for other content script errors
  if (errorMessage.includes('content script') || 
      errorMessage.includes('extension') ||
      errorMessage.includes('chrome.runtime') ||
      errorMessage.includes('browser.runtime')) {
    console.warn('Content script error suppressed:', error.message);
    return true; // Error handled
  }
  
  return false; // Error not handled
}

// Initialize content script handling
export function initializeContentScriptHandling(): void {
  // Always suppress content script errors, regardless of context
  suppressContentScriptErrors();
  
  // Initialize translate menu
  safeTranslateMenuHandler();
  
  // Suppress NSC_EXT_CONTENT_JS_INSERTED message specifically
  const originalLog = console.log;
  console.log = function(...args: any[]) {
    const message = args.join(' ');
    if (message.includes('NSC_EXT_CONTENT_JS_INSERTED')) {
      return; // Completely suppress this message
    }
    originalLog.apply(console, args);
  };
  
  if (typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production') {
    console.log('🔧 Content script handling initialized');
  }
}
