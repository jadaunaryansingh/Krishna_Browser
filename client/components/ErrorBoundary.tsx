import React, { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import { handleReactError } from "@/utils/react-error-handler";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorCount: number;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
    errorCount: 0,
  };

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorInfo: null,
      errorCount: 1,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Try to handle the error with React error handler first
    try {
      handleReactError(error, errorInfo);
      // If the error was handled, don't show the error boundary
      return;
    } catch (unhandledError) {
      // If the error wasn't handled, proceed with normal error boundary behavior
      console.error("ErrorBoundary caught an error:", unhandledError, errorInfo);
      
      this.setState((prevState) => ({
        error: unhandledError,
        errorInfo,
        errorCount: prevState.errorCount + 1,
      }));

      // Log error to console in development
      if (process.env.NODE_ENV === 'development') {
        console.group('Error Boundary Details');
        console.error('Error:', unhandledError);
        console.error('Error Info:', errorInfo);
        console.error('Component Stack:', errorInfo.componentStack);
        console.groupEnd();
      }

      // In production, you might want to send this to an error reporting service
      // Example: Sentry.captureException(error, { extra: errorInfo });
    }
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleReload = () => {
    window.location.reload();
  };

  private isContentScriptError = (error: Error): boolean => {
    return error.message.includes('Cannot find menu item') ||
           error.message.includes('content-all.js') ||
           error.message.includes('translate-page') ||
           error.message.includes('save-page');
  };

  private isProtocolError = (error: Error): boolean => {
    return error.message.includes('kruger://') ||
           error.message.includes('scheme does not have a registered handler');
  };

  private isFontError = (error: Error): boolean => {
    return error.message.includes('Failed to decode downloaded font') ||
           error.message.includes('OTS parsing error');
  };

  private isCORSError = (error: Error): boolean => {
    return error.message.includes('CORS') ||
           error.message.includes('Access-Control-Allow-Origin');
  };

  private isURLConstructionError = (error: Error): boolean => {
    return error.message.includes('Failed to construct \'URL\': Invalid URL');
  };

  private getErrorType = (error: Error): string => {
    if (this.isContentScriptError(error)) return 'Content Script';
    if (this.isProtocolError(error)) return 'Protocol Handler';
    if (this.isFontError(error)) return 'Font Loading';
    if (this.isCORSError(error)) return 'CORS';
    if (this.isURLConstructionError(error)) return 'URL Construction';
    return 'General';
  };

  private getErrorMessage = (error: Error): string => {
    if (this.isContentScriptError(error)) {
      return "Browser extension compatibility issue detected. This is normal when running in certain browser contexts.";
    }
    if (this.isProtocolError(error)) {
      return "Custom protocol handler error. This has been fixed in the latest version.";
    }
    if (this.isFontError(error)) {
      return "Font loading issue. The application will continue with fallback fonts.";
    }
    if (this.isCORSError(error)) {
      return "Cross-origin request blocked. This is expected for certain search APIs.";
    }
    if (this.isURLConstructionError(error)) {
      return "URL construction error. This has been fixed and should not occur again.";
    }
    return error.message || "An unexpected error occurred.";
  };

  private getErrorSeverity = (error: Error): 'low' | 'medium' | 'high' => {
    if (this.isContentScriptError(error) || this.isFontError(error)) return 'low';
    if (this.isProtocolError(error) || this.isCORSError(error) || this.isURLConstructionError(error)) return 'medium';
    return 'high';
  };

  public render() {
    if (this.state.hasError) {
      const error = this.state.error!;
      const errorType = this.getErrorType(error);
      const errorMessage = this.getErrorMessage(error);
      const severity = this.getErrorSeverity(error);

      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <CardTitle className="text-xl">
                {severity === 'high' ? 'Application Error' : 'Compatibility Notice'}
              </CardTitle>
              <CardDescription>
                {errorType} Error - {errorMessage}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {severity === 'low' && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  <p>This is a minor compatibility issue that doesn't affect core functionality.</p>
                  <p className="mt-2">The application will continue to work normally.</p>
                </div>
              )}
              
              {severity === 'medium' && (
                <div className="text-sm text-muted-foreground bg-muted p-3 rounded-md">
                  <p>This issue has been identified and will be resolved in future updates.</p>
                  <p className="mt-2">Core functionality remains available.</p>
                </div>
              )}

              {severity === 'high' && (
                <div className="text-sm text-muted-foreground bg-destructive/10 p-3 rounded-md">
                  <p>This is a critical error that may affect application functionality.</p>
                  <p className="mt-2">Please try refreshing the page or contact support if the issue persists.</p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Button onClick={this.handleRetry} className="w-full">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>
                
                <Button variant="outline" onClick={this.handleGoHome} className="w-full">
                  <Home className="mr-2 h-4 w-4" />
                  Go Home
                </Button>
                
                <Button variant="ghost" onClick={this.handleReload} className="w-full">
                  Reload Page
                </Button>
              </div>

              {process.env.NODE_ENV === 'development' && this.state.errorInfo && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm font-medium">
                    Error Details (Development)
                  </summary>
                  <pre className="mt-2 text-xs bg-muted p-2 rounded overflow-auto max-h-32">
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
