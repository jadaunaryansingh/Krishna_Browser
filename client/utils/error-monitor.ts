/**
 * Comprehensive error monitoring system
 * This tracks all errors and provides detailed reporting
 */

interface ErrorEvent {
  type: 'error' | 'warning' | 'log' | 'unhandledrejection';
  message: string;
  timestamp: Date;
  stack?: string;
  source?: string;
}

class ErrorMonitor {
  private errors: ErrorEvent[] = [];
  private suppressedCount = 0;
  private allowedCount = 0;
  
  // Patterns that should be suppressed
  private suppressedPatterns = [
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
  
  constructor() {
    this.setupMonitoring();
  }
  
  private setupMonitoring() {
    // Monitor console.error
    const originalError = console.error;
    console.error = (...args: any[]) => {
      const message = args.join(' ');
      this.recordError('error', message, args);
      
      if (this.shouldSuppress(message)) {
        this.suppressedCount++;
        return; // Suppress
      }
      
      this.allowedCount++;
      originalError.apply(console, args);
    };
    
    // Monitor console.warn
    const originalWarn = console.warn;
    console.warn = (...args: any[]) => {
      const message = args.join(' ');
      this.recordError('warning', message, args);
      
      if (this.shouldSuppress(message)) {
        this.suppressedCount++;
        return; // Suppress
      }
      
      this.allowedCount++;
      originalWarn.apply(console, args);
    };
    
    // Monitor unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      const message = event.reason?.message || event.reason?.toString() || '';
      this.recordError('unhandledrejection', message, [event.reason]);
      
      if (this.shouldSuppress(message)) {
        this.suppressedCount++;
        event.preventDefault();
        return;
      }
      
      this.allowedCount++;
    });
    
    // Monitor general errors
    window.addEventListener('error', (event) => {
      const message = event.error?.message || event.message || '';
      this.recordError('error', message, [event.error]);
      
      if (this.shouldSuppress(message)) {
        this.suppressedCount++;
        event.preventDefault();
        return;
      }
      
      this.allowedCount++;
    });
  }
  
  private shouldSuppress(message: string): boolean {
    return this.suppressedPatterns.some(pattern => message.includes(pattern));
  }
  
  private recordError(type: ErrorEvent['type'], message: string, args: any[]) {
    const errorEvent: ErrorEvent = {
      type,
      message,
      timestamp: new Date(),
      source: this.getErrorSource(),
    };
    
    // Try to get stack trace
    try {
      const error = args.find(arg => arg instanceof Error);
      if (error) {
        errorEvent.stack = error.stack;
      }
    } catch (e) {
      // Ignore stack trace errors
    }
    
    this.errors.push(errorEvent);
    
    // Keep only last 100 errors
    if (this.errors.length > 100) {
      this.errors = this.errors.slice(-100);
    }
  }
  
  private getErrorSource(): string {
    try {
      const stack = new Error().stack;
      if (stack) {
        const lines = stack.split('\n');
        // Look for the first line that's not from our error monitoring code
        for (const line of lines) {
          if (line.includes('error-monitor') || line.includes('ErrorMonitor')) {
            continue;
          }
          if (line.includes('at ')) {
            return line.trim();
          }
        }
      }
    } catch (e) {
      // Ignore stack trace errors
    }
    return 'unknown';
  }
  
  getStats() {
    return {
      totalErrors: this.errors.length,
      suppressedCount: this.suppressedCount,
      allowedCount: this.allowedCount,
      suppressionRate: this.suppressedCount / (this.suppressedCount + this.allowedCount) * 100,
      recentErrors: this.errors.slice(-10),
    };
  }
  
  getErrorsByType() {
    const byType: Record<string, number> = {};
    this.errors.forEach(error => {
      byType[error.type] = (byType[error.type] || 0) + 1;
    });
    return byType;
  }
  
  getErrorsByPattern() {
    const byPattern: Record<string, number> = {};
    this.errors.forEach(error => {
      for (const pattern of this.suppressedPatterns) {
        if (error.message.includes(pattern)) {
          byPattern[pattern] = (byPattern[pattern] || 0) + 1;
          break;
        }
      }
    });
    return byPattern;
  }
  
  printReport() {
    const stats = this.getStats();
    const byType = this.getErrorsByType();
    const byPattern = this.getErrorsByPattern();
    
    console.group('🔍 Error Monitor Report');
    console.log(`Total Errors Tracked: ${stats.totalErrors}`);
    console.log(`Suppressed: ${stats.suppressedCount}`);
    console.log(`Allowed: ${stats.allowedCount}`);
    console.log(`Suppression Rate: ${stats.suppressionRate.toFixed(1)}%`);
    
    console.group('Errors by Type:');
    Object.entries(byType).forEach(([type, count]) => {
      console.log(`${type}: ${count}`);
    });
    console.groupEnd();
    
    console.group('Errors by Pattern:');
    Object.entries(byPattern).forEach(([pattern, count]) => {
      console.log(`${pattern}: ${count}`);
    });
    console.groupEnd();
    
    if (stats.recentErrors.length > 0) {
      console.group('Recent Errors:');
      stats.recentErrors.forEach((error, index) => {
        console.log(`${index + 1}. [${error.type}] ${error.message}`);
        if (error.source) {
          console.log(`   Source: ${error.source}`);
        }
      });
      console.groupEnd();
    }
    
    console.groupEnd();
  }
  
  clear() {
    this.errors = [];
    this.suppressedCount = 0;
    this.allowedCount = 0;
  }
}

// Create global error monitor instance
export const errorMonitor = new ErrorMonitor();

// Auto-report in development mode
if (process.env.NODE_ENV === 'development') {
  // Report every 30 seconds
  setInterval(() => {
    const stats = errorMonitor.getStats();
    if (stats.totalErrors > 0) {
      errorMonitor.printReport();
    }
  }, 30000);
  
  // Report on page unload
  window.addEventListener('beforeunload', () => {
    const stats = errorMonitor.getStats();
    if (stats.totalErrors > 0) {
      console.log('📊 Final Error Monitor Report:', stats);
    }
  });
  
  // Make error monitor available globally for debugging
  (window as any).errorMonitor = errorMonitor;
}
