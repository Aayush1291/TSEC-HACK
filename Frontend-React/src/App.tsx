import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { AppProvider, useApp } from "@/contexts/AppContext";
import Index from "./pages/Index";
import CampaignsPage from "./pages/CampaignsPage";
import LoginPage from "@/components/auth/LoginPage";
import DonorDashboard from "@/components/dashboard/DonorDashboard";
import HospitalDashboard from "@/components/dashboard/HospitalDashboard";
import BloodBankDashboard from "@/components/dashboard/BloodBankDashboard";
import AdminDashboard from "@/components/dashboard/AdminDashboard";
import Navbar from "@/components/layout/Navbar";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppContent = () => {
  const { isAuthenticated, user } = useApp();

  const getDashboardComponent = () => {
    if (!isAuthenticated || !user) return null;
    
    switch (user.role) {
      case 'donor':
        return <DonorDashboard />;
      case 'hospital':
        return <HospitalDashboard />;
      case 'bloodbank':
        return <BloodBankDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Navigate to="/login" />;
    }
  };

  // If authenticated, show dashboard layout with navbar
  if (isAuthenticated && user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <Routes>
          <Route path="/" element={getDashboardComponent()} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    );
  }

  // If not authenticated, show public routes
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;
