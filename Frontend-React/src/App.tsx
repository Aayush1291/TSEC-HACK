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
import AgencyRequestForm from '@/components/dashboard/AgencyRequestForm';
import HospitalRequestForm from './components/dashboard/HospitalRequestForm';
import NeedAnOrgan from './components/dashboard/NeedAnOrgan';
import AddAnOrgan from './components/dashboard/AddAnOrgan';
import ViewOffersPage from './components/dashboard/ViewOffers';

const queryClient = new QueryClient();

const AppContent = () => {
  const { isAuthenticated, user } = useApp();

  // Helper to get the dashboard component based on role
  const getDashboardComponent = (role) => {
    switch (role) {
      case 'donor':
        return <DonorDashboard />;
      case 'hospital':
        return <HospitalDashboard />;
      case 'bloodbank':
        return <BloodBankDashboard />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Navigate to="/login" replace />;
    }
  };

  // If authenticated, show dashboard layout with navbar and role-based routes
  if (isAuthenticated && user?.role) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <Routes>
          <Route path="/" element={getDashboardComponent(user.role)} />
          
          <Route path="/campaigns" element={<CampaignsPage />} />
          {user.role === 'hospital' && (
            <>
              <Route path="/hospital/addorgan" element={<AddAnOrgan />} />
              <Route path="/hospital/needanorgan" element={<NeedAnOrgan />} />
              <Route path="/hospital/view-offers" element={<ViewOffersPage />} />
            </>
          )}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    );
  }

  // If not authenticated, show public routes
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/index" element={<Index />} />
      <Route path="/request/agency" element={<AgencyRequestForm />} />
      <Route path="/request/hospital" element={<HospitalRequestForm />} />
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