import "./global.css";
import "./utils/early-error-suppression";
import "./utils/console-override";
import "./utils/error-monitor";

import * as React from "react";
import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import BrowserLayout from "@/components/BrowserLayout";
import MetaSearchPage from "@/pages/MetaSearchPage";
import NotFound from "./pages/NotFound";
import ErrorBoundary from "@/components/ErrorBoundary";
import { initializeBrowserCompatibility } from "@/utils/browser-security";
import { initializeErrorHandling } from "@/utils/error-handler";

const queryClient = new QueryClient();

// Initialize browser compatibility checks and error handling
initializeBrowserCompatibility();
initializeErrorHandling();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<BrowserLayout />} />
            <Route path="/home" element={<Navigate to="/" replace />} />
            <Route path="/search" element={<MetaSearchPage onNavigate={(url) => window.location.href = url} />} />
            <Route path="/incognito" element={<BrowserLayout />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

createRoot(document.getElementById("root")!).render(<App />);
