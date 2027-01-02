/**
 * Xamate Admin Panel – Super Admin & Merchant
 * Built with React, Tailwind CSS, Lucide Icons, and Recharts
 * Applied High Density Design Theme
 */

import React, { Suspense, useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { MoneyExchangeProvider } from './context/MoneyExchangeContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { ToastNotifications } from './components/common/ToastNotifications';
import { LoginPage } from './components/auth/LoginPage';

// Super Admin Views (lazy-loaded to minimize initial requests)
const SuperAdminDashboard = React.lazy(() => import('./components/superadmin/SuperAdminDashboard').then(m => ({ default: m.SuperAdminDashboard })));
const AddMerchantView = React.lazy(() => import('./components/superadmin/AddMerchantView').then(m => ({ default: m.AddMerchantView })));
const MerchantsList = React.lazy(() => import('./components/superadmin/MerchantsList').then(m => ({ default: m.MerchantsList })));
const AppBannersManager = React.lazy(() => import('./components/superadmin/AppBannersManager').then(m => ({ default: m.AppBannersManager })));
const SubscriptionsManager = React.lazy(() => import('./components/superadmin/SubscriptionsManager').then(m => ({ default: m.SubscriptionsManager })));
const PaymentsAndDues = React.lazy(() => import('./components/superadmin/PaymentsAndDues').then(m => ({ default: m.PaymentsAndDues })));
const SuperAdminReports = React.lazy(() => import('./components/superadmin/SuperAdminReports').then(m => ({ default: m.SuperAdminReports })));
const SuperAdminSettings = React.lazy(() => import('./components/superadmin/SuperAdminSettings').then(m => ({ default: m.SuperAdminSettings })));
const ContactUsInbox = React.lazy(() => import('./components/superadmin/ContactUsInbox').then(m => ({ default: m.ContactUsInbox })));
const SaleItemsManager = React.lazy(() => import('./components/superadmin/SaleItemsManager').then(m => ({ default: m.SaleItemsManager })));
const PushNotificationsManager = React.lazy(() => import('./components/superadmin/PushNotificationsManager').then(m => ({ default: m.PushNotificationsManager })));

// Merchant Views
const MerchantDashboard = React.lazy(() => import('./components/merchant/MerchantDashboard').then(m => ({ default: m.MerchantDashboard })));
const StoresManager = React.lazy(() => import('./components/merchant/StoresManager').then(m => ({ default: m.StoresManager })));
const BranchesManager = React.lazy(() => import('./components/merchant/BranchesManager').then(m => ({ default: m.BranchesManager })));
const FlyersManager = React.lazy(() => import('./components/merchant/FlyersManager').then(m => ({ default: m.FlyersManager })));
const CategoriesManager = React.lazy(() => import('./components/merchant/CategoriesManager').then(m => ({ default: m.CategoriesManager })));
const CouponsManager = React.lazy(() => import('./components/merchant/CouponsManager').then(m => ({ default: m.CouponsManager })));
const MerchantSubscriptionView = React.lazy(() => import('./components/merchant/MerchantSubscriptionView').then(m => ({ default: m.MerchantSubscriptionView })));
const MerchantPaymentsView = React.lazy(() => import('./components/merchant/MerchantPaymentsView').then(m => ({ default: m.MerchantPaymentsView })));
const MerchantProfile = React.lazy(() => import('./components/merchant/MerchantProfile').then(m => ({ default: m.MerchantProfile })));
const MerchantSettings = React.lazy(() => import('./components/merchant/MerchantSettings').then(m => ({ default: m.MerchantSettings })));

// Tour Operator Views
const TourPackagesManager = React.lazy(() => import('./components/tour/TourPackagesManager').then(m => ({ default: m.TourPackagesManager })));
const TourBookingsManager = React.lazy(() => import('./components/tour/TourBookingsManager').then(m => ({ default: m.TourBookingsManager })));

// Money Exchange Views
const MoneyExchangeManager = React.lazy(() => import('./components/moneyexchange/MoneyExchangeManager').then(m => ({ default: m.MoneyExchangeManager })));

const ViewFallback: React.FC = () => (
  <div className="flex items-center justify-center py-20">
    <div className="w-7 h-7 rounded-full border-2 border-[#1B3FA0] border-t-transparent animate-spin" />
  </div>
);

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
            <Suspense fallback={<ViewFallback />}>
              {renderActiveView()}
            </Suspense>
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
