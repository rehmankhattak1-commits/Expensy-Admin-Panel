import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  CustomExchangeCurrency,
  DayBusinessHours,
  ExchangeCurrencyRates,
  MoneyExchange,
  MoneyExchangeBranch,
  MoneyExchangeDailyMetric,
  MoneyExchangeRatePost,
  MoneyExchangeSubscriptionSettings,
  PublishedExchangeRateItem,
} from '../types';

export type ExchangeWorkspaceTab =
  | 'profile'
  | 'branches'
  | 'post-rate'
  | 'history'
  | 'analytics'
  | 'pdf';
import {
  DEFAULT_MONEY_EXCHANGE_SETTINGS,
  EXCHANGE_CURRENCIES,
  buildPublishedExchangeRates,
  formatDisplayTimestamp,
  normalizeWhatsappDigits,
  sanitizeBusinessHours,
  sanitizeExchangeRates,
} from '../utils/exchangeRates';
import { supabase } from '../lib/supabase';
import { getSharedAdminState, setSharedAdminStateCache } from '../lib/adminStateCache';
import { useApp } from './AppContext';

export interface MoneyExchangeSignupInput {
  name: string;
  crNumber: string;
  contactPerson: string;
  whatsapp: string;
  email: string;
  password: string;
  mainOfficeLocation: string;
  officeType: 'Main Office' | 'Branch';
  firstBranchLocation?: string;
  logo?: string;
  autoApprove?: boolean;
  preferredPlan?: 'trial' | 'monthly' | 'six_month' | 'yearly';
  businessHours?: DayBusinessHours[];
}

export interface AddBranchInput {
  exchangeId: string;
  name: string;
  location: string;
  mapsLink?: string;
  timing?: string;
  contactPerson: string;
  whatsapp: string;
  email?: string;
  type: 'Main Office' | 'Branch';
  enabled?: boolean;
}

export interface AddRatePostInput {
  exchangeId: string;
  date: string;
  branchId: string; // 'all' or specific branch ID
  rates: ExchangeCurrencyRates;
  fee: number;
  note: string;
  enabled?: boolean;
}

interface MoneyExchangeContextType {
  exchanges: MoneyExchange[];
  branches: MoneyExchangeBranch[];
  ratePosts: MoneyExchangeRatePost[];
  analyticsMetrics: MoneyExchangeDailyMetric[];
  subscriptionSettings: MoneyExchangeSubscriptionSettings;
  publishedExchangeRates: PublishedExchangeRateItem[];
  exchangeRatesUpdatedAt: string | null;
  loading: boolean;
  syncing: boolean;
  activeExchangeId: string;
  setActiveExchangeId: (id: string) => void;
  activeExchange: MoneyExchange | undefined;
  activeExchangeBranches: MoneyExchangeBranch[];
  selectedBranchId: string; // 'all' or specific branch ID
  setSelectedBranchId: (id: string) => void;
  requestedWorkspaceTab: ExchangeWorkspaceTab | null;
  requestWorkspaceTab: (tab: ExchangeWorkspaceTab | null) => void;
  pendingExchangesCount: number;
  syncFromSupabase: (showToast?: boolean) => Promise<void>;
  addExchange: (input: MoneyExchangeSignupInput) => MoneyExchange;
  updateExchange: (id: string, updates: Partial<MoneyExchange>) => void;
  deleteExchange: (id: string) => void;
  toggleExchangeEnabled: (id: string, nextEnabled?: boolean) => void;
  toggleExchangeVerified: (id: string, nextVerified?: boolean) => void;
  approveExchange: (id: string) => void;
  rejectExchange: (id: string, reason?: string) => void;
  grantFreeTrial: (id: string, days: number) => void;
  markSubscriptionPaid: (id: string, planType: 'monthly' | 'yearly') => void;
  markSubscriptionUnpaid: (id: string) => void;
  setManualOverride: (id: string, override: boolean) => void;
  requestRenewal: (id: string) => void;
  updateSubscriptionSettings: (updates: Partial<MoneyExchangeSubscriptionSettings>) => void;
  addBranch: (input: AddBranchInput) => MoneyExchangeBranch;
  updateBranch: (id: string, updates: Partial<MoneyExchangeBranch>) => void;
  deleteBranch: (id: string) => void;
  toggleBranchEnabled: (id: string, nextEnabled?: boolean) => void;
  addRatePost: (input: AddRatePostInput) => MoneyExchangeRatePost;
  bulkAddRatePosts: (inputs: AddRatePostInput[], toastMessage?: string) => MoneyExchangeRatePost[];
  updateRatePost: (
    id: string,
    updates: Partial<MoneyExchangeRatePost>,
    extraBranchIds?: string[]
  ) => void;
  deleteRatePost: (id: string) => void;
  toggleRatePostEnabled: (id: string, nextEnabled?: boolean) => void;
  customCurrencies: CustomExchangeCurrency[];
  addCustomCurrency: (currency: CustomExchangeCurrency) => void;
  removeCustomCurrency: (code: string) => void;
}

const MoneyExchangeContext = createContext<MoneyExchangeContextType | undefined>(undefined);

const ACTIVE_EXCHANGE_STORAGE_KEY = 'xamate_active_money_exchange_id';

const addDaysIso = (baseDateStr: string, days: number): string => {
  const parts = baseDateStr.split('-').map(Number);
  const date =
    parts.length === 3 && parts.every(Number.isFinite)
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
      : new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().split('T')[0];
};

const addMonthsIso = (baseDateStr: string, months: number): string => {
  const parts = baseDateStr.split('-').map(Number);
  const date =
    parts.length === 3 && parts.every(Number.isFinite)
      ? new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]))
      : new Date();
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().split('T')[0];
};

async function fetchAdminPanelState(options?: {
  force?: boolean;
  onlyIfChanged?: boolean;
}): Promise<{ value: Record<string, any> | null; changed: boolean }> {
  const result = await getSharedAdminState(options);
  return { value: result.value, changed: result.changed };
}

export const MoneyExchangeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { addToast, currentUser, role } = useApp();

  const [exchanges, setExchanges] = useState<MoneyExchange[]>([]);
  const [branches, setBranches] = useState<MoneyExchangeBranch[]>([]);
  const [ratePosts, setRatePosts] = useState<MoneyExchangeRatePost[]>([]);
  const [analyticsMetrics, setAnalyticsMetrics] = useState<MoneyExchangeDailyMetric[]>([]);
  const [subscriptionSettings, setSubscriptionSettings] = useState<MoneyExchangeSubscriptionSettings>(
    DEFAULT_MONEY_EXCHANGE_SETTINGS
  );
  const [exchangeRatesUpdatedAt, setExchangeRatesUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [activeExchangeId, setActiveExchangeIdState] = useState<string>(() => {
    try {
      return localStorage.getItem(ACTIVE_EXCHANGE_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [requestedWorkspaceTab, requestWorkspaceTab] = useState<ExchangeWorkspaceTab | null>(null);

  const lastLocalWriteRef = useRef<number>(0);
  const hasHydratedRef = useRef<boolean>(false);

  const exchangesRef = useRef(exchanges);
  const branchesRef = useRef(branches);
  const ratePostsRef = useRef(ratePosts);
  const settingsRef = useRef(subscriptionSettings);

  useEffect(() => { exchangesRef.current = exchanges; }, [exchanges]);
  useEffect(() => { branchesRef.current = branches; }, [branches]);
  useEffect(() => { ratePostsRef.current = ratePosts; }, [ratePosts]);
  useEffect(() => { settingsRef.current = subscriptionSettings; }, [subscriptionSettings]);

  // Keep activeExchangeId synced when logged in as money_exchange
  useEffect(() => {
    if (role === 'money_exchange' && currentUser?.moneyExchangeId) {
      setActiveExchangeIdState(currentUser.moneyExchangeId);
    }
  }, [role, currentUser?.moneyExchangeId]);

  const setActiveExchangeId = (id: string) => {
    setActiveExchangeIdState(id);
    try {
      localStorage.setItem(ACTIVE_EXCHANGE_STORAGE_KEY, id);
    } catch {
      // ignore storage errors
    }
  };

  const publishedExchangeRates = useMemo(
    () => buildPublishedExchangeRates(exchanges, branches, ratePosts, subscriptionSettings),
    [exchanges, branches, ratePosts, subscriptionSettings]
  );

  /**
   * Safe read-merge-write into Supabase app_settings.admin_panel_state.
   * Updates ONLY Money Exchange keys + exchangeRates + exchangeRatesUpdatedAt,
   * preserving stores, flyers, saleItems, coupons, offerBanners, tour data, push data, etc.
   */
  const persistToSupabase = useCallback(
    async (
      nextExchanges: MoneyExchange[],
      nextBranches: MoneyExchangeBranch[],
      nextRates: MoneyExchangeRatePost[],
      nextSettings: MoneyExchangeSubscriptionSettings
    ): Promise<boolean> => {
      setSyncing(true);
      lastLocalWriteRef.current = Date.now();
      try {
        const { value: remote } = await fetchAdminPanelState({ onlyIfChanged: true });
        if (remote === null) {
          addToast('error', 'Could not reach Supabase to sync Money Exchange data.');
          return false;
        }
        const nowDisplay = formatDisplayTimestamp();
        const published = buildPublishedExchangeRates(
          nextExchanges,
          nextBranches,
          nextRates,
          nextSettings
        );
        const mergedState = {
          ...remote,
          moneyExchanges: nextExchanges,
          moneyExchangeBranches: nextBranches,
          moneyExchangeRates: nextRates,
          moneyExchangeSettings: nextSettings,
          exchangeRates: published,
          exchangeRatesUpdatedAt: nowDisplay,
        };
        const { data: savedData, error } = await supabase
          .from('app_settings')
          .upsert(
            [{ key: 'admin_panel_state', value: mergedState }],
            { onConflict: 'key' }
          )
          .select('updated_at');
        if (error) {
          addToast('error', `Supabase sync failed: ${error.message}`);
          return false;
        }
        setSharedAdminStateCache(mergedState, savedData?.[0]?.updated_at ?? null);
        setExchangeRatesUpdatedAt(nowDisplay);
        return true;
      } catch (err) {
        addToast(
          'error',
          err instanceof Error ? err.message : 'Failed to save Money Exchange data to Supabase.'
        );
        return false;
      } finally {
        setSyncing(false);
      }
    },
    [addToast]
  );

  const syncFromSupabase = useCallback(
    async (showToast = false) => {
      if (!showToast && Date.now() - lastLocalWriteRef.current < 3000) {
        return;
      }
      const isInitialLoad = !hasHydratedRef.current;
      setSyncing(true);
      try {
        const { value: remote, changed } = await fetchAdminPanelState({
          force: showToast,
          onlyIfChanged: !showToast && !isInitialLoad,
        });
        if (!remote) {
          if (showToast) {
            addToast('warning', 'Could not reach Supabase to sync Money Exchange data.');
          }
          return;
        }
        hasHydratedRef.current = true;
        if (!showToast && !isInitialLoad && !changed) {
          return;
        }
        const remoteExchanges: MoneyExchange[] = Array.isArray(remote.moneyExchanges)
          ? remote.moneyExchanges
          : [];
        const remoteBranches: MoneyExchangeBranch[] = Array.isArray(remote.moneyExchangeBranches)
          ? remote.moneyExchangeBranches
          : [];
        const remoteRates: MoneyExchangeRatePost[] = Array.isArray(remote.moneyExchangeRates)
          ? remote.moneyExchangeRates
          : [];
        const remoteAnalytics: MoneyExchangeDailyMetric[] = Array.isArray(
          remote.moneyExchangeAnalytics
        )
          ? remote.moneyExchangeAnalytics
              .filter((m: any) => m && typeof m === 'object' && m.exchangeId && m.date)
              .map((m: any) => ({
                id: String(m.id || `${m.exchangeId}::${m.branchId || 'all'}::${m.date}`),
                exchangeId: String(m.exchangeId),
                branchId: String(m.branchId || 'all'),
                date: String(m.date).slice(0, 10),
                rateViews: Math.max(0, Number(m.rateViews) || 0),
                whatsappClicks: Math.max(0, Number(m.whatsappClicks) || 0),
                locationClicks: Math.max(0, Number(m.locationClicks) || 0),
                updatedAt: typeof m.updatedAt === 'string' ? m.updatedAt : undefined,
              }))
          : [];
        const rawSettings = remote.moneyExchangeSettings;
        const isLegacyQarDefault =
          rawSettings &&
          Math.abs(Number(rawSettings.monthlyPriceQar) - 137.3626) < 0.001 &&
          (rawSettings.yearlyPriceQar === null || rawSettings.yearlyPriceQar === undefined);
        const remoteSettings: MoneyExchangeSubscriptionSettings =
          rawSettings && typeof rawSettings === 'object'
            ? {
                ...DEFAULT_MONEY_EXCHANGE_SETTINGS,
                ...rawSettings,
                monthlyPriceQar: isLegacyQarDefault
                  ? DEFAULT_MONEY_EXCHANGE_SETTINGS.monthlyPriceQar
                  : Number(rawSettings.monthlyPriceQar) || DEFAULT_MONEY_EXCHANGE_SETTINGS.monthlyPriceQar,
                yearlyPriceQar: isLegacyQarDefault
                  ? DEFAULT_MONEY_EXCHANGE_SETTINGS.yearlyPriceQar
                  : rawSettings.yearlyPriceQar !== undefined
                    ? rawSettings.yearlyPriceQar
                    : DEFAULT_MONEY_EXCHANGE_SETTINGS.yearlyPriceQar,
                conversionRatesFromQar: {
                  ...DEFAULT_MONEY_EXCHANGE_SETTINGS.conversionRatesFromQar,
                  ...(rawSettings.conversionRatesFromQar || {}),
                },
              }
            : DEFAULT_MONEY_EXCHANGE_SETTINGS;

        setExchanges(remoteExchanges);
        setBranches(remoteBranches);
        setRatePosts(remoteRates);
        setAnalyticsMetrics(remoteAnalytics);
        setSubscriptionSettings(remoteSettings);
        if (typeof remote.exchangeRatesUpdatedAt === 'string') {
          setExchangeRatesUpdatedAt(remote.exchangeRatesUpdatedAt);
        }
        if (showToast) {
          const pending = remoteExchanges.filter(e => e.approvalStatus === 'pending').length;
          addToast(
            'success',
            `Synced ${remoteExchanges.length} exchange(s) (${pending} pending approval).`
          );
        }
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    void syncFromSupabase(false);
  }, [syncFromSupabase]);

  // Keep live across tabs/devices
  useEffect(() => {
    const handleSync = () => {
      if (document.visibilityState === 'visible') {
        void syncFromSupabase(false);
      }
    };
    const interval = setInterval(handleSync, 45000);
    window.addEventListener('focus', handleSync);
    document.addEventListener('visibilitychange', handleSync);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleSync);
      document.removeEventListener('visibilitychange', handleSync);
    };
  }, [syncFromSupabase]);

  const activeExchange = useMemo(() => {
    if (role === 'money_exchange' && currentUser?.moneyExchangeId) {
      return exchanges.find(e => e.id === currentUser.moneyExchangeId);
    }
    return exchanges.find(e => e.id === activeExchangeId) || exchanges[0];
  }, [exchanges, activeExchangeId, role, currentUser?.moneyExchangeId]);

  const activeExchangeBranches = useMemo(
    () => (activeExchange ? branches.filter(b => b.exchangeId === activeExchange.id) : []),
    [branches, activeExchange]
  );

  // Reset selected branch if it no longer belongs to activeExchange
  useEffect(() => {
    if (selectedBranchId !== 'all' && !activeExchangeBranches.some(b => b.id === selectedBranchId)) {
      setSelectedBranchId('all');
    }
  }, [activeExchangeBranches, selectedBranchId]);

  const pendingExchangesCount = useMemo(
    () => exchanges.filter(e => e.approvalStatus === 'pending').length,
    [exchanges]
  );

  // ==========================================
  // EXCHANGE HOUSE CRUD & APPROVAL
  // ==========================================

  const addExchange = (input: MoneyExchangeSignupInput): MoneyExchange => {
    const id = `mex_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const now = formatDisplayTimestamp();
    const today = new Date().toISOString().split('T')[0];
    const autoApprove = Boolean(input.autoApprove);

    const newExchange: MoneyExchange = {
      id,
      name: input.name.trim(),
      logo: input.logo?.trim() || undefined,
      crNumber: input.crNumber.trim(),
      contactPerson: input.contactPerson.trim(),
      whatsapp: normalizeWhatsappDigits(input.whatsapp),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      mainOfficeLocation: input.mainOfficeLocation.trim(),
      officeType: input.officeType,
      enabled: autoApprove,
      approvalStatus: autoApprove ? 'approved' : 'pending',
      verified: false,
      createdAt: today,
      updatedAt: now,
      subscriptionPlan: input.preferredPlan || (autoApprove ? 'trial' : 'none'),
      subscriptionStart: autoApprove ? today : undefined,
      subscriptionEnd: autoApprove
        ? addDaysIso(today, settingsRef.current.defaultTrialDays || 14)
        : undefined,
      subscriptionPaymentStatus: autoApprove
        ? 'trial'
        : input.preferredPlan === 'trial'
          ? 'trial'
          : 'unpaid',
      manualOverrideEnabled: false,
      ...(input.businessHours && input.businessHours.length > 0
        ? { businessHours: sanitizeBusinessHours(input.businessHours) }
        : {}),
    };

    const nextExchanges = [newExchange, ...exchangesRef.current];
    let nextBranches = branchesRef.current;

    // Create initial office/branch entry cleanly
    const firstBranchLoc =
      input.firstBranchLocation?.trim() || input.mainOfficeLocation.trim();
    const mainBranch: MoneyExchangeBranch = {
      id: `mxb_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      exchangeId: id,
      name: input.officeType === 'Main Office' ? 'Main Office' : 'First Branch',
      location: firstBranchLoc,
      contactPerson: input.contactPerson.trim(),
      whatsapp: normalizeWhatsappDigits(input.whatsapp),
      email: input.email.trim().toLowerCase(),
      type: input.officeType,
      enabled: true,
      ...(input.businessHours && input.businessHours.length > 0
        ? { businessHours: sanitizeBusinessHours(input.businessHours) }
        : {}),
      createdAt: today,
      updatedAt: now,
    };
    nextBranches = [mainBranch, ...branchesRef.current];

    setExchanges(nextExchanges);
    setBranches(nextBranches);
    void persistToSupabase(nextExchanges, nextBranches, ratePostsRef.current, settingsRef.current);

    addToast(
      autoApprove ? 'success' : 'info',
      autoApprove
        ? `Exchange "${newExchange.name}" created and enabled.`
        : `Exchange "${newExchange.name}" submitted for Super Admin approval.`
    );
    return newExchange;
  };

  const updateExchange = (id: string, updates: Partial<MoneyExchange>) => {
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id
        ? {
            ...ex,
            ...updates,
            whatsapp:
              updates.whatsapp !== undefined
                ? normalizeWhatsappDigits(updates.whatsapp)
                : ex.whatsapp,
            email: updates.email !== undefined ? updates.email.trim().toLowerCase() : ex.email,
            updatedAt: now,
          }
        : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast('success', 'Exchange profile updated & synced to Supabase.');
  };

  const deleteExchange = (id: string) => {
    const target = exchangesRef.current.find(e => e.id === id);
    const nextExchanges = exchangesRef.current.filter(e => e.id !== id);
    const nextBranches = branchesRef.current.filter(b => b.exchangeId !== id);
    const nextRates = ratePostsRef.current.filter(r => r.exchangeId !== id);
    setExchanges(nextExchanges);
    setBranches(nextBranches);
    setRatePosts(nextRates);
    void persistToSupabase(nextExchanges, nextBranches, nextRates, settingsRef.current);
    addToast('info', `Deleted exchange "${target?.name || id}" and updated app rates.`);
  };

  const toggleExchangeEnabled = (id: string, nextEnabled?: boolean) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const finalEnabled = nextEnabled !== undefined ? nextEnabled : !target.enabled;
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id ? { ...ex, enabled: finalEnabled, updatedAt: now } : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast(
      finalEnabled ? 'success' : 'info',
      `"${target.name}" ${finalEnabled ? 'enabled' : 'disabled'} — app data updated.`
    );
  };

  const toggleExchangeVerified = (id: string, nextVerified?: boolean) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const finalVerified = nextVerified !== undefined ? nextVerified : !target.verified;
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id ? { ...ex, verified: finalVerified, updatedAt: now } : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast(
      'success',
      `"${target.name}" verified badge ${finalVerified ? 'turned ON' : 'turned OFF'}.`
    );
  };

  const approveExchange = (id: string) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const now = formatDisplayTimestamp();
    const today = new Date().toISOString().split('T')[0];
    const trialDays = settingsRef.current.defaultTrialDays || 14;
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id
        ? {
            ...ex,
            approvalStatus: 'approved' as const,
            enabled: true,
            rejectionReason: undefined,
            subscriptionPlan: ex.subscriptionPlan === 'none' ? ('trial' as const) : ex.subscriptionPlan,
            subscriptionStart: ex.subscriptionStart || today,
            subscriptionEnd: ex.subscriptionEnd || addDaysIso(today, trialDays),
            subscriptionPaymentStatus:
              ex.subscriptionPaymentStatus === 'unpaid' && ex.subscriptionPlan === 'none'
                ? ('trial' as const)
                : ex.subscriptionPaymentStatus,
            updatedAt: now,
          }
        : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast('success', `"${target.name}" approved and enabled.`);
  };

  const rejectExchange = (id: string, reason?: string) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id
        ? {
            ...ex,
            approvalStatus: 'rejected' as const,
            enabled: false,
            rejectionReason: reason?.trim() || 'Application did not meet verification requirements.',
            updatedAt: now,
          }
        : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast('warning', `"${target.name}" rejected.`);
  };

  // ==========================================
  // SUBSCRIPTION CONTROLS
  // ==========================================

  const grantFreeTrial = (id: string, days: number) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const today = new Date().toISOString().split('T')[0];
    const now = formatDisplayTimestamp();
    const safeDays = Math.max(1, Math.round(Number(days) || 14));
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id
        ? {
            ...ex,
            subscriptionPlan: 'trial' as const,
            subscriptionStart: today,
            subscriptionEnd: addDaysIso(today, safeDays),
            subscriptionPaymentStatus: 'trial' as const,
            renewalRequestedAt: undefined,
            updatedAt: now,
          }
        : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast('success', `Granted ${safeDays}-day free trial to "${target.name}".`);
  };

  const markSubscriptionPaid = (id: string, planType: 'monthly' | 'yearly') => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const today = new Date().toISOString().split('T')[0];
    const now = formatDisplayTimestamp();
    const nextEnd = addMonthsIso(today, planType === 'yearly' ? 12 : 1);
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id
        ? {
            ...ex,
            subscriptionPlan: planType,
            subscriptionStart: today,
            subscriptionEnd: nextEnd,
            subscriptionPaymentStatus: 'paid' as const,
            enabled: ex.approvalStatus === 'approved' ? true : ex.enabled,
            renewalRequestedAt: undefined,
            updatedAt: now,
          }
        : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast(
      'success',
      `Marked "${target.name}" as Paid (${planType === 'yearly' ? 'Yearly' : 'Monthly'} until ${nextEnd}).`
    );
  };

  const markSubscriptionUnpaid = (id: string) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id
        ? {
            ...ex,
            subscriptionPaymentStatus: 'unpaid' as const,
            updatedAt: now,
          }
        : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast('warning', `Marked "${target.name}" subscription as Unpaid — removed from live app if required.`);
  };

  const setManualOverride = (id: string, override: boolean) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id ? { ...ex, manualOverrideEnabled: override, updatedAt: now } : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast(
      'info',
      `Manual live override ${override ? 'ENABLED' : 'DISABLED'} for "${target.name}".`
    );
  };

  const requestRenewal = (id: string) => {
    const target = exchangesRef.current.find(e => e.id === id);
    if (!target) return;
    const now = formatDisplayTimestamp();
    const nextExchanges = exchangesRef.current.map(ex =>
      ex.id === id ? { ...ex, renewalRequestedAt: now, updatedAt: now } : ex
    );
    setExchanges(nextExchanges);
    void persistToSupabase(nextExchanges, branchesRef.current, ratePostsRef.current, settingsRef.current);
    addToast('success', 'Renewal request sent to Super Admin.');
  };

  const updateSubscriptionSettings = (updates: Partial<MoneyExchangeSubscriptionSettings>) => {
    const nextSettings: MoneyExchangeSubscriptionSettings = {
      ...settingsRef.current,
      ...updates,
      conversionRatesFromQar: {
        ...settingsRef.current.conversionRatesFromQar,
        ...(updates.conversionRatesFromQar || {}),
      },
      updatedAt: formatDisplayTimestamp(),
    };
    setSubscriptionSettings(nextSettings);
    void persistToSupabase(exchangesRef.current, branchesRef.current, ratePostsRef.current, nextSettings);
    addToast('success', 'Subscription settings saved & synced to Supabase.');
  };

  // ==========================================
  // BRANCH CRUD
  // ==========================================

  const addBranch = (input: AddBranchInput): MoneyExchangeBranch => {
    const now = formatDisplayTimestamp();
    const today = new Date().toISOString().split('T')[0];
    const newBranch: MoneyExchangeBranch = {
      id: `mxb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      exchangeId: input.exchangeId,
      name: input.name.trim(),
      location: input.location.trim(),
      mapsLink: input.mapsLink?.trim() || undefined,
      timing: input.timing?.trim() || undefined,
      contactPerson: input.contactPerson.trim(),
      whatsapp: normalizeWhatsappDigits(input.whatsapp),
      email: input.email?.trim() || undefined,
      type: input.type,
      enabled: input.enabled ?? true,
      createdAt: today,
      updatedAt: now,
    };
    const nextBranches = [newBranch, ...branchesRef.current];
    setBranches(nextBranches);
    void persistToSupabase(exchangesRef.current, nextBranches, ratePostsRef.current, settingsRef.current);
    addToast('success', `Branch "${newBranch.name}" added & synced.`);
    return newBranch;
  };

  const updateBranch = (id: string, updates: Partial<MoneyExchangeBranch>) => {
    const now = formatDisplayTimestamp();
    const nextBranches = branchesRef.current.map(b =>
      b.id === id
        ? {
            ...b,
            ...updates,
            whatsapp:
              updates.whatsapp !== undefined
                ? normalizeWhatsappDigits(updates.whatsapp)
                : b.whatsapp,
            updatedAt: now,
          }
        : b
    );
    setBranches(nextBranches);
    void persistToSupabase(exchangesRef.current, nextBranches, ratePostsRef.current, settingsRef.current);
    addToast('success', 'Branch updated & synced.');
  };

  const deleteBranch = (id: string) => {
    const target = branchesRef.current.find(b => b.id === id);
    const nextBranches = branchesRef.current.filter(b => b.id !== id);
    // Remove branch-specific rate posts for deleted branch
    const nextRates = ratePostsRef.current.filter(r => r.branchId !== id);
    setBranches(nextBranches);
    setRatePosts(nextRates);
    void persistToSupabase(exchangesRef.current, nextBranches, nextRates, settingsRef.current);
    addToast('info', `Deleted branch "${target?.name || id}".`);
  };

  const toggleBranchEnabled = (id: string, nextEnabled?: boolean) => {
    const target = branchesRef.current.find(b => b.id === id);
    if (!target) return;
    const finalEnabled = nextEnabled !== undefined ? nextEnabled : !target.enabled;
    const now = formatDisplayTimestamp();
    const nextBranches = branchesRef.current.map(b =>
      b.id === id ? { ...b, enabled: finalEnabled, updatedAt: now } : b
    );
    setBranches(nextBranches);
    void persistToSupabase(exchangesRef.current, nextBranches, ratePostsRef.current, settingsRef.current);
    addToast(
      finalEnabled ? 'success' : 'info',
      `Branch "${target.name}" ${finalEnabled ? 'enabled' : 'disabled'}.`
    );
  };

  // ==========================================
  // RATE POST CRUD (with scope-specific auto-disable!)
  // ==========================================

  const addRatePost = (input: AddRatePostInput): MoneyExchangeRatePost => {
    const now = formatDisplayTimestamp();
    const isEnabled = input.enabled ?? true;
    const newPost: MoneyExchangeRatePost = {
      id: `mxr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      exchangeId: input.exchangeId,
      date: input.date || new Date().toISOString().split('T')[0],
      branchId: input.branchId || 'all',
      rates: sanitizeExchangeRates(input.rates),
      fee: Number(input.fee) || 0,
      note: input.note.trim(),
      enabled: isEnabled,
      createdAt: now,
      updatedAt: now,
    };

    // Safety Rule: When posting a new enabled rate, automatically disable ONLY
    // previous rate posts for the SAME exchange AND SAME branchId scope!
    const nextRates = [
      newPost,
      ...ratePostsRef.current.map(existing => {
        if (
          isEnabled &&
          existing.enabled &&
          existing.exchangeId === newPost.exchangeId &&
          existing.branchId === newPost.branchId
        ) {
          return { ...existing, enabled: false, updatedAt: now };
        }
        return existing;
      }),
    ];

    setRatePosts(nextRates);
    void persistToSupabase(exchangesRef.current, branchesRef.current, nextRates, settingsRef.current);

    const scopeLabel = newPost.branchId === 'all' ? 'All Branches' : 'selected branch';
    addToast(
      'success',
      isEnabled
        ? `New rate post published for ${scopeLabel}. Previous active posts for this scope were auto-disabled.`
        : `Draft/disabled rate post saved for ${scopeLabel}.`
    );
    return newPost;
  };

  const bulkAddRatePosts = (
    inputs: AddRatePostInput[],
    toastMessage?: string
  ): MoneyExchangeRatePost[] => {
    if (!inputs.length) return [];
    const now = formatDisplayTimestamp();
    const baseTs = Date.now();

    // Sort chronologically so if multiple enabled rows target the same scope, the newest stays enabled
    const createdPosts: MoneyExchangeRatePost[] = inputs.map((input, idx) => ({
      id: `mexr_${baseTs}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      exchangeId: input.exchangeId,
      date: input.date || new Date().toISOString().split('T')[0],
      branchId: input.branchId || 'all',
      rates: sanitizeExchangeRates(input.rates),
      fee: Number(input.fee) || 0,
      note: (input.note || '').trim(),
      enabled: input.enabled ?? true,
      createdAt: now,
      updatedAt: now,
    }));

    // Track which scopes get a newly enabled post and pick the latest row per scope
    const winnerIdByScope = new Map<string, string>();
    const sortedNew = [...createdPosts].sort((a, b) => {
      const byDate = (a.date || '').localeCompare(b.date || '');
      if (byDate !== 0) return byDate;
      return a.id.localeCompare(b.id);
    });
    for (const p of sortedNew) {
      if (p.enabled) {
        winnerIdByScope.set(`${p.exchangeId}::${p.branchId}`, p.id);
      }
    }

    const normalizedNew = createdPosts.map(p => {
      const scopeKey = `${p.exchangeId}::${p.branchId}`;
      if (p.enabled && winnerIdByScope.get(scopeKey) !== p.id) {
        return { ...p, enabled: false };
      }
      return p;
    });

    const updatedExisting = ratePostsRef.current.map(existing => {
      const scopeKey = `${existing.exchangeId}::${existing.branchId}`;
      if (existing.enabled && winnerIdByScope.has(scopeKey)) {
        return { ...existing, enabled: false, updatedAt: now };
      }
      return existing;
    });

    const nextRates = [...normalizedNew.reverse(), ...updatedExisting];
    setRatePosts(nextRates);
    void persistToSupabase(exchangesRef.current, branchesRef.current, nextRates, settingsRef.current);

    addToast(
      'success',
      toastMessage ||
        `Imported ${createdPosts.length} rate row${createdPosts.length === 1 ? '' : 's'} from CSV & synced to Supabase.`
    );
    return normalizedNew;
  };

  const updateRatePost = (
    id: string,
    updates: Partial<MoneyExchangeRatePost>,
    extraBranchIds?: string[]
  ) => {
    const now = formatDisplayTimestamp();
    const current = ratePostsRef.current.find(r => r.id === id);
    if (!current) return;
    const nextBranchId = updates.branchId ?? current.branchId;
    const nextEnabled = updates.enabled ?? current.enabled;
    const nextDate = updates.date ?? current.date;
    const nextRates = updates.rates ? sanitizeExchangeRates(updates.rates) : current.rates;
    const nextFee = updates.fee !== undefined ? Number(updates.fee) || 0 : current.fee;
    const nextNote = updates.note !== undefined ? updates.note : current.note;

    const cleanExtras = Array.from(
      new Set((extraBranchIds || []).filter(bid => bid && bid !== nextBranchId))
    );
    const affectedScopes = new Set<string>([nextBranchId, ...cleanExtras]);

    const updatedExisting = ratePostsRef.current.map(r => {
      if (r.id === id) {
        return {
          ...r,
          ...updates,
          branchId: nextBranchId,
          enabled: nextEnabled,
          rates: nextRates,
          fee: nextFee,
          note: nextNote,
          updatedAt: now,
        };
      }
      if (
        nextEnabled &&
        r.enabled &&
        r.exchangeId === current.exchangeId &&
        affectedScopes.has(r.branchId)
      ) {
        return { ...r, enabled: false, updatedAt: now };
      }
      return r;
    });

    const baseTs = Date.now();
    const createdExtras: MoneyExchangeRatePost[] = cleanExtras.map((branchId, idx) => ({
      id: `mxr_${baseTs}_${idx}_${Math.random().toString(36).slice(2, 6)}`,
      exchangeId: current.exchangeId,
      date: nextDate,
      branchId,
      rates: nextRates,
      fee: nextFee,
      note: nextNote,
      enabled: nextEnabled,
      createdAt: now,
      updatedAt: now,
    }));

    const nextRatesList =
      createdExtras.length > 0 ? [...createdExtras, ...updatedExisting] : updatedExisting;

    setRatePosts(nextRatesList);
    void persistToSupabase(exchangesRef.current, branchesRef.current, nextRatesList, settingsRef.current);
    addToast(
      'success',
      createdExtras.length > 0
        ? `Rate post updated and applied to ${1 + createdExtras.length} selected scopes.`
        : 'Rate post updated & synced to Supabase.'
    );
  };

  const deleteRatePost = (id: string) => {
    const nextRates = ratePostsRef.current.filter(r => r.id !== id);
    setRatePosts(nextRates);
    void persistToSupabase(exchangesRef.current, branchesRef.current, nextRates, settingsRef.current);
    addToast('info', 'Rate post deleted & live app rates updated.');
  };

  const toggleRatePostEnabled = (id: string, nextEnabled?: boolean) => {
    const target = ratePostsRef.current.find(r => r.id === id);
    if (!target) return;
    const finalEnabled = nextEnabled !== undefined ? nextEnabled : !target.enabled;
    const now = formatDisplayTimestamp();

    const nextRates = ratePostsRef.current.map(r => {
      if (r.id === id) {
        return { ...r, enabled: finalEnabled, updatedAt: now };
      }
      // If re-enabling a rate post, auto-disable other posts for the same exchange + scope
      if (
        finalEnabled &&
        r.enabled &&
        r.exchangeId === target.exchangeId &&
        r.branchId === target.branchId
      ) {
        return { ...r, enabled: false, updatedAt: now };
      }
      return r;
    });

    setRatePosts(nextRates);
    void persistToSupabase(exchangesRef.current, branchesRef.current, nextRates, settingsRef.current);
    addToast(
      finalEnabled ? 'success' : 'info',
      `Rate post ${finalEnabled ? 'enabled' : 'disabled'} — app rates updated.`
    );
  };

  const customCurrencies = useMemo<CustomExchangeCurrency[]>(
    () => (Array.isArray(subscriptionSettings.customCurrencies) ? subscriptionSettings.customCurrencies : []),
    [subscriptionSettings.customCurrencies]
  );

  const addCustomCurrency = (currency: CustomExchangeCurrency) => {
    const code = currency.code.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (!code || code.length < 2 || code.length > 5) {
      addToast('error', 'Please enter a valid 2–5 letter currency code (e.g. USD, EGP).');
      return;
    }
    if ((EXCHANGE_CURRENCIES as string[]).includes(code)) {
      addToast('info', `${code} is already included by default.`);
      return;
    }
    const existing = settingsRef.current.customCurrencies || [];
    if (existing.some(c => c.code.toUpperCase() === code)) {
      addToast('info', `${code} is already added.`);
      return;
    }
    const entry: CustomExchangeCurrency = {
      code,
      name: currency.name.trim() || `${code} Currency`,
      country: currency.country.trim() || code,
      flag: currency.flag.trim() || '🌍',
      sample: currency.sample?.trim() || '0.00',
    };
    const nextSettings: MoneyExchangeSubscriptionSettings = {
      ...settingsRef.current,
      customCurrencies: [...existing, entry],
      updatedAt: formatDisplayTimestamp(),
    };
    setSubscriptionSettings(nextSettings);
    void persistToSupabase(exchangesRef.current, branchesRef.current, ratePostsRef.current, nextSettings);
    addToast('success', `Added ${entry.flag} ${entry.country} (${entry.code}) currency card.`);
  };

  const removeCustomCurrency = (code: string) => {
    const upper = code.trim().toUpperCase();
    if ((EXCHANGE_CURRENCIES as string[]).includes(upper)) return;
    const existing = settingsRef.current.customCurrencies || [];
    const nextList = existing.filter(c => c.code.toUpperCase() !== upper);
    const nextSettings: MoneyExchangeSubscriptionSettings = {
      ...settingsRef.current,
      customCurrencies: nextList,
      updatedAt: formatDisplayTimestamp(),
    };
    setSubscriptionSettings(nextSettings);
    void persistToSupabase(exchangesRef.current, branchesRef.current, ratePostsRef.current, nextSettings);
    addToast('info', `Removed ${upper} currency card.`);
  };

  return (
    <MoneyExchangeContext.Provider
      value={{
        exchanges,
        branches,
        ratePosts,
        analyticsMetrics,
        subscriptionSettings,
        publishedExchangeRates,
        exchangeRatesUpdatedAt,
        loading,
        syncing,
        activeExchangeId,
        setActiveExchangeId,
        activeExchange,
        activeExchangeBranches,
        selectedBranchId,
        setSelectedBranchId,
        requestedWorkspaceTab,
        requestWorkspaceTab,
        pendingExchangesCount,
        syncFromSupabase,
        addExchange,
        updateExchange,
        deleteExchange,
        toggleExchangeEnabled,
        toggleExchangeVerified,
        approveExchange,
        rejectExchange,
        grantFreeTrial,
        markSubscriptionPaid,
        markSubscriptionUnpaid,
        setManualOverride,
        requestRenewal,
        updateSubscriptionSettings,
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
      }}
    >
      {children}
    </MoneyExchangeContext.Provider>
  );
};

export const useMoneyExchange = () => {
  const ctx = useContext(MoneyExchangeContext);
  if (!ctx) {
    throw new Error('useMoneyExchange must be used within a MoneyExchangeProvider');
  }
  return ctx;
};
