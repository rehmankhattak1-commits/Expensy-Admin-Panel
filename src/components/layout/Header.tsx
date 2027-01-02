import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useMoneyExchange } from '../../context/MoneyExchangeContext';
import {
  Store,
  ShieldCheck,
  UserCheck,
  Bell,
  RotateCcw,
  ChevronDown,
  Sparkles,
  Check,
  LogOut,
  Menu
} from 'lucide-react';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const {
    role,
    setRole,
    merchants,
    activeMerchantId,
    setActiveMerchantId,
    activeMerchant,
    activeTourOperator,
    notifications,
    markNotificationAsRead,
    resetToDemoData,
    activeNav,
    logout,
    currentUser
  } = useApp();
  const { activeExchange, activeExchangeBranches, selectedBranchId } = useMoneyExchange();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showMerchantPicker, setShowMerchantPicker] = useState(false);

  const unreadNotifs = notifications.filter(
    n => !n.read && (n.roleTarget === role || (role === 'merchant' && n.merchantId === activeMerchantId))
  );

  const navTitles: Record<string, string> = {
    dashboard: 'Platform Overview',
    'add-merchant': 'Onboard New Merchant',
    merchants: 'Merchants Directory',
    subscriptions: 'Subscription Management',
    payments: 'Billing & Dues Ledger',
    'contact-us': 'Contact Us Inbox',
    'push-notifications': 'Push Notifications',
    reports: 'Analytics & Reports',
    settings: 'System Configuration',
    stores: 'Store Entities',
    branches: 'Branch Locations',
    flyers: 'Promotional Flyers',
    categories: 'Shopping Categories',
    'app-banners': 'App Banner',
    offers: 'App Banner',
    'sale-items': 'Sale Items',
    'tour-packages': 'Tour Packages',
    'tour-bookings': 'Tour Bookings',
    'money-exchange': 'Money Exchange',
    coupons: 'Promo Coupons',
    subscription: 'My Subscription',
    profile: 'Business Profile',
  };

  const selectedBranchName =
    role === 'money_exchange' && selectedBranchId !== 'all'
      ? activeExchangeBranches.find(b => b.id === selectedBranchId)?.name
      : undefined;
  const currentTitle = selectedBranchName
    ? `Money Exchange • ${selectedBranchName}`
    : navTitles[activeNav] || 'Xamate Control Center';

  return (
    <header className="h-14 sm:h-16 bg-white border-b border-slate-200 flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 md:px-8 flex-shrink-0 z-30">
      {/* Mobile Menu Trigger, Title & Mode Badge */}
      <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1">
        <button
          id="btn-open-mobile-sidebar"
          onClick={onOpenMobileMenu}
          className="p-2 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors lg:hidden flex-shrink-0 cursor-pointer"
          aria-label="Open navigation menu"
          title="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm sm:text-lg font-bold text-slate-900 tracking-tight truncate">
          {currentTitle}
        </h1>
        {role === 'merchant' && currentUser?.role === 'super_admin' && (
          <button
            id="btn-header-switch-admin"
            onClick={() => setRole('super_admin')}
            className="hidden md:flex px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 border border-amber-400 rounded-lg text-[10px] font-black uppercase tracking-wider items-center gap-1.5 shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] flex-shrink-0 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Switch Back to Super Admin
          </button>
        )}
      </div>

      {/* Header Center/Right Tools */}
      <div className="flex items-center gap-1.5 sm:gap-3 md:gap-5 flex-shrink-0">
        {/* Role Toggle Switch Pill - Only accessible for Super Admin users */}
        {role === 'super_admin' && (
          <div className="bg-slate-100 p-0.5 rounded-lg flex items-center border border-slate-200 flex-shrink-0">
            <button
              id="role-btn-superadmin"
              onClick={() => setRole('super_admin')}
              title="Admin View"
              aria-label="Admin View"
              className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                role === 'super_admin'
                  ? 'bg-[#1E62EC] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden sm:inline">Admin</span>
            </button>
            <button
              id="role-btn-merchant"
              onClick={() => setRole('merchant')}
              title="Merchant View"
              aria-label="Merchant View"
              className={`px-2 sm:px-2.5 py-1 rounded-md text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                role === 'merchant'
                  ? 'bg-[#1E62EC] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 flex-shrink-0" />
              <span className="hidden sm:inline">Merchant</span>
            </button>
          </div>
        )}

        {/* Merchant Picker (For Merchant role) */}
        {role === 'merchant' && (
          <div className="relative hidden md:block">
            <button
              id="merchant-selector-trigger"
              onClick={() => setShowMerchantPicker(!showMerchantPicker)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-semibold text-indigo-900 hover:bg-indigo-100/80 transition-colors"
            >
              <Store className="w-3.5 h-3.5 text-indigo-600" />
              <span className="max-w-[130px] truncate">
                {activeMerchant?.businessName || 'Select Merchant'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-indigo-600" />
            </button>

            {showMerchantPicker && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-1 z-50 animate-in fade-in">
                <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  Switch Active Store Account
                </div>
                <div className="py-1 max-h-56 overflow-y-auto space-y-0.5">
                  {merchants.map(m => (
                    <button
                      key={m.id}
                      id={`merchant-opt-${m.id}`}
                      onClick={() => {
                        setActiveMerchantId(m.id);
                        setShowMerchantPicker(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                        m.id === activeMerchantId
                          ? 'bg-indigo-50 text-indigo-900 font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div className="truncate">
                        <div>{m.businessName}</div>
                        <div className="text-[10px] text-slate-400">{m.ownerName}</div>
                      </div>
                      {m.id === activeMerchantId && <Check className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Notifications Bell */}
        <div className="relative">
          <button
            id="notif-bell-btn"
            onClick={() => setShowNotifs(!showNotifs)}
            className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {showNotifs && (
            <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[62px] sm:top-auto sm:mt-2 w-auto sm:w-80 bg-white rounded-xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in max-h-[70dvh] flex flex-col">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <h4 className="text-xs font-bold text-slate-900">Notifications</h4>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold">
                  {unreadNotifs.length} new
                </span>
              </div>
              <div className="mt-2 space-y-2 max-h-64 overflow-y-auto">
                {unreadNotifs.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No new notifications</p>
                ) : (
                  unreadNotifs.map(n => (
                    <div
                      key={n.id}
                      onClick={() => markNotificationAsRead(n.id)}
                      className="p-2 rounded-lg bg-slate-50 hover:bg-indigo-50/50 border border-slate-100 transition-colors cursor-pointer text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{n.title}</span>
                        <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                      </div>
                      <p className="text-slate-600 mt-1 text-[11px]">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Reset Demo Data Button */}
        {role !== 'tour_operator' && role !== 'money_exchange' && (
          <button
            id="btn-reset-demo"
            onClick={() => {
              if (window.confirm('Reset all Xamate data to original state?')) {
                resetToDemoData();
              }
            }}
            className="hidden sm:inline-flex p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer"
            title="Reset Demo Data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        )}

        {/* User Profile Avatar Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 pl-1.5 sm:pl-3 border-l border-slate-200">
          <div className="text-right hidden md:block">
            <p className="text-xs font-bold text-slate-900 leading-none">
              {role === 'super_admin'
                ? 'Alex Thorne'
                : role === 'tour_operator'
                  ? activeTourOperator?.contactName || activeTourOperator?.operatorName || 'Tour Operator'
                  : role === 'money_exchange'
                    ? activeExchange?.contactPerson || activeExchange?.name || 'Money Exchange'
                    : activeMerchant?.ownerName || 'Store Owner'}
            </p>
            <p className="text-[9px] text-purple-600 mt-1 uppercase tracking-wider font-extrabold">
              {role === 'super_admin'
                ? 'SUPER ADMINISTRATOR'
                : role === 'tour_operator'
                  ? activeTourOperator?.operatorName || 'Tour Operator'
                  : role === 'money_exchange'
                    ? activeExchange?.name || 'Money Exchange'
                    : activeMerchant?.businessName || 'Merchant'}
            </p>
          </div>
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-[11px] sm:text-xs shadow-xs border border-purple-700 flex-shrink-0">
            {role === 'super_admin'
              ? 'AT'
              : role === 'tour_operator'
                ? (activeTourOperator?.operatorName || 'TO').substring(0, 2).toUpperCase()
                : role === 'money_exchange'
                  ? (activeExchange?.name || 'ME').substring(0, 2).toUpperCase()
                  : activeMerchant?.ownerName?.substring(0, 2).toUpperCase() || 'M'}
          </div>

          {/* Sign Out Button */}
          <button
            id="btn-header-signout"
            onClick={logout}
            className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold transition-colors border border-rose-200/80 shadow-2xs sm:ml-1 cursor-pointer"
            title="Sign Out of Session"
          >
            <LogOut className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
