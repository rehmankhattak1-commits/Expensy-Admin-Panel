import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Building2,
  GitBranch,
  TrendingUp,
  History,
  FileDown,
  Plus,
  Edit3,
  Trash2,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Upload,
  Save,
  BadgeCheck,
  Power,
  AlertCircle,
  Search,
  Calendar,
  FileSpreadsheet,
  Copy,
  X,
  Check,
  RotateCcw,
  BarChart3,
} from 'lucide-react';
import {
  DayBusinessHours,
  ExchangeCurrencyCode,
  ExchangeCurrencyRates,
  MoneyExchange,
  MoneyExchangeBranch,
  MoneyExchangeRatePost,
} from '../../types';
import {
  EXCHANGE_CURRENCIES,
  buildEmptyRates,
  getExchangeOpenStatus,
  isSafeExternalUrl,
  normalizeWhatsappDigits,
  sanitizeBusinessHours,
} from '../../utils/exchangeRates';
import { downloadMonthlyExchangePdf } from '../../utils/exchangePdfReport';
import {
  POPULAR_EXTRA_CURRENCIES,
  getCurrencyDisplayMeta,
} from '../../utils/exchangeCsv';
import { ExchangeWorkspaceTab, useMoneyExchange } from '../../context/MoneyExchangeContext';
import { useApp } from '../../context/AppContext';
import { Modal } from '../common/Modal';
import { ExchangeOwnSubscriptionCard } from './ExchangeSubscriptionPanel';
import { BulkRateCsvUploader } from './BulkRateCsvUploader';
import { ExchangeAnalyticsPanel } from './ExchangeAnalyticsPanel';
import { BusinessHoursEditor } from './BusinessHoursEditor';

type WorkspaceTab = ExchangeWorkspaceTab;

interface ExchangeWorkspaceProps {
  exchange: MoneyExchange;
  isSuperAdmin: boolean;
  initialTab?: WorkspaceTab;
}

const MONTH_OPTIONS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const ExchangeWorkspace: React.FC<ExchangeWorkspaceProps> = ({
  exchange,
  isSuperAdmin,
  initialTab = 'profile',
}) => {
  const { addToast } = useApp();
  const {
    branches,
    ratePosts,
    updateExchange,
    toggleExchangeEnabled,
    toggleExchangeVerified,
    addBranch,
    updateBranch,
    deleteBranch,
    toggleBranchEnabled,
    addRatePost,
    bulkAddRatePosts,
    updateRatePost,
    deleteRatePost,
    toggleRatePostEnabled,
    customCurrencies,
    addCustomCurrency,
    removeCustomCurrency,
    selectedBranchId,
    setSelectedBranchId,
    requestedWorkspaceTab,
    requestWorkspaceTab,
  } = useMoneyExchange();

  const allCurrencyCodes = useMemo(
    () => [...EXCHANGE_CURRENCIES, ...customCurrencies.map(c => c.code.toUpperCase())],
    [customCurrencies]
  );

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [includeAllBranchesFallback, setIncludeAllBranchesFallback] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const exBranches = useMemo(
    () => branches.filter(b => b.exchangeId === exchange.id),
    [branches, exchange.id]
  );

  const activeBranch = useMemo(
    () => (selectedBranchId === 'all' ? null : exBranches.find(b => b.id === selectedBranchId) || null),
    [selectedBranchId, exBranches]
  );

  // Sync tab requests coming from the left sidebar (e.g. Visitor Analytics)
  useEffect(() => {
    if (requestedWorkspaceTab) {
      setActiveTab(requestedWorkspaceTab);
    }
  }, [requestedWorkspaceTab]);

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    requestWorkspaceTab(tab === 'analytics' ? 'analytics' : null);
  };

  const exRates = useMemo(
    () =>
      ratePosts
        .filter(r => r.exchangeId === exchange.id)
        .sort((a, b) => {
          const d = (b.date || '').localeCompare(a.date || '');
          if (d !== 0) return d;
          return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
        }),
    [ratePosts, exchange.id]
  );

  const branchNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of exBranches) map.set(b.id, b.name);
    return map;
  }, [exBranches]);

  // ============================
  // PROFILE FORM STATE
  // ============================
  const [profName, setProfName] = useState(exchange.name || '');
  const [profLogo, setProfLogo] = useState(exchange.logo || '');
  const [profCr, setProfCr] = useState(exchange.crNumber || '');
  const [profContact, setProfContact] = useState(exchange.contactPerson || '');
  const [profWhatsapp, setProfWhatsapp] = useState(exchange.whatsapp || '');
  const [profEmail, setProfEmail] = useState(exchange.email || '');
  const [profLocation, setProfLocation] = useState(exchange.mainOfficeLocation || '');
  const [profBusinessHours, setProfBusinessHours] = useState<DayBusinessHours[]>(() =>
    sanitizeBusinessHours(exchange.businessHours)
  );

  const handleLogoFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('error', 'Please upload a valid image file (PNG, JPG, WebP, SVG).');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      addToast('error', 'Logo must be 3 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setProfLogo(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profName.trim() || !profCr.trim() || !profContact.trim() || !profWhatsapp.trim() || !profEmail.trim()) {
      addToast('error', 'Please complete all required profile fields.');
      return;
    }
    updateExchange(exchange.id, {
      name: profName.trim(),
      logo: profLogo.trim() || undefined,
      crNumber: profCr.trim(),
      contactPerson: profContact.trim(),
      whatsapp: normalizeWhatsappDigits(profWhatsapp),
      email: profEmail.trim().toLowerCase(),
      mainOfficeLocation: profLocation.trim(),
      businessHours: sanitizeBusinessHours(profBusinessHours),
    });
  };

  // ============================
  // BRANCH MODAL STATE
  // ============================
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<MoneyExchangeBranch | null>(null);
  const [deletingBranch, setDeletingBranch] = useState<MoneyExchangeBranch | null>(null);
  const [brName, setBrName] = useState('');
  const [brLocation, setBrLocation] = useState('');
  const [brMaps, setBrMaps] = useState('');
  const [brTiming, setBrTiming] = useState('');
  const [brContact, setBrContact] = useState('');
  const [brWhatsapp, setBrWhatsapp] = useState('');
  const [brEmail, setBrEmail] = useState('');
  const [brType, setBrType] = useState<'Main Office' | 'Branch'>('Branch');
  const [brEnabled, setBrEnabled] = useState(true);

  const openAddBranch = () => {
    setEditingBranch(null);
    setBrName('');
    setBrLocation('');
    setBrMaps('');
    setBrTiming('');
    setBrContact(exchange.contactPerson || '');
    setBrWhatsapp(exchange.whatsapp || '');
    setBrEmail('');
    setBrType(exBranches.length === 0 ? 'Main Office' : 'Branch');
    setBrEnabled(true);
    setIsBranchModalOpen(true);
  };

  const openEditBranch = (b: MoneyExchangeBranch) => {
    setEditingBranch(b);
    setBrName(b.name || '');
    setBrLocation(b.location || '');
    setBrMaps(b.mapsLink || '');
    setBrTiming(b.timing || '');
    setBrContact(b.contactPerson || '');
    setBrWhatsapp(b.whatsapp || '');
    setBrEmail(b.email || '');
    setBrType(b.type || 'Branch');
    setBrEnabled(Boolean(b.enabled));
    setIsBranchModalOpen(true);
  };

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brName.trim() || !brLocation.trim() || !brContact.trim() || !brWhatsapp.trim()) {
      addToast('error', 'Please fill out all required branch fields.');
      return;
    }
    if (brMaps.trim() && !isSafeExternalUrl(brMaps.trim())) {
      addToast('error', 'Google Maps link must start with http:// or https://.');
      return;
    }
    if (editingBranch) {
      updateBranch(editingBranch.id, {
        name: brName.trim(),
        location: brLocation.trim(),
        mapsLink: brMaps.trim() || undefined,
        timing: brTiming.trim() || undefined,
        contactPerson: brContact.trim(),
        whatsapp: normalizeWhatsappDigits(brWhatsapp),
        email: brEmail.trim() || undefined,
        type: brType,
        enabled: brEnabled,
      });
    } else {
      addBranch({
        exchangeId: exchange.id,
        name: brName.trim(),
        location: brLocation.trim(),
        mapsLink: brMaps.trim() || undefined,
        timing: brTiming.trim() || undefined,
        contactPerson: brContact.trim(),
        whatsapp: normalizeWhatsappDigits(brWhatsapp),
        email: brEmail.trim() || undefined,
        type: brType,
        enabled: brEnabled,
      });
    }
    setIsBranchModalOpen(false);
  };

  // ============================
  // POST / EDIT RATE STATE
  // ============================
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [rateDate, setRateDate] = useState(todayIso);
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>(['all']);
  const [rateInputs, setRateInputs] = useState<Record<string, string>>({
    PKR: '',
    INR: '',
    BDT: '',
    PHP: '',
    LKR: '',
    NPR: '',
  });
  const [rateFee, setRateFee] = useState('15');
  const [rateNote, setRateNote] = useState('');
  const [rateEnabled, setRateEnabled] = useState(true);
  const [rateEntryMode, setRateEntryMode] = useState<'manual' | 'csv'>('manual');

  // Add Country / Currency Card Modal State
  const [isAddCountryOpen, setIsAddCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [newCurCode, setNewCurCode] = useState('');
  const [newCurCountry, setNewCurCountry] = useState('');
  const [newCurName, setNewCurName] = useState('');
  const [newCurFlag, setNewCurFlag] = useState('');

  const [editingRate, setEditingRate] = useState<MoneyExchangeRatePost | null>(null);
  const [deletingRate, setDeletingRate] = useState<MoneyExchangeRatePost | null>(null);
  const [historySearch, setHistorySearch] = useState('');
  const [historyStatusFilter, setHistoryStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');

  // Pre-select the active sidebar branch when posting a new rate
  useEffect(() => {
    if (!editingRate) {
      setSelectedBranchIds([selectedBranchId || 'all']);
    }
  }, [selectedBranchId, editingRate]);

  const primaryBranchScope = selectedBranchIds[0] || 'all';
  const isAllBranchesSelected = selectedBranchIds.includes('all');

  const activeScopeRatePost = useMemo(
    () => exRates.find(r => r.enabled && r.branchId === primaryBranchScope),
    [exRates, primaryBranchScope]
  );

  const scopeSummaryLabel = useMemo(() => {
    if (isAllBranchesSelected) return 'All Branches';
    if (selectedBranchIds.length === 0) return 'no branch selected';
    if (selectedBranchIds.length === 1) {
      return branchNameMap.get(selectedBranchIds[0]) || 'selected branch';
    }
    return `${selectedBranchIds.length} selected branches`;
  }, [isAllBranchesSelected, selectedBranchIds, branchNameMap]);

  const handleToggleBranchScope = (branchId: string) => {
    setSelectedBranchIds(prev => {
      if (branchId === 'all') {
        return prev.includes('all') ? [] : ['all'];
      }
      const withoutAll = prev.filter(id => id !== 'all');
      if (withoutAll.includes(branchId)) {
        return withoutAll.filter(id => id !== branchId);
      }
      return [...withoutAll, branchId];
    });
  };

  const filteredPopularCurrencies = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return POPULAR_EXTRA_CURRENCIES;
    return POPULAR_EXTRA_CURRENCIES.filter(
      c =>
        c.code.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
    );
  }, [countrySearch]);

  const handleCreateCustomCurrency = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = newCurCode.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (cleanedCode.length < 2 || cleanedCode.length > 5) {
      addToast('error', 'Enter a valid 2–5 letter currency code (e.g. CAD, EGP).');
      return;
    }
    addCustomCurrency({
      code: cleanedCode,
      country: newCurCountry.trim() || cleanedCode,
      name: newCurName.trim() || `${cleanedCode} Currency`,
      flag: newCurFlag.trim() || '🌍',
    });
    setNewCurCode('');
    setNewCurCountry('');
    setNewCurName('');
    setNewCurFlag('');
    setIsAddCountryOpen(false);
  };

  const handleCopyLiveRates = () => {
    if (!activeScopeRatePost) return;
    const next: Record<string, string> = {};
    for (const code of allCurrencyCodes) {
      const val = activeScopeRatePost.rates?.[code];
      next[code] = val ? String(val) : '';
    }
    setRateInputs(next);
    setRateFee(String(activeScopeRatePost.fee ?? 0));
    if (activeScopeRatePost.note) setRateNote(activeScopeRatePost.note);
    addToast('info', 'Copied current live rates into the form.');
  };

  const handleClearRates = () => {
    const next: Record<string, string> = {};
    for (const code of allCurrencyCodes) next[code] = '';
    setRateInputs(next);
  };

  const handleSubmitRate = (e: React.FormEvent) => {
    e.preventDefault();
    const targetScopes = selectedBranchIds.includes('all')
      ? ['all']
      : Array.from(new Set(selectedBranchIds.filter(Boolean)));
    if (targetScopes.length === 0) {
      addToast('error', 'Please select All Branches or at least one branch.');
      return;
    }

    const numericRates: ExchangeCurrencyRates = buildEmptyRates();
    let anyPositive = false;
    for (const code of allCurrencyCodes) {
      const val = Number(rateInputs[code]);
      numericRates[code] = Number.isFinite(val) && val > 0 ? val : 0;
      if (numericRates[code] > 0) anyPositive = true;
    }
    if (!anyPositive) {
      addToast('error', 'Please enter at least one positive currency rate.');
      return;
    }

    const dateVal = rateDate || todayIso;
    const feeVal = Number(rateFee) || 0;
    const noteVal = rateNote.trim();

    if (editingRate) {
      const [firstScope, ...extraScopes] = targetScopes;
      updateRatePost(
        editingRate.id,
        {
          date: dateVal,
          branchId: firstScope,
          rates: numericRates,
          fee: feeVal,
          note: noteVal,
          enabled: rateEnabled,
        },
        extraScopes
      );
      setEditingRate(null);
    } else if (targetScopes.length === 1) {
      addRatePost({
        exchangeId: exchange.id,
        date: dateVal,
        branchId: targetScopes[0],
        rates: numericRates,
        fee: feeVal,
        note: noteVal,
        enabled: rateEnabled,
      });
    } else {
      bulkAddRatePosts(
        targetScopes.map(branchId => ({
          exchangeId: exchange.id,
          date: dateVal,
          branchId,
          rates: numericRates,
          fee: feeVal,
          note: noteVal,
          enabled: rateEnabled,
        })),
        rateEnabled
          ? `Published rates for ${targetScopes.length} selected branches & synced to Supabase.`
          : `Saved draft rates for ${targetScopes.length} selected branches.`
      );
    }

    handleClearRates();
    setRateNote('');
    setSelectedBranchIds(['all']);
    setActiveTab('history');
  };

  const handleStartEditRate = (post: MoneyExchangeRatePost) => {
    setEditingRate(post);
    setRateDate(post.date || todayIso);
    setSelectedBranchIds([post.branchId || 'all']);
    const next: Record<string, string> = {};
    for (const code of allCurrencyCodes) {
      const val = post.rates?.[code];
      next[code] = val ? String(val) : '';
    }
    setRateInputs(next);
    setRateFee(String(post.fee ?? 0));
    setRateNote(post.note || '');
    setRateEnabled(Boolean(post.enabled));
    setRateEntryMode('manual');
    setActiveTab('post-rate');
  };

  const scopedHistoryBase = useMemo(() => {
    if (selectedBranchId === 'all') return exRates;
    return exRates.filter(
      r => r.branchId === selectedBranchId || (includeAllBranchesFallback && r.branchId === 'all')
    );
  }, [exRates, selectedBranchId, includeAllBranchesFallback]);

  const filteredHistory = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    return scopedHistoryBase.filter(r => {
      const matchesStatus =
        historyStatusFilter === 'all' ||
        (historyStatusFilter === 'enabled' && r.enabled) ||
        (historyStatusFilter === 'disabled' && !r.enabled);
      const scopeName =
        r.branchId === 'all'
          ? 'All Branches'
          : branchNameMap.get(r.branchId) || 'Branch';
      const matchesQuery =
        !q ||
        (r.date || '').toLowerCase().includes(q) ||
        scopeName.toLowerCase().includes(q) ||
        (r.note || '').toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [scopedHistoryBase, historySearch, historyStatusFilter, branchNameMap]);

  // ============================
  // MONTHLY PDF REPORT STATE
  // ============================
  const nowDate = new Date();
  const [pdfMonth, setPdfMonth] = useState<number>(nowDate.getMonth() + 1);
  const [pdfYear, setPdfYear] = useState<number>(nowDate.getFullYear());

  const monthFilteredPosts = useMemo(() => {
    const prefix = `${pdfYear}-${String(pdfMonth).padStart(2, '0')}`;
    return exRates.filter(r => {
      const inMonth = (r.date || '').startsWith(prefix);
      if (!inMonth) return false;
      if (selectedBranchId === 'all') return true;
      return r.branchId === selectedBranchId || r.branchId === 'all';
    });
  }, [exRates, pdfMonth, pdfYear, selectedBranchId]);

  const handleDownloadPdf = () => {
    downloadMonthlyExchangePdf({
      exchange,
      branches: activeBranch ? [activeBranch] : exBranches,
      ratePosts: monthFilteredPosts,
      month: pdfMonth,
      year: pdfYear,
    });
    addToast(
      'success',
      `Downloaded ${MONTH_OPTIONS[pdfMonth - 1]} ${pdfYear} PDF report for ${activeBranch ? activeBranch.name : exchange.name}.`
    );
  };

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'profile', label: isSuperAdmin ? 'Profile' : 'My Profile', icon: Building2 },
    { id: 'branches', label: `${isSuperAdmin ? 'Branches' : 'My Branches'} (${exBranches.length})`, icon: GitBranch },
    { id: 'post-rate', label: editingRate ? 'Edit Rate' : 'Post New Rates', icon: TrendingUp },
    { id: 'history', label: `Rates History (${scopedHistoryBase.length})`, icon: History },
    { id: 'analytics', label: 'Visitor Analytics', icon: BarChart3 },
    { id: 'pdf', label: 'Monthly PDF', icon: FileDown },
  ];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Active Branch Scope Switcher Bar (synced with Left Sidebar) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 px-3.5 py-2.5 shadow-2xs flex items-center gap-2 overflow-x-auto">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1 shrink-0 mr-1">
          <MapPin className="w-3.5 h-3.5 text-[#1B3FA0]" />
          Branch:
        </span>
        <button
          type="button"
          onClick={() => setSelectedBranchId('all')}
          className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 ${
            selectedBranchId === 'all'
              ? 'bg-[#0E2566] text-white shadow-2xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All Branches ({exBranches.length})
        </button>
        {exBranches.map(b => {
          const isActive = selectedBranchId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedBranchId(b.id)}
              className={`px-3 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-all shrink-0 inline-flex items-center gap-1.5 ${
                isActive
                  ? 'bg-[#1FA36B] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isActive ? 'bg-white' : b.enabled ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {b.name}
            </button>
          );
        })}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-100 p-1 rounded-xl border border-slate-200/80 flex items-center gap-1 overflow-x-auto">
        {tabs.map(t => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              id={`mex-tab-${t.id}`}
              type="button"
              onClick={() => handleSelectTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                active
                  ? 'bg-[#0E2566] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ============================ PROFILE TAB ============================ */}
      {activeTab === 'profile' && (
        <div className="space-y-5">
          {/* Selected Branch Focused Summary Card */}
          {activeBranch && (
            <div className="bg-white rounded-2xl border-2 border-[#1FA36B]/35 p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1FA36B]/15 text-[#1FA36B] text-[10px] font-extrabold uppercase">
                      <MapPin className="w-3 h-3" /> Selected Branch
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#0E2566] text-white text-[10px] font-bold uppercase">
                      {activeBranch.type}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        activeBranch.enabled
                          ? 'bg-emerald-50 text-[#1FA36B]'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {activeBranch.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0E2566] mt-1.5">
                    {activeBranch.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {activeBranch.location}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectTab('analytics')}
                    className="px-3.5 py-2 rounded-xl bg-[#0E2566] hover:bg-[#1B3FA0] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Branch Analytics
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditBranch(activeBranch)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Branch
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5 truncate">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{activeBranch.contactPerson} • {activeBranch.whatsapp}</span>
                </div>
                {activeBranch.email && (
                  <div className="flex items-center gap-1.5 truncate">
                    <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{activeBranch.email}</span>
                  </div>
                )}
                {activeBranch.mapsLink && isSafeExternalUrl(activeBranch.mapsLink) && (
                  <a
                    href={activeBranch.mapsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1B3FA0] font-bold hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Google Maps
                  </a>
                )}
              </div>
            </div>
          )}

          {!isSuperAdmin && <ExchangeOwnSubscriptionCard exchange={exchange} />}

          <form
            key={exchange.id}
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-[#0E2566]/10 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                  {profLogo && (isSafeExternalUrl(profLogo) || profLogo.startsWith('data:image/')) ? (
                    <img src={profLogo} alt={exchange.name} className="w-full h-full object-cover" />
                  ) : (
                    <Building2 className="w-6 h-6 text-[#0E2566]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-[#0E2566] truncate">{exchange.name}</h3>
                    {exchange.verified && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1FA36B]/15 text-[#1FA36B] text-[10px] font-bold">
                        <BadgeCheck className="w-3.5 h-3.5" />
                        Verified
                      </span>
                    )}
                    {(() => {
                      const openStatus = getExchangeOpenStatus(exchange.businessHours);
                      return (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                            openStatus.isOpen
                              ? 'bg-[#1FA36B]/12 text-[#1FA36B] border-[#1FA36B]/30'
                              : 'bg-rose-50 text-rose-600 border-rose-200'
                          }`}
                          title={openStatus.detail}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              openStatus.isOpen ? 'bg-[#1FA36B] animate-pulse' : 'bg-rose-500'
                            }`}
                          />
                          {openStatus.label}
                          <span className="normal-case font-semibold opacity-80">
                            • {openStatus.detail}
                          </span>
                        </span>
                      );
                    })()}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Created: {exchange.createdAt || '—'} • Updated: {exchange.updatedAt || '—'}
                  </p>
                </div>
              </div>

              {isSuperAdmin && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleExchangeEnabled(exchange.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border transition-colors ${
                      exchange.enabled
                        ? 'bg-[#1FA36B] text-white border-[#1FA36B]'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {exchange.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleExchangeVerified(exchange.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border transition-colors ${
                      exchange.verified
                        ? 'bg-[#1B3FA0] text-white border-[#1B3FA0]'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {exchange.verified ? 'Verified ON' : 'Verified OFF'}
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Exchange Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profName}
                  onChange={e => setProfName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  CR Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profCr}
                  onChange={e => setProfCr(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-mono focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Contact Person Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profContact}
                  onChange={e => setProfContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  WhatsApp Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="974XXXXXXXX"
                  value={profWhatsapp}
                  onChange={e => setProfWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={profEmail}
                  onChange={e => setProfEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Main Office Location <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profLocation}
                  onChange={e => setProfLocation(e.target.value)}
                  placeholder="e.g. Doha, Qatar"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Logo URL or Upload Image
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={profLogo}
                    onChange={e => setProfLogo(e.target.value)}
                    placeholder="https://... or upload logo image"
                    className="flex-1 min-w-0 px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                  />
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Logo
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <BusinessHoursEditor
                  value={profBusinessHours}
                  onChange={setProfBusinessHours}
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================ BRANCHES TAB ============================ */}
      {activeTab === 'branches' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#0E2566]">
                Branches ({exBranches.length})
              </h3>
              <p className="text-xs text-slate-500">
                Add unlimited branches. Only enabled branches appear in Xamate app View Branches.
              </p>
            </div>
            <button
              id="btn-add-mex-branch"
              type="button"
              onClick={openAddBranch}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Branch
            </button>
          </div>

          {exBranches.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-2">
              <GitBranch className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-800">No branches added yet</p>
              <p className="text-xs text-slate-500">Add your Main Office or branch locations.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {exBranches.map(b => (
                <div
                  key={b.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-2xs flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold text-[#0E2566] truncate">{b.name}</h4>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                            b.type === 'Main Office'
                              ? 'bg-[#0E2566] text-white'
                              : 'bg-blue-50 text-[#1B3FA0]'
                          }`}
                        >
                          {b.type}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{b.location}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBranchEnabled(b.id)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase cursor-pointer shrink-0 border transition-colors ${
                        b.enabled
                          ? 'bg-[#1FA36B]/15 text-[#1FA36B] border-[#1FA36B]/30'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {b.enabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>

                  <div className="space-y-1 text-xs text-slate-600">
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {b.contactPerson} • {b.whatsapp}
                      </span>
                    </p>
                    {b.email && (
                      <p className="flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{b.email}</span>
                      </p>
                    )}
                    {b.timing && <p className="font-semibold text-slate-700">Timing: {b.timing}</p>}
                    {b.mapsLink && isSafeExternalUrl(b.mapsLink) && (
                      <a
                        href={b.mapsLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1B3FA0] font-semibold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Open Google Maps
                      </a>
                    )}
                  </div>

                  <div className="pt-3 mt-auto border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditBranch(b)}
                      className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-[#1B3FA0] text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingBranch(b)}
                      className="py-2 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================ POST RATE TAB ============================ */}
      {activeTab === 'post-rate' && (
        <div className="space-y-4">
          {/* Manual Entry vs Bulk CSV Upload Switch */}
          {!editingRate && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 shadow-xs grid grid-cols-2 gap-1.5">
              <button
                type="button"
                id="btn-rate-mode-manual"
                onClick={() => setRateEntryMode('manual')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  rateEntryMode === 'manual'
                    ? 'bg-[#0E2566] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <TrendingUp className="w-4 h-4 shrink-0" />
                <span>Manual Entry</span>
              </button>
              <button
                type="button"
                id="btn-rate-mode-csv"
                onClick={() => setRateEntryMode('csv')}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  rateEntryMode === 'csv'
                    ? 'bg-[#0E2566] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 shrink-0" />
                <span>Bulk CSV Upload</span>
              </button>
            </div>
          )}

          {rateEntryMode === 'csv' && !editingRate ? (
            <BulkRateCsvUploader
              exchange={exchange}
              branches={exBranches}
              onImported={() => setActiveTab('history')}
            />
          ) : (
            <form
              onSubmit={handleSubmitRate}
              className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0E2566] to-[#1B3FA0] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#0E2566]">
                      {editingRate ? 'Edit Rate Post' : 'Post Daily Exchange Rates'}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Rates stay live until a new enabled post is published for the same branch scope.
                    </p>
                  </div>
                </div>
                {editingRate && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRate(null);
                      setRateInputs({ PKR: '', INR: '', BDT: '', PHP: '', LKR: '', NPR: '' });
                      setRateNote('');
                      setSelectedBranchIds(['all']);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer self-start sm:self-auto"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {/* Date / Fee */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#1B3FA0]" />
                    Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={rateDate}
                    onChange={e => setRateDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none font-semibold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Transfer Fee (QAR)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={rateFee}
                      onChange={e => setRateFee(e.target.value)}
                      placeholder="15"
                      className="w-full pl-3.5 pr-12 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/60 focus:bg-white focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none font-extrabold text-slate-900 tabular-nums"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none">
                      QAR
                    </span>
                  </div>
                </div>
              </div>

              {/* Apply To Branches (Multi-Select Checkboxes) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-[#1B3FA0]" />
                    Apply To <span className="text-rose-500">*</span>
                    <span className="font-medium text-[11px] text-slate-500">
                      (Check All Branches or pick specific branches)
                    </span>
                  </label>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                      selectedBranchIds.length === 0
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-blue-50 text-[#1B3FA0]'
                    }`}
                  >
                    {isAllBranchesSelected
                      ? 'All Branches'
                      : selectedBranchIds.length === 0
                        ? 'None selected'
                        : `${selectedBranchIds.length} of ${exBranches.length} selected`}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  <label
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all select-none ${
                      isAllBranchesSelected
                        ? 'bg-[#0E2566]/5 border-[#1B3FA0] shadow-2xs'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      id="chk-branch-all"
                      checked={isAllBranchesSelected}
                      onChange={() => handleToggleBranchScope('all')}
                      className="w-4 h-4 accent-[#1B3FA0] mt-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block text-xs font-extrabold text-[#0E2566]">
                        All Branches
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        Same rate for every branch
                      </span>
                    </div>
                  </label>

                  {exBranches.map(b => {
                    const checked = !isAllBranchesSelected && selectedBranchIds.includes(b.id);
                    return (
                      <label
                        key={b.id}
                        className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-all select-none ${
                          checked
                            ? 'bg-blue-50/70 border-[#1B3FA0] shadow-2xs'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          id={`chk-branch-${b.id}`}
                          checked={checked}
                          onChange={() => handleToggleBranchScope(b.id)}
                          className="w-4 h-4 accent-[#1B3FA0] mt-0.5 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="block text-xs font-bold text-slate-900 truncate">
                            {b.name}
                          </span>
                          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                b.type === 'Main Office'
                                  ? 'bg-[#0E2566] text-white'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {b.type}
                            </span>
                            {!b.enabled && (
                              <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded">
                                Disabled
                              </span>
                            )}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Currency Rates Grid (Enhanced UI) */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-[#0E2566]">
                      Currency Rates (1 QAR = ?)
                    </label>
                    <p className="text-[11px] text-slate-500">
                      Enter payout amount per 1 Qatari Riyal
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {activeScopeRatePost && (
                      <button
                        type="button"
                        onClick={handleCopyLiveRates}
                        className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1B3FA0] border border-blue-200 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                        Copy Live
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleClearRates}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Clear
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {allCurrencyCodes.map(code => {
                    const meta = getCurrencyDisplayMeta(code, customCurrencies);
                    const liveVal = activeScopeRatePost?.rates?.[code] || 0;
                    const hasVal = Number(rateInputs[code]) > 0;
                    return (
                      <div
                        key={code}
                        className={`p-3.5 rounded-2xl border transition-all space-y-2.5 relative ${
                          hasVal
                            ? 'bg-gradient-to-br from-blue-50/60 to-white border-[#1B3FA0]/40 shadow-2xs'
                            : 'bg-slate-50/80 border-slate-200/90 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xl leading-none shrink-0" aria-hidden="true">
                              {meta.flag}
                            </span>
                            <div className="min-w-0">
                              <span className="block text-sm font-black text-[#0E2566] leading-tight">
                                {code}
                              </span>
                              <span className="block text-[10px] font-medium text-slate-500 truncate">
                                {meta.name}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {liveVal > 0 ? (
                              <span className="px-2 py-0.5 rounded-md bg-[#1FA36B]/12 text-[#1FA36B] text-[10px] font-bold tabular-nums">
                                Live: {Number(liveVal).toFixed(liveVal < 2 ? 4 : 2)}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-500 text-[10px] font-semibold">
                                No live
                              </span>
                            )}
                            {!meta.isCore && (
                              <button
                                type="button"
                                onClick={() => removeCustomCurrency(code)}
                                title={`Remove ${code}`}
                                aria-label={`Remove ${code} currency card`}
                                className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 pointer-events-none">
                            1 QAR =
                          </span>
                          <input
                            id={`input-rate-${code.toLowerCase()}`}
                            type="number"
                            inputMode="decimal"
                            step="0.0001"
                            min="0"
                            placeholder={meta.sample}
                            value={rateInputs[code] ?? ''}
                            onChange={e =>
                              setRateInputs(prev => ({ ...prev, [code]: e.target.value }))
                            }
                            className="w-full pl-16 pr-3 py-2.5 text-base border border-slate-200 rounded-xl bg-white font-black text-[#0E2566] text-right tabular-nums placeholder:font-semibold placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/30 focus:border-[#1B3FA0]"
                          />
                        </div>
                      </div>
                    );
                  })}

                  {/* Add More Country Card */}
                  <button
                    type="button"
                    id="btn-add-more-country-card"
                    onClick={() => {
                      setCountrySearch('');
                      setIsAddCountryOpen(true);
                    }}
                    className="p-4 rounded-2xl border-2 border-dashed border-[#1B3FA0]/35 hover:border-[#1B3FA0] bg-blue-50/40 hover:bg-blue-50/80 transition-all flex flex-col items-center justify-center gap-2 min-h-[118px] cursor-pointer group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#0E2566]/10 group-hover:bg-[#0E2566] text-[#0E2566] group-hover:text-white flex items-center justify-center transition-colors">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div className="text-center">
                      <span className="block text-sm font-extrabold text-[#0E2566]">
                        Add More Country
                      </span>
                      <span className="block text-[11px] font-medium text-slate-500">
                        USD, SAR, AED, GBP, EGP or custom
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Publish Footer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <label className="inline-flex items-start gap-2.5 cursor-pointer select-none p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 sm:bg-transparent sm:border-0 sm:p-0">
                  <input
                    type="checkbox"
                    checked={rateEnabled}
                    onChange={e => setRateEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#1FA36B] mt-0.5 shrink-0"
                  />
                  <span className="text-xs font-bold text-slate-700 leading-snug">
                    Publish Enabled
                    <span className="block font-medium text-[11px] text-slate-500">
                      Auto-disables older active posts for {scopeSummaryLabel} only
                    </span>
                  </span>
                </label>

                <button
                  id="btn-submit-exchange-rate"
                  type="submit"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1FA36B] hover:bg-[#178a59] active:scale-[0.99] text-white text-sm font-extrabold shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <TrendingUp className="w-4 h-4" />
                  {editingRate
                    ? !isAllBranchesSelected && selectedBranchIds.length > 1
                      ? `Save & Apply (${selectedBranchIds.length} Branches)`
                      : 'Save Rate Changes'
                    : !isAllBranchesSelected && selectedBranchIds.length > 1
                      ? `Publish to ${selectedBranchIds.length} Branches`
                      : 'Publish Rate Post'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ============================ HISTORY TAB ============================ */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {activeBranch && (
            <div className="px-4 py-2.5 bg-emerald-50/70 border-b border-emerald-200/70 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0E2566]">
                Showing rates for <span className="text-[#1FA36B]">{activeBranch.name}</span>
              </span>
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-semibold">
                <input
                  type="checkbox"
                  checked={includeAllBranchesFallback}
                  onChange={e => setIncludeAllBranchesFallback(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#1B3FA0]"
                />
                Include All-Branches fallback
              </label>
            </div>
          )}
          <div className="p-3.5 sm:p-4 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-slate-50/50">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={historySearch}
                onChange={e => setHistorySearch(e.target.value)}
                placeholder="Search by date or branch..."
                className="w-full pl-10 pr-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0]"
              />
            </div>
            <div className="grid grid-cols-3 sm:flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl shrink-0">
              {([
                { id: 'all', label: 'All', count: scopedHistoryBase.length },
                { id: 'enabled', label: 'Enabled', count: scopedHistoryBase.filter(r => r.enabled).length },
                { id: 'disabled', label: 'Disabled', count: scopedHistoryBase.filter(r => !r.enabled).length },
              ] as const).map(st => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setHistoryStatusFilter(st.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    historyStatusFilter === st.id
                      ? 'bg-[#0E2566] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>{st.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full tabular-nums ${
                      historyStatusFilter === st.id
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-300/60 text-slate-700'
                    }`}
                  >
                    {st.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <History className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-sm font-bold text-slate-800">No rate posts found</p>
              <p className="text-xs text-slate-500">Use Post New Rates to publish daily exchange rates.</p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200/80 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Branch Scope</th>
                      {allCurrencyCodes.map(c => (
                        <th key={c} className="px-3 py-3 text-right whitespace-nowrap">
                          {getCurrencyDisplayMeta(c, customCurrencies).flag} {c}
                        </th>
                      ))}
                      <th className="px-3 py-3 text-right">Fee</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredHistory.map(r => (
                      <tr key={r.id} className="hover:bg-blue-50/40 transition-colors">
                        <td className="px-4 py-3 font-extrabold text-[#0E2566] whitespace-nowrap">{r.date}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                              r.branchId === 'all'
                                ? 'bg-blue-50 text-[#1B3FA0]'
                                : 'bg-emerald-50 text-[#1FA36B]'
                            }`}
                          >
                            {r.branchId === 'all' ? (
                              <GitBranch className="w-3 h-3" />
                            ) : (
                              <MapPin className="w-3 h-3" />
                            )}
                            {r.branchId === 'all'
                              ? 'All Branches'
                              : branchNameMap.get(r.branchId) || 'Branch'}
                          </span>
                        </td>
                        {allCurrencyCodes.map(c => {
                          const val = Number(r.rates?.[c]) || 0;
                          return (
                            <td
                              key={c}
                              className={`px-3 py-3 text-right font-mono tabular-nums ${
                                val > 0 ? 'font-bold text-[#0E2566]' : 'text-slate-300'
                              }`}
                            >
                              {val > 0 ? val.toFixed(val < 2 ? 4 : 2) : '—'}
                            </td>
                          );
                        })}
                        <td className="px-3 py-3 text-right font-bold text-slate-700 whitespace-nowrap tabular-nums">
                          {Number(r.fee || 0)} QAR
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border inline-flex items-center gap-1.5 ${
                              r.enabled
                                ? 'bg-[#1FA36B]/12 text-[#1FA36B] border-[#1FA36B]/30'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                r.enabled ? 'bg-[#1FA36B]' : 'bg-slate-400'
                              }`}
                            />
                            {r.enabled ? 'Live' : 'Disabled'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            {r.enabled && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleStartEditRate(r)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#1B3FA0] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                  title="Edit prices"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  Edit Price
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleRatePostEnabled(r.id)}
                                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors"
                                  title="Disable rate post"
                                >
                                  <Power className="w-3.5 h-3.5" />
                                  Disable
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeletingRate(r)}
                              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                              title="Delete rate post"
                              aria-label="Delete rate post"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="md:hidden p-3 space-y-3 bg-slate-50/70">
                {filteredHistory.map(r => {
                  const activeCodes = allCurrencyCodes.filter(c => Number(r.rates?.[c]) > 0);
                  const emptyCodes = allCurrencyCodes.filter(c => !(Number(r.rates?.[c]) > 0));
                  const scopeLabel =
                    r.branchId === 'all'
                      ? 'All Branches'
                      : branchNameMap.get(r.branchId) || 'Branch';

                  return (
                    <div
                      key={r.id}
                      className={`bg-white rounded-2xl border shadow-2xs overflow-hidden ${
                        r.enabled ? 'border-[#1FA36B]/30' : 'border-slate-200/90'
                      }`}
                    >
                      <div
                        className={`h-1 w-full ${r.enabled ? 'bg-[#1FA36B]' : 'bg-slate-300'}`}
                      />
                      <div className="p-4 space-y-3.5">
                        {/* Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-base font-black text-[#0E2566] flex items-center gap-1.5 tracking-tight">
                              <Calendar className="w-4 h-4 text-[#1B3FA0] shrink-0" />
                              {r.date}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                  r.branchId === 'all'
                                    ? 'bg-blue-50 text-[#1B3FA0]'
                                    : 'bg-emerald-50 text-[#1FA36B]'
                                }`}
                              >
                                {r.branchId === 'all' ? (
                                  <GitBranch className="w-3 h-3" />
                                ) : (
                                  <MapPin className="w-3 h-3" />
                                )}
                                {scopeLabel}
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-bold tabular-nums">
                                Fee: {Number(r.fee || 0)} QAR
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                                {activeCodes.length} rate{activeCodes.length === 1 ? '' : 's'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase border inline-flex items-center gap-1.5 ${
                                r.enabled
                                  ? 'bg-[#1FA36B]/12 text-[#1FA36B] border-[#1FA36B]/30'
                                  : 'bg-slate-100 text-slate-500 border-slate-200'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  r.enabled ? 'bg-[#1FA36B]' : 'bg-slate-400'
                                }`}
                              />
                              {r.enabled ? 'Live' : 'Disabled'}
                            </span>
                            <button
                              type="button"
                              onClick={() => setDeletingRate(r)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-500 cursor-pointer transition-colors"
                              aria-label="Delete rate post"
                              title="Delete rate post"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Active Currency Rates */}
                        {activeCodes.length === 1 ? (
                          (() => {
                            const c = activeCodes[0];
                            const meta = getCurrencyDisplayMeta(c, customCurrencies);
                            const val = Number(r.rates[c]);
                            return (
                              <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-gradient-to-r from-[#0E2566]/5 via-blue-50/50 to-emerald-50/40 border border-[#1B3FA0]/20">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="text-2xl leading-none shrink-0">{meta.flag}</span>
                                  <div className="min-w-0">
                                    <p className="text-sm font-black text-[#0E2566] leading-tight">{c}</p>
                                    <p className="text-[11px] text-slate-500 truncate">{meta.name}</p>
                                  </div>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    1 QAR =
                                  </p>
                                  <p className="text-xl font-black text-[#0E2566] tabular-nums leading-tight">
                                    {val.toFixed(val < 2 ? 4 : 2)}
                                  </p>
                                </div>
                              </div>
                            );
                          })()
                        ) : (
                          <div className="grid grid-cols-2 gap-2">
                            {activeCodes.map(c => {
                              const meta = getCurrencyDisplayMeta(c, customCurrencies);
                              const val = Number(r.rates[c]);
                              return (
                                <div
                                  key={c}
                                  className="p-2.5 rounded-xl bg-gradient-to-br from-blue-50/60 to-white border border-[#1B3FA0]/20 flex items-center justify-between gap-2"
                                >
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-lg leading-none shrink-0">{meta.flag}</span>
                                    <span className="text-xs font-black text-[#0E2566]">{c}</span>
                                  </div>
                                  <span className="text-sm font-black text-[#0E2566] tabular-nums">
                                    {val.toFixed(val < 2 ? 4 : 2)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {emptyCodes.length > 0 && (
                          <p className="text-[11px] text-slate-400 font-medium leading-snug">
                            Not set: {emptyCodes.join(', ')}
                          </p>
                        )}

                        {r.enabled && (
                          <div className="pt-2.5 border-t border-slate-100 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => handleStartEditRate(r)}
                              className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-blue-50 text-[#0E2566] hover:text-[#1B3FA0] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit Price
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleRatePostEnabled(r.id)}
                              className="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/70 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <Power className="w-3.5 h-3.5" />
                              Disable
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* ============================ VISITOR ANALYTICS TAB ============================ */}
      {activeTab === 'analytics' && (
        <ExchangeAnalyticsPanel
          exchange={exchange}
          branches={exBranches}
          selectedBranchId={selectedBranchId}
          onSelectBranch={(id) => setSelectedBranchId(id)}
        />
      )}

      {/* ============================ MONTHLY PDF TAB ============================ */}
      {activeTab === 'pdf' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#0E2566] text-white shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#0E2566]">
                Monthly Rate Report (Printable A4 PDF)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Includes exchange profile, CR number, contact details, date-wise PKR/INR/BDT/PHP/LKR/NPR rates, fees, and statuses with Xamate blue branding.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Month</label>
              <select
                value={pdfMonth}
                onChange={e => setPdfMonth(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white font-semibold"
              >
                {MONTH_OPTIONS.map((m, idx) => (
                  <option key={m} value={idx + 1}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Year</label>
              <input
                type="number"
                min="2024"
                max="2035"
                value={pdfYear}
                onChange={e => setPdfYear(Number(e.target.value) || nowDate.getFullYear())}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl font-bold"
              />
            </div>

            <button
              id="btn-download-exchange-pdf"
              type="button"
              onClick={handleDownloadPdf}
              className="w-full px-5 py-2.5 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <FileDown className="w-4 h-4" />
              Download PDF ({monthFilteredPosts.length})
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-[#1B3FA0] shrink-0" />
            <span>
              <strong>{monthFilteredPosts.length}</strong> rate post(s) found for{' '}
              <strong>
                {MONTH_OPTIONS[pdfMonth - 1]} {pdfYear}
              </strong>
              .
            </span>
          </div>
        </div>
      )}

      {/* Add / Edit Branch Modal */}
      <Modal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        title={editingBranch ? 'Edit Branch' : 'Add Branch'}
        subtitle={exchange.name}
        maxWidth="lg"
      >
        <form key={editingBranch?.id || 'new-branch'} onSubmit={handleSaveBranch} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Branch Name *</label>
              <input
                type="text"
                required
                value={brName}
                onChange={e => setBrName(e.target.value)}
                placeholder="e.g. Al Sadd Branch"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Type *</label>
              <select
                value={brType}
                onChange={e => setBrType(e.target.value as 'Main Office' | 'Branch')}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white font-semibold"
              >
                <option value="Main Office">Main Office</option>
                <option value="Branch">Branch</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Location / Area / City *
              </label>
              <input
                type="text"
                required
                value={brLocation}
                onChange={e => setBrLocation(e.target.value)}
                placeholder="e.g. Al Sadd Street, Doha, Qatar"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Google Maps Link (Optional)
              </label>
              <input
                type="url"
                value={brMaps}
                onChange={e => setBrMaps(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Branch Timing</label>
              <input type="text" value={brTiming} onChange={e => setBrTiming(e.target.value)} placeholder="e.g. Mon-Sat 9:00 AM - 10:00 PM, Fri 4:00 PM - 10:00 PM" className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl" />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Contact Person *</label>
              <input
                type="text"
                required
                value={brContact}
                onChange={e => setBrContact(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Number *</label>
              <input
                type="tel"
                required
                value={brWhatsapp}
                onChange={e => setBrWhatsapp(e.target.value)}
                placeholder="974XXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email (Optional)</label>
              <input
                type="email"
                value={brEmail}
                onChange={e => setBrEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl"
              />
            </div>

            <div className="flex items-end pb-1">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={brEnabled}
                  onChange={e => setBrEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#1FA36B]"
                />
                <span className="text-xs font-bold text-slate-800">Status: Enabled</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsBranchModalOpen(false)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-sm font-semibold cursor-pointer"
            >
              {editingBranch ? 'Save Branch' : 'Create Branch'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Branch Confirmation Modal */}
      <Modal
        isOpen={!!deletingBranch}
        onClose={() => setDeletingBranch(null)}
        title="Delete Branch"
        subtitle={deletingBranch?.name || ''}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Delete branch <strong>{deletingBranch?.name}</strong> and its branch-specific rate posts?
          </p>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setDeletingBranch(null)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (deletingBranch) deleteBranch(deletingBranch.id);
                setDeletingBranch(null);
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              Delete Branch
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Rate Post Confirmation Modal */}
      <Modal
        isOpen={!!deletingRate}
        onClose={() => setDeletingRate(null)}
        title="Delete Rate Post"
        subtitle={deletingRate?.date || ''}
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Delete this rate post permanently? Live app rates will update immediately.
          </p>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setDeletingRate(null)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (deletingRate) deleteRatePost(deletingRate.id);
                setDeletingRate(null);
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              Delete Rate
            </button>
          </div>
        </div>
      </Modal>

      {/* Add More Country / Currency Card Modal */}
      <Modal
        isOpen={isAddCountryOpen}
        onClose={() => setIsAddCountryOpen(false)}
        title="Add Country / Currency Card"
        subtitle="Tap a popular country or create your own custom currency"
        maxWidth="lg"
      >
        <div className="space-y-5">
          {/* Quick Pick Popular Countries */}
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={countrySearch}
                onChange={e => setCountrySearch(e.target.value)}
                placeholder="Search country or code (e.g. Saudi, USD, Egypt, Kenya)..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto pr-1">
              {filteredPopularCurrencies.map(item => {
                const alreadyAdded = allCurrencyCodes.includes(item.code.toUpperCase());
                return (
                  <button
                    key={item.code}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => {
                      addCustomCurrency(item);
                      setIsAddCountryOpen(false);
                    }}
                    className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                      alreadyAdded
                        ? 'bg-emerald-50/70 border-emerald-200 opacity-75 cursor-default'
                        : 'bg-white hover:bg-blue-50 hover:border-[#1B3FA0] border-slate-200 cursor-pointer'
                    }`}
                  >
                    <span className="text-lg leading-none shrink-0">{item.flag}</span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-xs font-black text-[#0E2566] leading-tight">
                        {item.code}
                      </span>
                      <span className="block text-[10px] text-slate-500 truncate">
                        {item.country}
                      </span>
                    </div>
                    {alreadyAdded ? (
                      <Check className="w-3.5 h-3.5 text-[#1FA36B] shrink-0" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-[#1B3FA0] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Country Form */}
          <form onSubmit={handleCreateCustomCurrency} className="pt-4 border-t border-slate-200 space-y-3">
            <p className="text-xs font-black uppercase tracking-wider text-[#0E2566]">
              Or Add Custom Country
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Code *</label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={newCurCode}
                  onChange={e => setNewCurCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                  placeholder="CAD"
                  className="w-full px-3 py-2 text-sm font-mono font-bold border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Flag</label>
                <input
                  type="text"
                  maxLength={4}
                  value={newCurFlag}
                  onChange={e => setNewCurFlag(e.target.value)}
                  placeholder="🇨🇦"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Country *</label>
                <input
                  type="text"
                  required
                  value={newCurCountry}
                  onChange={e => setNewCurCountry(e.target.value)}
                  placeholder="Canada"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Currency Name</label>
                <input
                  type="text"
                  value={newCurName}
                  onChange={e => setNewCurName(e.target.value)}
                  placeholder="Canadian Dollar"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
                />
              </div>
            </div>
            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddCountryOpen(false)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Close
              </button>
              <button
                type="submit"
                id="btn-save-custom-country"
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#0E2566] hover:bg-[#1B3FA0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Country Card
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};
