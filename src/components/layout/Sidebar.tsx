import React from 'react';
import { useApp } from '../../context/AppContext';
import { ExpensyLogo } from '../common/ExpensyLogo';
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
  LogOut
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { role, activeNav, setActiveNav, activeMerchant, logout, currentUser, setRole } = useApp();

  const superAdminNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add-merchant', label: 'Add Merchant', icon: UserPlus },
    { id: 'merchants', label: 'Merchants', icon: Users },
    { id: 'categories', label: 'Categories', icon: Tags },
    { id: 'app-banners', label: 'App Banner', icon: ImageIcon },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'payments', label: 'Payments & Dues', icon: Receipt },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const merchantNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'stores', label: 'Stores', icon: Store },
    { id: 'branches', label: 'Branches', icon: GitBranch },
    { id: 'flyers', label: 'Flyers', icon: FileText },
    { id: 'coupons', label: 'Coupons', icon: Ticket },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'payments', label: 'Payments', icon: Receipt },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const currentNavItems = role === 'super_admin' ? superAdminNav : merchantNav;

  return (
    <aside
      className="w-60 flex-shrink-0 flex flex-col text-white select-none border-r border-slate-800"
      style={{ backgroundColor: '#0C152B' }}
    >
      {/* Sidebar Header Brand */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-800">
        <ExpensyLogo className="w-8 h-8" />
        <span className="font-bold text-xl tracking-tight text-white">AI Marketplace</span>
      </div>

      {/* Role / Merchant Context Card */}
      <div className="px-3 pt-3 pb-1">
        <div className="p-2.5 rounded-lg bg-black/15 border border-white/20 flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-white/20 text-white">
            {role === 'super_admin' ? <ShieldAlert className="w-4 h-4 text-white" /> : <Store className="w-4 h-4 text-white" />}
          </div>
          <div className="truncate">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-100 block leading-tight">
              {role === 'super_admin' ? 'System Portal' : 'Merchant Store'}
            </span>
            <span className="text-xs font-bold text-white truncate block">
              {role === 'super_admin' ? 'Super Admin Mode' : activeMerchant?.businessName || 'Store Panel'}
            </span>
          </div>
        </div>
      </div>

      {/* Switch Back to Super Admin (Only for Super Admin who switched to Merchant view) */}
      {role === 'merchant' && currentUser?.role === 'super_admin' && (
        <div className="px-3 pt-1 pb-1">
          <button
            id="btn-switch-to-admin"
            onClick={() => setRole('super_admin')}
            className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 border border-amber-400 rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-2 shadow-xs hover:scale-[1.02] active:scale-[0.98]"
          >
            <ShieldAlert className="w-4 h-4" />
            Switch Back to Super Admin
          </button>
        </div>
      )}

      {/* Navigation Section */}
      <nav className="flex-1 py-2 px-3 space-y-1 overflow-y-auto">
        <div className="text-[10px] font-bold text-blue-100 uppercase px-3 py-1.5 tracking-wider">
          {role === 'super_admin' ? 'Super Admin Menu' : 'Store Navigation'}
        </div>
        {currentNavItems.map(item => {
          const Icon = item.icon;
          const isActive = activeNav === item.id;
          return (
            <button
              key={item.id}
              id={`nav-item-${item.id}`}
              onClick={() => setActiveNav(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs transition-colors text-left ${
                isActive
                  ? 'bg-[#1E62EC] text-white font-bold shadow-xs border border-blue-500'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white font-medium'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-blue-100'}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Quota / Status Card & Sign Out Footer */}
      <div className="p-4 border-t border-slate-800 mt-auto space-y-3">
        <div className="bg-black/15 rounded-lg p-3 text-xs border border-slate-800">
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

        {/* Sidebar Sign Out Button */}
        <button
          id="btn-sidebar-signout"
          onClick={logout}
          className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-rose-600 hover:text-white text-slate-300 border border-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
