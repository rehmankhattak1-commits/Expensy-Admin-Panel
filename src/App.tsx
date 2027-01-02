/**
 * Xamate Admin Panel – Super Admin & Merchant
 * Built with React, Tailwind CSS, Lucide Icons, and Recharts
 * Applied High Density Design Theme
 */

import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MoneyExchangeProvider } from './context/MoneyExchangeContext';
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
import { ContactUsInbox } from './components/superadmin/ContactUsInbox';
import { SaleItemsManager } from './components/superadmin/SaleItemsManager';
import { PushNotificationsManager } from './components/superadmin/PushNotificationsManager';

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

// Tour Operator Views
import { TourPackagesManager } from './components/tour/TourPackagesManager';
import { TourBookingsManager } from './components/tour/TourBookingsManager';

// Money Exchange Views
import { MoneyExchangeManager } from './components/moneyexchange/MoneyExchangeManager';

const MainContent: React.FC = () => {
  const { isAuthenticated, role, activeNav } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('sidebar_collapsed', String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileMenuOpen]);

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
      case 'sale-items':
        return <SaleItemsManager mode="super_admin" />;
      case 'tour-packages':
        return <TourPackagesManager mode="super_admin" />;
      case 'tour-bookings':
        return <TourBookingsManager mode="super_admin" />;
      case 'money-exchange':
        return <MoneyExchangeManager mode="super_admin" />;
      case 'subscriptions':
        return <SubscriptionsManager />;
      case 'payments':
        return <PaymentsAndDues />;
      case 'contact-us':
        return <ContactUsInbox />;
      case 'push-notifications':
        return <PushNotificationsManager />;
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
      case 'sale-items':
        return <SaleItemsManager mode="merchant" />;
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

  const renderTourOperatorView = () => {
    switch (activeNav) {
      case 'tour-bookings':
        return <TourBookingsManager mode="tour_operator" />;
      case 'tour-packages':
      default:
        return <TourPackagesManager mode="tour_operator" />;
    }
  };

  const renderMoneyExchangeView = () => {
    return <MoneyExchangeManager mode="money_exchange" />;
  };

  const renderActiveView = () => {
    if (role === 'super_admin') return renderSuperAdminView();
    if (role === 'tour_operator') return renderTourOperatorView();
    if (role === 'money_exchange') return renderMoneyExchangeView();
    return renderMerchantView();
  };

  return (
    <div className="flex h-[100dvh] w-full bg-[#F6F8FB] font-sans overflow-hidden text-slate-900">
      {/* Left Sidebar (Collapsible on desktop, Drawer on mobile) */}
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
      />

      {/* Main App Container */}
      <main className="flex-1 flex flex-col min-w-0 h-[100dvh] overflow-hidden">
        {/* Top Header */}
        <Header onOpenMobileMenu={() => setIsMobileMenuOpen(true)} />

        {/* Scrollable Main Content Viewport */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col overscroll-contain">
          <div className="p-3 sm:p-6 lg:p-7 pb-10 sm:pb-8 space-y-5 sm:space-y-6 flex-1 min-w-0">
            {renderActiveView()}
          </div>

          {/* Clean Minimal Footer (scrolls naturally so bottom buttons stay unobstructed on mobile) */}
          <footer className="py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-slate-200/80 flex items-center px-4 sm:px-6 lg:px-7 text-xs font-medium text-slate-500 justify-between flex-shrink-0 mt-auto">
            <span className="truncate">© 2026 Xamate. All rights reserved.</span>
            <span className="hidden sm:inline text-slate-400">Admin, Merchant, Tour & Exchange Portal</span>
          </footer>
        </div>
      </main>

      <ToastNotifications />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MoneyExchangeProvider>
        <MainContent />
      </MoneyExchangeProvider>
    </AppProvider>
  );
}
