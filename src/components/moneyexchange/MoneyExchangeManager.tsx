import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  GitBranch,
  Globe,
  Mail,
  MapPin,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  User,
  XCircle,
} from 'lucide-react';
import { MoneyExchange } from '../../types';
import { useMoneyExchange } from '../../context/MoneyExchangeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import {
  EXCHANGE_CURRENCIES,
  QAR_PER_USD,
  formatDisplayTimestamp,
  getExchangeOpenStatus,
  isExchangeLiveEligible,
  isSafeExternalUrl,
  isSubscriptionExpired,
} from '../../utils/exchangeRates';
import { ExchangeWorkspace } from './ExchangeWorkspace';
import { ExchangeSubscriptionSettingsPanel } from './ExchangeSubscriptionPanel';

interface MoneyExchangeManagerProps {
  mode: 'super_admin' | 'money_exchange';
}

type AdminTab = 'exchanges' | 'subscription' | 'feed';
type ExchangeFilter = 'all' | 'pending' | 'approved' | 'disabled' | 'expired' | 'renewal';

export const MoneyExchangeManager: React.FC<MoneyExchangeManagerProps> = ({ mode }) => {
  const { addToast } = useApp();
  const {
    exchanges,
    branches,
    ratePosts,
    subscriptionSettings,
    publishedExchangeRates,
    exchangeRatesUpdatedAt,
    loading,
    syncing,
    activeExchange,
    pendingExchangesCount,
    syncFromSupabase,
    addExchange,
    deleteExchange,
    toggleExchangeEnabled,
    toggleExchangeVerified,
    approveExchange,
    rejectExchange,
    grantFreeTrial,
    markSubscriptionPaid,
    markSubscriptionUnpaid,
    setManualOverride,
  } = useMoneyExchange();

  const [adminTab, setAdminTab] = useState<AdminTab>('exchanges');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<ExchangeFilter>('all');
  const [managingExchangeId, setManagingExchangeId] = useState<string | null>(null);

  // Add Exchange Modal (Super Admin)
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addName, setAddName] = useState('');
  const [addCr, setAddCr] = useState('');
  const [addContact, setAddContact] = useState('');
  const [addWhatsapp, setAddWhatsapp] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addPassword, setAddPassword] = useState('');
  const [showAddPassword, setShowAddPassword] = useState(false);
  const [addLocation, setAddLocation] = useState('');
  const [addOfficeType, setAddOfficeType] = useState<'Main Office' | 'Branch'>('Main Office');
  const [addFirstBranch, setAddFirstBranch] = useState('');
  const [addAutoApprove, setAddAutoApprove] = useState(true);

  // Reject Modal
  const [rejectTarget, setRejectTarget] = useState<MoneyExchange | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<MoneyExchange | null>(null);

  // Subscription Quick Modal
  const [subTargetId, setSubTargetId] = useState<string | null>(null);
  const [trialDaysInput, setTrialDaysInput] = useState(
    String(subscriptionSettings.defaultTrialDays || 14)
  );

  const managingExchange = useMemo(
    () => (managingExchangeId ? exchanges.find(e => e.id === managingExchangeId) : undefined),
    [exchanges, managingExchangeId]
  );

  const subTarget = useMemo(
    () => (subTargetId ? exchanges.find(e => e.id === subTargetId) : undefined),
    [exchanges, subTargetId]
  );

  const activeBranchesCount = useMemo(
    () => branches.filter(b => b.enabled).length,
    [branches]
  );

  const branchCountByExchange = useMemo(() => {
    const map = new Map<string, { total: number; enabled: number }>();
    for (const b of branches) {
      const prev = map.get(b.exchangeId) || { total: 0, enabled: 0 };
      map.set(b.exchangeId, {
        total: prev.total + 1,
        enabled: prev.enabled + (b.enabled ? 1 : 0),
      });
    }
    return map;
  }, [branches]);

  const rateCountByExchange = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of ratePosts) {
      map.set(r.exchangeId, (map.get(r.exchangeId) || 0) + 1);
    }
    return map;
  }, [ratePosts]);

  const filteredExchanges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exchanges.filter(ex => {
      if (filter === 'pending' && ex.approvalStatus !== 'pending') return false;
      if (filter === 'approved' && ex.approvalStatus !== 'approved') return false;
      if (filter === 'disabled' && ex.enabled) return false;
      if (filter === 'expired' && !isSubscriptionExpired(ex)) return false;
      if (filter === 'renewal' && !ex.renewalRequestedAt) return false;

      if (!q) return true;
      return (
        (ex.name || '').toLowerCase().includes(q) ||
        (ex.crNumber || '').toLowerCase().includes(q) ||
        (ex.whatsapp || '').toLowerCase().includes(q) ||
        (ex.email || '').toLowerCase().includes(q) ||
        (ex.contactPerson || '').toLowerCase().includes(q)
      );
    });
  }, [exchanges, filter, searchQuery]);

  const resetAddForm = () => {
    setAddName('');
    setAddCr('');
    setAddContact('');
    setAddWhatsapp('');
    setAddEmail('');
    setAddPassword('');
    setShowAddPassword(false);
    setAddLocation('');
    setAddOfficeType('Main Office');
    setAddFirstBranch('');
    setAddAutoApprove(true);
  };

  const handleCreateExchange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim() || !addCr.trim() || !addContact.trim() || !addWhatsapp.trim() || !addEmail.trim() || !addPassword || !addLocation.trim()) {
      addToast('error', 'Please fill in all required exchange fields.');
      return;
    }
    if (addPassword.length < 6) {
      addToast('error', 'Password must be at least 6 characters.');
      return;
    }
    if (exchanges.some(ex => ex.email.toLowerCase() === addEmail.trim().toLowerCase())) {
      addToast('error', 'A Money Exchange account with this email already exists.');
      return;
    }
    addExchange({
      name: addName.trim(),
      crNumber: addCr.trim(),
      contactPerson: addContact.trim(),
      whatsapp: addWhatsapp.trim(),
      email: addEmail.trim().toLowerCase(),
      password: addPassword,
      mainOfficeLocation: addLocation.trim(),
      officeType: addOfficeType,
      firstBranchLocation: addFirstBranch.trim() || undefined,
      autoApprove: addAutoApprove,
    });
    resetAddForm();
    setIsAddOpen(false);
  };

  const handleCopyFeedJson = async () => {
    const payload = JSON.stringify(
      {
        exchangeRatesUpdatedAt,
        exchangeRates: publishedExchangeRates,
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(payload);
      addToast('success', 'Copied published exchangeRates JSON to clipboard.');
    } catch {
      addToast('error', 'Unable to copy JSON. Please select it manually.');
    }
  };

  // ==================== MONEY EXCHANGE USER PORTAL ====================
  if (mode === 'money_exchange') {
    if (loading && !activeExchange) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 flex flex-col items-center justify-center gap-3">
          <RefreshCw className="w-6 h-6 text-[#1B3FA0] animate-spin" />
          <p className="text-sm font-medium text-slate-600">Loading your Money Exchange dashboard...</p>
        </div>
      );
    }

    if (!activeExchange) {
      return (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#0E2566]/10 text-[#0E2566] flex items-center justify-center mx-auto">
            <ArrowLeftRight className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0E2566]">No Exchange Account Linked</h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Please sign in with your registered Money Exchange email and password, or register a new exchange house account.
          </p>
          <button
            type="button"
            onClick={() => syncFromSupabase(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-xs font-bold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Refresh from Supabase
          </button>
        </div>
      );
    }

    const isLive = isExchangeLiveEligible(activeExchange, subscriptionSettings);
    const expired = isSubscriptionExpired(activeExchange);

    return (
      <div className="space-y-4 sm:space-y-5">
        {/* Branded Header */}
        <div
          className="rounded-2xl p-4 sm:p-6 text-white shadow-sm"
          style={{ background: 'linear-gradient(135deg, #0E2566 0%, #1B3FA0 100%)' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 overflow-hidden flex items-center justify-center shrink-0">
                {activeExchange.logo && (isSafeExternalUrl(activeExchange.logo) || activeExchange.logo.startsWith('data:image/')) ? (
                  <img src={activeExchange.logo} alt={activeExchange.name} className="w-full h-full object-cover" />
                ) : (
                  <ArrowLeftRight className="w-6 h-6 text-white" />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-lg sm:text-xl font-extrabold truncate">{activeExchange.name}</h2>
                  {activeExchange.verified && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1FA36B] text-white text-[10px] font-bold">
                      <BadgeCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-xs text-blue-100 mt-0.5 truncate">
                  CR: {activeExchange.crNumber || '-'} • {activeExchange.mainOfficeLocation}
                </p>
                <div className="flex items-center gap-2 flex-wrap mt-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      activeExchange.enabled
                        ? 'bg-[#1FA36B]/25 text-emerald-100 border border-[#1FA36B]/50'
                        : 'bg-rose-500/25 text-rose-100 border border-rose-400/50'
                    }`}
                  >
                    {activeExchange.enabled ? 'Enabled' : 'Disabled'}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isLive
                        ? 'bg-emerald-400/20 text-emerald-100 border border-emerald-300/40'
                        : 'bg-amber-400/20 text-amber-100 border border-amber-300/40'
                    }`}
                  >
                    {isLive ? 'Live in Xamate App' : 'Not Live in App Yet'}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => syncFromSupabase(true)}
              disabled={syncing}
              className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync
            </button>
          </div>
        </div>

        {/* Approval / Subscription Notices */}
        {activeExchange.approvalStatus === 'pending' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-900">Pending Super Admin Approval</h4>
              <p className="text-xs text-amber-800 mt-0.5">
                Your Money Exchange account is registered and awaiting approval from Xamate Super Admin. You can prepare your profile, branches, and rate drafts now; they will publish to the app once approved and enabled.
              </p>
            </div>
          </div>
        )}

        {activeExchange.approvalStatus === 'rejected' && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-rose-900">Account Rejected</h4>
              <p className="text-xs text-rose-800 mt-0.5">
                {activeExchange.rejectionReason || 'Please contact Xamate Super Admin for details about your application.'}
              </p>
            </div>
          </div>
        )}

        {activeExchange.approvalStatus === 'approved' && subscriptionSettings.subscriptionRequired && expired && !activeExchange.manualOverrideEnabled && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-900">Subscription Required to Stay Live</h4>
              <p className="text-xs text-amber-800 mt-0.5">
                Your subscription is currently expired or unpaid. Open the My Profile tab below to view pricing in your preferred currency and request renewal.
              </p>
            </div>
          </div>
        )}

        <ExchangeWorkspace
          key={activeExchange.id}
          exchange={activeExchange}
          isSuperAdmin={false}
          initialTab="profile"
        />
      </div>
    );
  }

  // ==================== SUPER ADMIN MANAGING SINGLE EXCHANGE ====================
  if (managingExchange) {
    const isLive = isExchangeLiveEligible(managingExchange, subscriptionSettings);
    return (
      <div className="space-y-4 sm:space-y-5">
        <div
          className="rounded-2xl p-4 sm:p-5 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ background: 'linear-gradient(135deg, #0E2566 0%, #1B3FA0 100%)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              id="btn-mex-back-to-list"
              onClick={() => setManagingExchangeId(null)}
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white cursor-pointer shrink-0"
              aria-label="Back to exchanges list"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-extrabold truncate">{managingExchange.name}</h2>
                {managingExchange.verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1FA36B] text-white text-[10px] font-bold">
                    <BadgeCheck className="w-3 h-3" /> Verified
                  </span>
                )}
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isLive ? 'bg-emerald-400/25 text-emerald-100' : 'bg-white/15 text-blue-100'
                  }`}
                >
                  {isLive ? 'Live in App' : 'Hidden from App'}
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5 truncate">
                CR: {managingExchange.crNumber || '-'} • {managingExchange.contactPerson} • {managingExchange.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              onClick={() => toggleExchangeEnabled(managingExchange.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                managingExchange.enabled
                  ? 'bg-[#1FA36B] hover:bg-emerald-700 text-white'
                  : 'bg-rose-500 hover:bg-rose-600 text-white'
              }`}
            >
              {managingExchange.enabled ? 'Enabled' : 'Disabled'}
            </button>
            <button
              type="button"
              onClick={() => toggleExchangeVerified(managingExchange.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white/15 hover:bg-white/25 border border-white/25 text-white cursor-pointer"
            >
              {managingExchange.verified ? 'Remove Verified' : 'Verify Badge'}
            </button>
            <button
              type="button"
              onClick={() => {
                setTrialDaysInput(String(subscriptionSettings.defaultTrialDays || 14));
                setSubTargetId(managingExchange.id);
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer"
            >
              Subscription
            </button>
          </div>
        </div>

        <ExchangeWorkspace
          key={managingExchange.id}
          exchange={managingExchange}
          isSuperAdmin={true}
          initialTab="profile"
        />

        {/* Subscription Quick Modal */}
        <Modal
          isOpen={Boolean(subTarget)}
          onClose={() => setSubTargetId(null)}
          title="Manage Subscription"
          subtitle={subTarget ? `${subTarget.name} • Plan & live access control` : ''}
          maxWidth="md"
        >
          {subTarget && (
            <SubscriptionQuickControls
              exchange={subTarget}
              trialDaysInput={trialDaysInput}
              setTrialDaysInput={setTrialDaysInput}
              subscriptionSettings={subscriptionSettings}
              onGrantTrial={(days) => grantFreeTrial(subTarget.id, days)}
              onMarkPaid={(plan) => markSubscriptionPaid(subTarget.id, plan)}
              onMarkUnpaid={() => markSubscriptionUnpaid(subTarget.id)}
              onToggleOverride={(next) => setManualOverride(subTarget.id, next)}
              onClose={() => setSubTargetId(null)}
            />
          )}
        </Modal>
      </div>
    );
  }

  // ==================== SUPER ADMIN MAIN VIEW ====================
  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Branded Header */}
      <div
        className="rounded-2xl p-4 sm:p-6 text-white shadow-sm"
        style={{ background: 'linear-gradient(135deg, #0E2566 0%, #1B3FA0 100%)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <ArrowLeftRight className="w-6 h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">Money Exchange Management</h2>
              <p className="text-xs text-blue-100 mt-0.5">
                Approve exchange houses, manage unlimited branches, daily remittance rates, PDF reports & live Qatar feed.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              id="btn-mex-sync"
              onClick={() => syncFromSupabase(true)}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              Sync
            </button>
            <button
              type="button"
              id="btn-mex-add-exchange"
              onClick={() => {
                resetAddForm();
                setIsAddOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1FA36B] hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Exchange
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Total Exchanges</span>
            <Building2 className="w-4 h-4 text-[#1B3FA0]" />
          </div>
          <p className="text-2xl font-black text-[#0E2566] mt-1.5">{exchanges.length}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Pending Approval</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-1.5">{pendingExchangesCount}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Live in App</span>
            <Globe className="w-4 h-4 text-[#1FA36B]" />
          </div>
          <p className="text-2xl font-black text-[#1FA36B] mt-1.5">{publishedExchangeRates.length}</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500">Active Branches</span>
            <GitBranch className="w-4 h-4 text-[#1B3FA0]" />
          </div>
          <p className="text-2xl font-black text-[#0E2566] mt-1.5">{activeBranchesCount}</p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="bg-slate-100 p-1 rounded-xl border border-slate-200/80 flex items-center gap-1 overflow-x-auto">
        <button
          type="button"
          id="mex-admin-tab-exchanges"
          onClick={() => setAdminTab('exchanges')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all shrink-0 ${
            adminTab === 'exchanges'
              ? 'bg-[#0E2566] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Exchanges ({exchanges.length})
        </button>

        <button
          type="button"
          id="mex-admin-tab-subscription"
          onClick={() => setAdminTab('subscription')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all shrink-0 ${
            adminTab === 'subscription'
              ? 'bg-[#0E2566] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <CreditCard className="w-4 h-4" />
          Subscription & Currency
        </button>

        <button
          type="button"
          id="mex-admin-tab-feed"
          onClick={() => setAdminTab('feed')}
          className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-all shrink-0 ${
            adminTab === 'feed'
              ? 'bg-[#0E2566] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          App Feed Preview ({publishedExchangeRates.length})
        </button>
      </div>

      {/* ============================ TAB: EXCHANGES ============================ */}
      {adminTab === 'exchanges' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                id="mex-search-input"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by exchange name, CR number, WhatsApp, email, or contact person..."
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: `Pending (${pendingExchangesCount})` },
                  { id: 'approved', label: 'Approved' },
                  { id: 'disabled', label: 'Disabled' },
                  { id: 'expired', label: 'Expired Sub' },
                  { id: 'renewal', label: 'Renewal Req' },
                ] as Array<{ id: ExchangeFilter; label: string }>
              ).map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                    filter === f.id
                      ? 'bg-[#1B3FA0] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Exchange List */}
          {loading && exchanges.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              <RefreshCw className="w-5 h-5 animate-spin text-[#1B3FA0] mx-auto mb-2" />
              Loading Money Exchange houses...
            </div>
          ) : filteredExchanges.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-2">
              <Building2 className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-700">No exchange houses match your filter</p>
              <p className="text-xs text-slate-500">
                {exchanges.length === 0
                  ? 'Click "Add Exchange" above or have an exchange house sign up on the login page.'
                  : 'Try clearing the search query or switching filters.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
              {filteredExchanges.map(ex => {
                const counts = branchCountByExchange.get(ex.id) || { total: 0, enabled: 0 };
                const rCount = rateCountByExchange.get(ex.id) || 0;
                const expired = isSubscriptionExpired(ex);
                const isLive = isExchangeLiveEligible(ex, subscriptionSettings);

                return (
                  <div
                    key={ex.id}
                    className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-xs flex flex-col gap-4"
                  >
                    {/* Card Top */}
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-[#0E2566]/10 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        {ex.logo && (isSafeExternalUrl(ex.logo) || ex.logo.startsWith('data:image/')) ? (
                          <img src={ex.logo} alt={ex.name} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-5 h-5 text-[#0E2566]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0E2566] truncate">
                            {ex.name}
                          </h3>
                          {ex.verified && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#1FA36B]/15 text-[#1FA36B] text-[10px] font-bold shrink-0">
                              <BadgeCheck className="w-3 h-3" /> Verified
                            </span>
                          )}
                          {isLive && (
                            <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#1B3FA0] border border-blue-200 text-[10px] font-bold shrink-0">
                              Live in App
                            </span>
                          )}
                          {(() => {
                            const openStatus = getExchangeOpenStatus(ex.businessHours);
                            return (
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border shrink-0 ${
                                  openStatus.isOpen
                                    ? 'bg-[#1FA36B]/12 text-[#1FA36B] border-[#1FA36B]/30'
                                    : 'bg-rose-50 text-rose-600 border-rose-200'
                                }`}
                                title={openStatus.detail}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    openStatus.isOpen ? 'bg-[#1FA36B]' : 'bg-rose-500'
                                  }`}
                                />
                                {openStatus.label}
                              </span>
                            );
                          })()}
                        </div>

                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          CR: <span className="font-semibold text-slate-700">{ex.crNumber || '-'}</span> •{' '}
                          {ex.officeType || 'Main Office'}
                        </p>

                        <div className="flex items-center gap-1.5 flex-wrap mt-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ex.approvalStatus === 'approved'
                                ? 'bg-emerald-100 text-emerald-800'
                                : ex.approvalStatus === 'rejected'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {ex.approvalStatus === 'approved'
                              ? 'Approved'
                              : ex.approvalStatus === 'rejected'
                                ? 'Rejected'
                                : 'Pending Approval'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ex.enabled ? 'bg-[#1FA36B]/15 text-[#1FA36B]' : 'bg-slate-200 text-slate-600'
                            }`}
                          >
                            {ex.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ex.manualOverrideEnabled
                                ? 'bg-indigo-100 text-indigo-800'
                                : expired
                                  ? 'bg-rose-100 text-rose-700'
                                  : ex.subscriptionPaymentStatus === 'paid'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : ex.subscriptionPaymentStatus === 'trial'
                                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                      : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {ex.manualOverrideEnabled
                              ? 'Manual Override'
                              : ex.subscriptionPlan === 'none'
                                ? 'No Sub Plan'
                                : `${ex.subscriptionPlan.toUpperCase()} • ${
                                    expired ? 'Expired' : ex.subscriptionPaymentStatus
                                  }`}
                          </span>
                          {ex.renewalRequestedAt && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold">
                              Renewal Requested
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50/80 rounded-xl p-3 border border-slate-100">
                      <div className="flex items-center gap-1.5 truncate">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{ex.contactPerson || '-'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{ex.whatsapp || '-'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{ex.email || '-'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{ex.mainOfficeLocation || '-'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <GitBranch className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>
                          {counts.enabled}/{counts.total} Branches Active
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{rCount} Rate Posts</span>
                      </div>
                      {ex.subscriptionEnd && (
                        <div className="sm:col-span-2 flex items-center gap-1.5 text-[11px] text-slate-500 pt-1 border-t border-slate-200/70">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Sub Expiry: <strong className="text-slate-700">{ex.subscriptionEnd}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center flex-wrap gap-2 pt-1 mt-auto">
                      {ex.approvalStatus === 'pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => approveExchange(ex.id)}
                            className="px-3 py-1.5 rounded-xl bg-[#1FA36B] hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectReason('');
                              setRejectTarget(ex);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleExchangeEnabled(ex.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border transition-colors ${
                          ex.enabled
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-[#1FA36B] border-emerald-200'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                        }`}
                      >
                        {ex.enabled ? 'Disable' : 'Enable'}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExchangeVerified(ex.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer border inline-flex items-center gap-1 transition-colors ${
                          ex.verified
                            ? 'bg-blue-50 hover:bg-blue-100 text-[#1B3FA0] border-blue-200'
                            : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        <BadgeCheck className="w-3.5 h-3.5" />
                        {ex.verified ? 'Verified' : 'Verify'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setTrialDaysInput(String(subscriptionSettings.defaultTrialDays || 14));
                          setSubTargetId(ex.id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Sub
                      </button>

                      <button
                        type="button"
                        onClick={() => setManagingExchangeId(ex.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#0E2566] hover:bg-[#1B3FA0] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer ml-auto"
                      >
                        <Settings2 className="w-3.5 h-3.5" /> Manage
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(ex)}
                        className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                        title="Delete exchange"
                        aria-label={`Delete ${ex.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================ TAB: SUBSCRIPTION SETTINGS ============================ */}
      {adminTab === 'subscription' && <ExchangeSubscriptionSettingsPanel />}

      {/* ============================ TAB: APP FEED PREVIEW ============================ */}
      {adminTab === 'feed' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#0E2566]">
                Published App Feed: app_settings.admin_panel_state.exchangeRates
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Last updated:{' '}
                <strong className="text-slate-700">
                  {exchangeRatesUpdatedAt ? formatDisplayTimestamp(exchangeRatesUpdatedAt) : 'Not synced yet'}
                </strong>{' '}
                • Only approved, enabled, and subscription-valid exchanges appear below.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopyFeedJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-xs font-bold cursor-pointer self-start sm:self-center shrink-0"
            >
              <Copy className="w-3.5 h-3.5" />
              Copy JSON
            </button>
          </div>

          {publishedExchangeRates.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No exchange houses are currently eligible to appear in the Xamate mobile app feed.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {publishedExchangeRates.map((item, idx) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-extrabold text-[#0E2566] truncate">{item.name}</span>
                        {item.verified && <BadgeCheck className="w-4 h-4 text-[#1FA36B] shrink-0" />}
                        {idx === 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1FA36B]/15 text-[#1FA36B] text-[10px] font-bold">
                            <Sparkles className="w-3 h-3" /> Feed #{idx + 1}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {item.branches} active branch{item.branches === 1 ? '' : 'es'} • Fee: {item.fee} QAR • {item.note || 'No note'}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {EXCHANGE_CURRENCIES.map(cur => (
                      <div key={cur} className="rounded-xl bg-slate-50 border border-slate-200/80 p-2 text-center">
                        <div className="text-[10px] font-bold text-slate-500">{cur}</div>
                        <div className="text-xs font-extrabold text-[#0E2566] mt-0.5">
                          {Number(item.rates?.[cur] || 0).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="bg-slate-950 rounded-2xl p-4 overflow-x-auto border border-slate-800">
            <pre className="text-[11px] text-emerald-300 font-mono leading-relaxed whitespace-pre">
              {JSON.stringify(
                {
                  exchangeRatesUpdatedAt,
                  exchangeRates: publishedExchangeRates,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      )}

      {/* ============================ MODALS ============================ */}
      {/* Add Exchange Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Money Exchange House"
        subtitle="Create a new exchange account synced to Supabase"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateExchange} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Exchange Name *</label>
              <input
                type="text"
                required
                value={addName}
                onChange={e => setAddName(e.target.value)}
                placeholder="e.g. Al Zaman Exchange"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">CR Number *</label>
              <input
                type="text"
                required
                value={addCr}
                onChange={e => setAddCr(e.target.value)}
                placeholder="e.g. CR-12345"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person *</label>
              <input
                type="text"
                required
                value={addContact}
                onChange={e => setAddContact(e.target.value)}
                placeholder="Full name"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number *</label>
              <input
                type="tel"
                required
                value={addWhatsapp}
                onChange={e => setAddWhatsapp(e.target.value)}
                placeholder="+974 5000 0000"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={addEmail}
                onChange={e => setAddEmail(e.target.value)}
                placeholder="rates@exchange.qa"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
              <div className="relative">
                <input
                  type={showAddPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={addPassword}
                  onChange={e => setAddPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2.5 pr-10 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowAddPassword(v => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  {showAddPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Office Type *</label>
              <div className="grid grid-cols-2 gap-2">
                {(['Main Office', 'Branch'] as const).map(type => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setAddOfficeType(type)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                      addOfficeType === type
                        ? 'bg-[#0E2566] text-white border-[#0E2566]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Main Office Location *</label>
              <input
                type="text"
                required
                value={addLocation}
                onChange={e => setAddLocation(e.target.value)}
                placeholder="e.g. Souq Waqif, Doha"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business Location (Optional)</label>
              <input
                type="text"
                value={addFirstBranch}
                onChange={e => setAddFirstBranch(e.target.value)}
                placeholder="e.g. Al Wakrah Street, Doha"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={addAutoApprove}
              onChange={e => setAddAutoApprove(e.target.checked)}
              className="w-4 h-4 rounded text-[#1FA36B] focus:ring-[#1FA36B]"
            />
            <span className="text-xs font-semibold text-slate-700">
              Auto-approve and enable immediately
            </span>
          </label>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1FA36B] hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
            >
              Create Exchange Account
            </button>
          </div>
        </form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Exchange Application"
        subtitle={rejectTarget?.name || ''}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Reason (Optional)</label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Explain why the application was rejected..."
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-rose-500/25 focus:border-rose-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (rejectTarget) rejectExchange(rejectTarget.id, rejectReason.trim() || undefined);
                setRejectTarget(null);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
            >
              Confirm Reject
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Money Exchange"
        subtitle="This removes the exchange, its branches, and its rate posts from Supabase."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-700">
            Are you sure you want to permanently delete <strong>{deleteTarget?.name}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteTarget) {
                  deleteExchange(deleteTarget.id);
                  if (managingExchangeId === deleteTarget.id) setManagingExchangeId(null);
                }
                setDeleteTarget(null);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
            >
              Delete Permanently
            </button>
          </div>
        </div>
      </Modal>

      {/* Subscription Quick Modal */}
      <Modal
        isOpen={Boolean(subTarget)}
        onClose={() => setSubTargetId(null)}
        title="Manage Subscription"
        subtitle={subTarget ? `${subTarget.name} • Plan & live access control` : ''}
        maxWidth="md"
      >
        {subTarget && (
          <SubscriptionQuickControls
            exchange={subTarget}
            trialDaysInput={trialDaysInput}
            setTrialDaysInput={setTrialDaysInput}
            subscriptionSettings={subscriptionSettings}
            onGrantTrial={(days) => grantFreeTrial(subTarget.id, days)}
            onMarkPaid={(plan) => markSubscriptionPaid(subTarget.id, plan)}
            onMarkUnpaid={() => markSubscriptionUnpaid(subTarget.id)}
            onToggleOverride={(next) => setManualOverride(subTarget.id, next)}
            onClose={() => setSubTargetId(null)}
          />
        )}
      </Modal>
    </div>
  );
};

interface SubscriptionQuickControlsProps {
  exchange: MoneyExchange;
  trialDaysInput: string;
  setTrialDaysInput: (val: string) => void;
  subscriptionSettings: {
    monthlyPriceQar: number;
    yearlyPriceQar: number | null;
    subscriptionRequired: boolean;
  };
  onGrantTrial: (days: number) => void;
  onMarkPaid: (plan: 'monthly' | 'yearly') => void;
  onMarkUnpaid: () => void;
  onToggleOverride: (next: boolean) => void;
  onClose: () => void;
}

const SubscriptionQuickControls: React.FC<SubscriptionQuickControlsProps> = ({
  exchange,
  trialDaysInput,
  setTrialDaysInput,
  subscriptionSettings,
  onGrantTrial,
  onMarkPaid,
  onMarkUnpaid,
  onToggleOverride,
  onClose,
}) => {
  const expired = isSubscriptionExpired(exchange);
  const parsedDays = Math.max(1, Math.round(Number(trialDaysInput) || 14));

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Current Plan</span>
          <span className="font-bold text-[#0E2566] uppercase">{exchange.subscriptionPlan}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Payment Status</span>
          <span className={`font-bold ${expired ? 'text-rose-600' : 'text-[#1FA36B]'}`}>
            {exchange.subscriptionPaymentStatus} {expired ? '(Expired)' : ''}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500">Expiry Date</span>
          <span className="font-semibold text-slate-800">{exchange.subscriptionEnd || 'Not set'}</span>
        </div>
      </div>

      {/* Free Trial */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700">Grant Free Trial (Days)</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={365}
            value={trialDaysInput}
            onChange={e => setTrialDaysInput(e.target.value)}
            className="w-28 px-3 py-2 text-sm border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onGrantTrial(parsedDays)}
            className="flex-1 py-2 px-3 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-xs font-bold cursor-pointer"
          >
            Grant {parsedDays}-Day Trial
          </button>
        </div>
      </div>

      {/* Mark Paid / Unpaid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onMarkPaid('monthly')}
          className="py-2.5 px-3 rounded-xl bg-[#1FA36B] hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
        >
          Mark Monthly Paid (USD {(subscriptionSettings.monthlyPriceQar / QAR_PER_USD).toFixed(4)} / QAR {subscriptionSettings.monthlyPriceQar.toFixed(0)})
        </button>

        <button
          type="button"
          disabled={subscriptionSettings.yearlyPriceQar === null}
          onClick={() => onMarkPaid('yearly')}
          className="py-2.5 px-3 rounded-xl bg-[#0E2566] hover:bg-[#1B3FA0] disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed text-white text-xs font-bold cursor-pointer"
        >
          {subscriptionSettings.yearlyPriceQar !== null
            ? `Mark Yearly Paid (USD ${(subscriptionSettings.yearlyPriceQar / QAR_PER_USD).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} / QAR ${subscriptionSettings.yearlyPriceQar.toFixed(0)})`
            : 'Yearly: Coming Soon'}
        </button>

        <button
          type="button"
          onClick={onMarkUnpaid}
          className="sm:col-span-2 py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
        >
          Mark as Unpaid
        </button>
      </div>

      {/* Manual Live Override */}
      <label className="flex items-start gap-2.5 p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 cursor-pointer">
        <input
          type="checkbox"
          checked={Boolean(exchange.manualOverrideEnabled)}
          onChange={e => onToggleOverride(e.target.checked)}
          className="w-4 h-4 rounded text-[#1B3FA0] mt-0.5"
        />
        <div className="text-xs">
          <div className="font-bold text-[#0E2566] flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Manual Live Override
          </div>
          <p className="text-slate-600 mt-0.5">
            Keep this exchange live in the app even if its subscription is unpaid or expired (still requires Approved + Enabled).
          </p>
        </div>
      </label>

      <div className="flex justify-end pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
        >
          Close
        </button>
      </div>
    </div>
  );
};
