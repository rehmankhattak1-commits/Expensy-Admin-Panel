import React from 'react';
import { useApp } from '../../context/AppContext';
import { XamateLogo } from '../common/XamateLogo';
import {
  LayoutDashboard,
  UserPlus,
  Users,
  CreditCard,
  Receipt,
  BarChart3,
  Settings,
  Store,
  GitBranch,
  FileText,
  Tags,
  Image as ImageIcon,
  Ticket,
  User,
  ShieldAlert,
  Sparkles,
  LogOut,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Inbox,
  Zap,
  Compass,
  CalendarCheck,
  Bell,
  ArrowLeftRight,
  MapPin
} from 'lucide-react';
import { useMoneyExchange } from '../../context/MoneyExchangeContext';

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  onToggleCollapse
}) => {
  const { role, activeNav, setActiveNav, activeMerchant, activeTourOperator, logout, currentUser, setRole, concernReports, tourOperators, tourBookings } = useApp();
  const {
    pendingExchangesCount,
    activeExchange,
    activeExchangeBranches,
    selectedBranchId,
    setSelectedBranchId,
    requestedWorkspaceTab,
    requestWorkspaceTab,
  } = useMoneyExchange();

  const openContactCount = (concernReports || []).filter(
    (r: any) =>
      (r.category === 'Contact Us' || String(r.id).startsWith('contact_')) &&
      r.status !== 'Resolved' &&
      r.status !== 'Closed'
  ).length;

  const pendingTourOperatorsCount = (tourOperators || []).filter(op => op.approvalStatus === 'pending').length;
  const pendingTourBookingsCount = (tourBookings || []).filter(b => {
    if (b.status !== 'pending') return false;
    if (role === 'super_admin') return true;
    if (role === 'tour_operator' && activeTourOperator) {
      return (
        b.operatorId === activeTourOperator.id ||
        (b.operatorName || '').trim().toLowerCase() === activeTourOperator.operatorName.trim().toLowerCase()
      );
    }
    return false;
  }).length;

  const superAdminNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add-merchant', label: 'Add Merchant', icon: UserPlus },
    { id: 'merchants', label: 'Merchants', icon: Users },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'app-banners', label: 'App Banner', icon: ImageIcon },
    { id: 'sale-items', label: 'Sale Items', icon: Zap },
    { id: 'tour-packages', label: 'Tour Packages', icon: Compass },
    { id: 'tour-bookings', label: 'Bookings', icon: CalendarCheck },
    { id: 'money-exchange', label: 'Money Exchange', icon: ArrowLeftRight },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'payments', label: 'Payments & Dues', icon: Receipt },
    { id: 'contact-us', label: 'Contact Us Inbox', icon: Inbox },
    { id: 'push-notifications', label: 'Push Notifications', icon: Bell },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const merchantNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'stores', label: 'Stores', icon: Store },
    { id: 'branches', label: 'Branches', icon: GitBranch },
    { id: 'flyers', label: 'Flyers', icon: FileText },
    { id: 'sale-items', label: 'Sale Items', icon: Zap },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'payments', label: 'Payments', icon: Receipt },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const tourOperatorNav = [
    { id: 'tour-packages', label: 'Tour Packages', icon: Compass },
    { id: 'tour-bookings', label: 'Bookings', icon: CalendarCheck },
  ];

  const moneyExchangeNav = [
    { id: 'money-exchange', label: 'Money Exchange', icon: ArrowLeftRight },
  ];

  const currentNavItems =
    role === 'super_admin'
      ? superAdminNav
      : role === 'tour_operator'
        ? tourOperatorNav
        : role === 'money_exchange'
          ? moneyExchangeNav
          : merchantNav;

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] lg:hidden transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 max-w-[82vw] h-[100dvh] flex flex-col text-white select-none border-r border-slate-800 transform transition-transform duration-200 ease-in-out lg:static lg:max-w-none lg:translate-x-0 lg:z-auto lg:flex-shrink-0 lg:transition-[width] ${
          isMobileOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        } ${isCollapsed ? 'lg:w-[76px]' : 'lg:w-64'}`}
        style={{ backgroundColor: '#0C152B' }}
      >
        {/* Sidebar Header Brand & Collapse/Close Controls */}
        <div className={`p-4 flex items-center border-b border-slate-800 gap-2 ${isCollapsed ? 'lg:flex-col lg:justify-center lg:px-2 lg:gap-2.5' : 'justify-between'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <XamateLogo className="w-8 h-8 flex-shrink-0" />
            <span className={`font-bold text-lg tracking-tight text-white truncate ${isCollapsed ? 'lg:hidden' : ''}`}>
              Xamate
            </span>
          </div>

          {/* Mobile Close Button */}
          <button
            id="btn-close-mobile-sidebar"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors lg:hidden cursor-pointer flex-shrink-0"
            aria-label="Close navigation menu"
            title="Close menu"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Desktop Collapse/Expand Button */}
          <button
            id="btn-toggle-sidebar-collapse"
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex-shrink-0"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        </div>

        {/* Role / Merchant Context Card */}
        <div className={`px-3 pt-3 pb-1 ${isCollapsed ? 'lg:px-2' : ''}`}>
          <div
            className={`p-2.5 rounded-lg bg-black/15 border border-white/20 flex items-center gap-2.5 ${isCollapsed ? 'lg:justify-center lg:p-2' : ''}`}
            title={
              role === 'super_admin'
                ? 'Super Admin Mode'
                : role === 'tour_operator'
                  ? activeTourOperator?.operatorName || 'Tour Operator'
                  : role === 'money_exchange'
                    ? activeExchange?.name || 'Money Exchange'
                    : activeMerchant?.businessName || 'Store Panel'
            }
          >
            <div className="p-1.5 rounded-md bg-white/20 text-white flex-shrink-0">
              {role === 'super_admin' ? (
                <ShieldAlert className="w-4 h-4 text-white" />
              ) : role === 'tour_operator' ? (
                <Compass className="w-4 h-4 text-white" />
              ) : role === 'money_exchange' ? (
                <ArrowLeftRight className="w-4 h-4 text-white" />
              ) : (
                <Store className="w-4 h-4 text-white" />
              )}
            </div>
            <div className={`truncate min-w-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
              <span className="text-[11px] font-medium text-blue-200/90 block leading-tight">
                {role === 'super_admin'
                  ? 'System Portal'
                  : role === 'tour_operator'
                    ? 'Tour Operator'
                    : role === 'money_exchange'
                      ? 'Money Exchange'
                      : 'Merchant Store'}
              </span>
              <span className="text-xs font-semibold text-white truncate block mt-0.5">
                {role === 'super_admin'
                  ? 'Super Admin'
                  : role === 'tour_operator'
                    ? activeTourOperator?.operatorName || 'Tour Panel'
                    : role === 'money_exchange'
                      ? activeExchange?.name || 'Exchange Portal'
                      : activeMerchant?.businessName || 'Store Panel'}
              </span>
            </div>
          </div>
        </div>

        {/* Switch Back to Super Admin (Only for Super Admin who switched to Merchant view) */}
        {role === 'merchant' && currentUser?.role === 'super_admin' && (
          <div className={`px-3 pt-1 pb-1 ${isCollapsed ? 'lg:px-2' : ''}`}>
            <button
              id="btn-switch-to-admin"
              onClick={() => {
                setRole('super_admin');
                onCloseMobile();
              }}
              title="Switch Back to Super Admin"
              className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 border border-amber-400 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
              <span className={`truncate ${isCollapsed ? 'lg:hidden' : ''}`}>Switch Back to Super Admin</span>
            </button>
          </div>
        )}

        {/* Navigation Section */}
        <nav className={`flex-1 py-3 px-3 space-y-1 overflow-y-auto ${isCollapsed ? 'lg:px-2' : ''}`}>
          <div className={`text-[11px] font-medium text-slate-400 px-3 py-1.5 ${isCollapsed ? 'lg:hidden' : ''}`}>
            {role === 'super_admin'
              ? 'Menu'
              : role === 'tour_operator'
                ? 'Tour Menu'
                : role === 'money_exchange'
                  ? 'Exchange Menu'
                  : 'Store Menu'}
          </div>
          {currentNavItems.map(item => {
            const Icon = item.icon;
            const isActive =
              role === 'money_exchange'
                ? activeNav === item.id && requestedWorkspaceTab !== 'analytics'
                : activeNav === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => {
                  setActiveNav(item.id);
                  if (role === 'money_exchange' && item.id === 'money-exchange') {
                    requestWorkspaceTab('profile');
                  }
                  onCloseMobile();
                }}
                title={item.label}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors text-left cursor-pointer ${
                  isCollapsed ? 'lg:justify-center lg:px-2' : ''
                } ${
                  isActive
                    ? 'bg-[#2563EB] text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className={`truncate flex-1 ${isCollapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                {item.id === 'contact-us' && openContactCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 shrink-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
                    {openContactCount}
                  </span>
                )}
                {item.id === 'tour-packages' && role === 'super_admin' && pendingTourOperatorsCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 shrink-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
                    {pendingTourOperatorsCount}
                  </span>
                )}
                {item.id === 'tour-bookings' && pendingTourBookingsCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-400 text-slate-950 shrink-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
                    {pendingTourBookingsCount}
                  </span>
                )}
                {item.id === 'money-exchange' && role === 'super_admin' && pendingExchangesCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 shrink-0 ${isCollapsed ? 'lg:hidden' : ''}`}>
                    {pendingExchangesCount}
                  </span>
                )}
              </button>
            );
          })}

          {/* Money Exchange Quick Analytics & Branch Switcher */}
          {role === 'money_exchange' && (
            <div className="pt-2 space-y-1">
              <button
                id="nav-item-mex-analytics"
                type="button"
                onClick={() => {
                  setActiveNav('money-exchange');
                  requestWorkspaceTab('analytics');
                  onCloseMobile();
                }}
                title="Visitor Analytics"
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors text-left cursor-pointer ${
                  isCollapsed ? 'lg:justify-center lg:px-2' : ''
                } ${
                  requestedWorkspaceTab === 'analytics'
                    ? 'bg-[#2563EB] text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <BarChart3
                  className={`w-[18px] h-[18px] flex-shrink-0 ${
                    requestedWorkspaceTab === 'analytics' ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span className={`truncate flex-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
                  Visitor Analytics
                </span>
              </button>

              <div className={`pt-4 pb-1 px-3 flex items-center justify-between ${isCollapsed ? 'lg:hidden' : ''}`}>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Branches ({activeExchangeBranches.length})
                </span>
              </div>

              {/* All Branches Item */}
              <button
                id="sidebar-branch-all"
                type="button"
                onClick={() => {
                  setSelectedBranchId('all');
                  setActiveNav('money-exchange');
                  onCloseMobile();
                }}
                title="All Branches"
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors text-left cursor-pointer ${
                  isCollapsed ? 'lg:justify-center lg:px-2' : ''
                } ${
                  selectedBranchId === 'all'
                    ? 'bg-white/15 text-white font-bold border border-white/15'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                }`}
              >
                <GitBranch className="w-4 h-4 flex-shrink-0 text-blue-300" />
                <span className={`truncate flex-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
                  All Branches
                </span>
              </button>

              {/* Individual Branch Items */}
              {activeExchangeBranches.length === 0 ? (
                <p className={`px-3 py-1.5 text-[11px] text-slate-500 ${isCollapsed ? 'lg:hidden' : ''}`}>
                  No branches added yet
                </p>
              ) : (
                activeExchangeBranches.map(b => {
                  const isBranchActive = selectedBranchId === b.id;
                  return (
                    <button
                      key={b.id}
                      id={`sidebar-branch-${b.id}`}
                      type="button"
                      onClick={() => {
                        setSelectedBranchId(b.id);
                        setActiveNav('money-exchange');
                        onCloseMobile();
                      }}
                      title={`${b.name} (${b.type})`}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-colors text-left cursor-pointer ${
                        isCollapsed ? 'lg:justify-center lg:px-2' : ''
                      } ${
                        isBranchActive
                          ? 'bg-[#1FA36B]/25 text-white font-bold border border-[#1FA36B]/50'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
                      }`}
                    >
                      <MapPin
                        className={`w-3.5 h-3.5 flex-shrink-0 ${
                          isBranchActive ? 'text-emerald-300' : 'text-slate-400'
                        }`}
                      />
                      <div className={`min-w-0 flex-1 ${isCollapsed ? 'lg:hidden' : ''}`}>
                        <span className="block truncate">{b.name}</span>
                        <span className="block text-[10px] text-slate-400 leading-tight truncate">
                          {b.type}
                        </span>
                      </div>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          b.enabled ? 'bg-emerald-400' : 'bg-slate-500'
                        } ${isCollapsed ? 'lg:hidden' : ''}`}
                        title={b.enabled ? 'Enabled' : 'Disabled'}
                      />
                    </button>
                  );
                })
              )}
            </div>
          )}
        </nav>

        {/* Quota / Status Card & Sign Out Footer */}
        <div className={`p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-slate-800 mt-auto space-y-3 flex-shrink-0 ${isCollapsed ? 'lg:p-2' : ''}`}>
          {role !== 'tour_operator' && role !== 'money_exchange' && (
            <div className={`bg-black/15 rounded-lg p-3 text-xs border border-slate-800 ${isCollapsed ? 'lg:hidden' : ''}`}>
              <p className="text-slate-200 font-semibold mb-1">
                {role === 'super_admin' ? 'System Capacity' : 'Subscription Quota'}
              </p>
              <div className="w-full bg-black/20 rounded-full h-1.5 mb-1.5 overflow-hidden">
                <div
                  className="bg-emerald-300 h-1.5 rounded-full transition-all"
                  style={{ width: role === 'super_admin' ? '28%' : '85%' }}
                ></div>
              </div>
              <p className="text-[10px] opacity-90 text-right text-slate-300 font-mono">
                {role === 'super_admin' ? '28% Server Load' : '85% Quota Used'}
              </p>
            </div>
          )}

          {/* Sidebar Sign Out Button */}
          <button
            id="btn-sidebar-signout"
            onClick={() => {
              onCloseMobile();
              logout();
            }}
            title="Sign Out"
            className={`w-full py-2.5 px-3 rounded-xl bg-white/5 hover:bg-rose-600 hover:text-white text-slate-300 border border-slate-800 text-sm font-medium transition-all flex items-center justify-center gap-2 cursor-pointer ${
              isCollapsed ? 'lg:px-2' : ''
            }`}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span className={isCollapsed ? 'lg:hidden' : ''}>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
