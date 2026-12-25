/**
 * Expensy Admin Panel – Super Admin & Merchant
 * Built with React, Tailwind CSS, Lucide Icons, and Recharts
 * Applied High Density Design Theme
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { ToastNotifications } from './components/common/ToastNotifications';
import { LoginPage } from './components/auth/LoginPage';

// Super Admin Views
import { SuperAdminDashboard } from './components/superadmin/SuperAdminDashboard';
import { AddMerchantView } from './components/superadmin/AddMerchantView';
import { MerchantsList } from './components/superadmin/MerchantsList';
import { AppBannersManager } from './components/superadmin/AppBannersManager';
import { SubscriptionsManager } from './components/superadmin/SubscriptionsManager';
import { PaymentsAndDues } from './components/superadmin/PaymentsAndDues';
import { SuperAdminReports } from './components/superadmin/SuperAdminReports';
import { SuperAdminSettings } from './components/superadmin/SuperAdminSettings';

// Merchant Views
import { MerchantDashboard } from './components/merchant/MerchantDashboard';
import { StoresManager } from './components/merchant/StoresManager';
import { BranchesManager } from './components/merchant/BranchesManager';
import { FlyersManager } from './components/merchant/FlyersManager';
import { CategoriesManager } from './components/merchant/CategoriesManager';
import { OfferBannersManager } from './components/merchant/OfferBannersManager';
import { CouponsManager } from './components/merchant/CouponsManager';
import { MerchantSubscriptionView } from './components/merchant/MerchantSubscriptionView';
import { MerchantPaymentsView } from './components/merchant/MerchantPaymentsView';
import { MerchantProfile } from './components/merchant/MerchantProfile';
import { MerchantSettings } from './components/merchant/MerchantSettings';

const MainContent: React.FC = () => {
  const { isAuthenticated, role, activeNav } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage />
        <ToastNotifications />
      </>
    );
  }

  const renderSuperAdminView = () => {
    switch (activeNav) {
      case 'dashboard':
        return <SuperAdminDashboard />;
      case 'add-merchant':
        return <AddMerchantView />;
      case 'merchants':
        return <MerchantsList />;
      case 'categories':
        return <CategoriesManager />;
      case 'app-banners':
      case 'offers':
        return <AppBannersManager />;
      case 'subscriptions':
        return <SubscriptionsManager />;
      case 'payments':
        return <PaymentsAndDues />;
      case 'reports':
        return <SuperAdminReports />;
      case 'settings':
        return <SuperAdminSettings />;
      default:
        return <SuperAdminDashboard />;
    }
  };

  const renderMerchantView = () => {
    switch (activeNav) {
      case 'dashboard':
        return <MerchantDashboard />;
      case 'stores':
        return <StoresManager />;
      case 'branches':
        return <BranchesManager />;
      case 'flyers':
        return <FlyersManager />;
      case 'coupons':
        return <CouponsManager />;
      case 'subscription':
        return <MerchantSubscriptionView />;
      case 'payments':
        return <MerchantPaymentsView />;
      case 'profile':
        return <MerchantProfile />;
      case 'settings':
        return <MerchantSettings />;
      default:
        return <MerchantDashboard />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans overflow-hidden" style={{ backgroundColor: '#F8FAFC' }}>
      {/* High Density Left Sidebar */}
      <Sidebar />

      {/* Main App Container */}
      <main className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* High Density Header */}
        <Header />

        {/* Scrollable Main Content Viewport */}
        <div className="p-4 md:p-6 space-y-6 flex-1 overflow-y-auto min-h-0">
          {role === 'super_admin' ? renderSuperAdminView() : renderMerchantView()}
        </div>

        {/* High Density Footer Status Bar */}
        <footer className="h-8 bg-slate-100 border-t border-slate-200 flex items-center px-6 text-[10px] font-semibold text-slate-500 justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
              Core Engine: Operational
            </span>
            <span className="hidden sm:inline">Server Latency: 14ms</span>
          </div>
          <div>
            <span>© 2026 Expensy Platform Solutions v2.4.0-stable</span>
          </div>
        </footer>
      </main>

      <ToastNotifications />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
