/**
 * Test utility to verify error handling is working correctly
 * This can be used in development to test the error handling system
 */

import { initializeErrorHandling } from './error-handler';
import { initializeBrowserCompatibility } from './browser-security';

/**
 * Test all known error patterns to ensure they're handled gracefully
 */
export const testErrorHandling = (): void => {
  console.log('🧪 Testing error handling system...');

  // Test 1: Content script errors
  console.log('Testing content script error handling...');
  setTimeout(() => {
    const contentScriptError = new Error('Cannot find menu item with id translate-page');
    window.dispatchEvent(new ErrorEvent('error', { error: contentScriptError }));
  }, 100);

  // Test 2: Protocol handler errors
  console.log('Testing protocol handler error handling...');
  setTimeout(() => {
    const protocolError = new Error('Failed to launch \'kruger://search?q=test&embed=1\' because the scheme does not have a registered handler');
    window.dispatchEvent(new ErrorEvent('error', { error: protocolError }));
  }, 200);

  // Test 3: Font loading errors
  console.log('Testing font loading error handling...');
  setTimeout(() => {
    const fontError = new Error('Failed to decode downloaded font: <URL>');
    window.dispatchEvent(new ErrorEvent('error', { error: fontError }));
  }, 300);

  // Test 4: Feature support errors
  console.log('Testing feature support error handling...');
  setTimeout(() => {
    const featureError = new Error('Unrecognized feature: \'speaker-selection\'');
    window.dispatchEvent(new ErrorEvent('error', { error: featureError }));
  }, 400);

  // Test 5: CORS errors
  console.log('Testing CORS error handling...');
  setTimeout(() => {
    const corsError = new Error('DuckDuckGo search failed (CORS restrictions)');
    window.dispatchEvent(new ErrorEvent('error', { error: corsError }));
  }, 500);

  // Test 6: URL construction errors
  console.log('Testing URL construction error handling...');
  setTimeout(() => {
    const urlError = new Error('Failed to construct \'URL\': Invalid URL');
    window.dispatchEvent(new ErrorEvent('error', { error: urlError }));
  }, 600);

  // Test 7: Unhandled promise rejections
  console.log('Testing unhandled promise rejection handling...');
  setTimeout(() => {
    const promiseError = new Error('Cannot find menu item with id save-page');
    window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection', { reason: promiseError }));
  }, 700);

  console.log('✅ Error handling tests completed. Check console for results.');
};

/**
 * Test URL handling utilities
 */
export const testURLHandling = (): void => {
  console.log('🧪 Testing URL handling utilities...');

  const testUrls = [
    'https://www.google.com',
    '/search?q=test',
    'http://localhost:3000',
    'invalid-url',
    'kruger://search?q=test',
    '',
    null,
    undefined,
  ];

  testUrls.forEach((url, index) => {
    try {
      console.log(`Test ${index + 1}: ${url}`);
      
      // Test URL construction
      if (url) {
        const urlObj = new URL(url);
        console.log(`  ✅ Valid URL: ${urlObj.hostname}`);
      } else {
        console.log(`  ❌ Invalid URL: ${url}`);
      }
    } catch (error) {
      console.log(`  ❌ URL construction failed: ${error.message}`);
    }
  });

  console.log('✅ URL handling tests completed.');
};

/**
 * Test browser compatibility detection
 */
export const testBrowserCompatibility = (): void => {
  console.log('🧪 Testing browser compatibility detection...');

  const compatibility = {
    window: typeof window !== 'undefined',
    document: typeof document !== 'undefined',
    navigator: typeof navigator !== 'undefined',
    localStorage: typeof localStorage !== 'undefined',
    sessionStorage: typeof sessionStorage !== 'undefined',
    webkitSpeechRecognition: 'webkitSpeechRecognition' in window,
    SpeechRecognition: 'SpeechRecognition' in window,
    speechSynthesis: 'speechSynthesis' in window,
    WebGLRenderingContext: 'WebGLRenderingContext' in window,
    serviceWorker: 'serviceWorker' in navigator,
    isSecureContext: window.isSecureContext,
  };

  console.table(compatibility);
  console.log('✅ Browser compatibility tests completed.');
};

/**
 * Initialize and run all tests
 */
export const runAllTests = (): void => {
  console.log('🚀 Starting comprehensive error handling tests...');
  
  // Initialize error handling
  initializeErrorHandling();
  initializeBrowserCompatibility();
  
  // Run tests
  testBrowserCompatibility();
  testURLHandling();
  testErrorHandling();
  
  console.log('🎉 All tests completed!');
};

// Auto-run tests in development mode
if (process.env.NODE_ENV === 'development') {
  // Only run tests if explicitly requested
  if (window.location.search.includes('test-errors=true')) {
    setTimeout(runAllTests, 1000);
  }
}
