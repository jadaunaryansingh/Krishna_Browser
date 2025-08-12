/**
 * Error handling status reporting utilities
 */

interface ErrorStatus {
  totalErrors: number;
  handledErrors: number;
  suppressedErrors: number;
  errorTypes: {
    contentScript: number;
    protocolHandler: number;
    fontLoading: number;
    featureSupport: number;
    cors: number;
    urlConstruction: number;
    react: number;
  };
  lastError?: {
    message: string;
    timestamp: Date;
    type: string;
  };
}

class ErrorStatusTracker {
  private status: ErrorStatus = {
    totalErrors: 0,
    handledErrors: 0,
    suppressedErrors: 0,
    errorTypes: {
      contentScript: 0,
      protocolHandler: 0,
      fontLoading: 0,
      featureSupport: 0,
      cors: 0,
      urlConstruction: 0,
      react: 0,
    },
  };

  recordError(message: string, type: string, handled: boolean = false, suppressed: boolean = false) {
    this.status.totalErrors++;
    
    if (handled) {
      this.status.handledErrors++;
    }
    
    if (suppressed) {
      this.status.suppressedErrors++;
    }

    // Categorize error type
    if (message.includes('Cannot find menu item') || message.includes('content-all.js')) {
      this.status.errorTypes.contentScript++;
    } else if (message.includes('kruger://') || message.includes('scheme does not have a registered handler')) {
      this.status.errorTypes.protocolHandler++;
    } else if (message.includes('Failed to decode downloaded font') || message.includes('OTS parsing error')) {
      this.status.errorTypes.fontLoading++;
    } else if (message.includes('Unrecognized feature: \'speaker-selection\'')) {
      this.status.errorTypes.featureSupport++;
    } else if (message.includes('CORS restrictions')) {
      this.status.errorTypes.cors++;
    } else if (message.includes('Failed to construct \'URL\': Invalid URL')) {
      this.status.errorTypes.urlConstruction++;
    } else if (message.includes('React') || message.includes('setValueForProperty')) {
      this.status.errorTypes.react++;
    }

    this.status.lastError = {
      message,
      timestamp: new Date(),
      type,
    };
  }

  getStatus(): ErrorStatus {
    return { ...this.status };
  }

  reset() {
    this.status = {
      totalErrors: 0,
      handledErrors: 0,
      suppressedErrors: 0,
      errorTypes: {
        contentScript: 0,
        protocolHandler: 0,
        fontLoading: 0,
        featureSupport: 0,
        cors: 0,
        urlConstruction: 0,
        react: 0,
      },
    };
  }

  printStatus() {
    const status = this.getStatus();
    console.group('🔍 Error Handling Status Report');
    console.log(`Total Errors: ${status.totalErrors}`);
    console.log(`Handled Errors: ${status.handledErrors}`);
    console.log(`Suppressed Errors: ${status.suppressedErrors}`);
    console.log(`Success Rate: ${status.totalErrors > 0 ? ((status.handledErrors + status.suppressedErrors) / status.totalErrors * 100).toFixed(1) : 0}%`);
    
    console.group('Error Types:');
    Object.entries(status.errorTypes).forEach(([type, count]) => {
      if (count > 0) {
        console.log(`${type}: ${count}`);
      }
    });
    console.groupEnd();
    
    if (status.lastError) {
      console.group('Last Error:');
      console.log(`Type: ${status.lastError.type}`);
      console.log(`Message: ${status.lastError.message}`);
      console.log(`Time: ${status.lastError.timestamp.toLocaleTimeString()}`);
      console.groupEnd();
    }
    
    console.groupEnd();
  }
}

// Global error status tracker
export const errorStatusTracker = new ErrorStatusTracker();

/**
 * Report error handling status
 */
export const reportErrorStatus = (): void => {
  errorStatusTracker.printStatus();
};

/**
 * Get current error handling status
 */
export const getErrorStatus = (): ErrorStatus => {
  return errorStatusTracker.getStatus();
};

/**
 * Reset error status tracking
 */
export const resetErrorStatus = (): void => {
  errorStatusTracker.reset();
};

// Auto-report status in development mode
if (process.env.NODE_ENV === 'development') {
  // Report status every 30 seconds
  setInterval(() => {
    const status = getErrorStatus();
    if (status.totalErrors > 0) {
      reportErrorStatus();
    }
  }, 30000);
  
  // Report status on page unload
  window.addEventListener('beforeunload', () => {
    const status = getErrorStatus();
    if (status.totalErrors > 0) {
      console.log('📊 Final Error Status:', status);
    }
  });
}
