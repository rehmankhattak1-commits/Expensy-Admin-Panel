import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  AuthUser,
  UserRole,
  Merchant,
  Store,
  Branch,
  Category,
  Flyer,
  OfferBanner,
  SaleItem,
  Coupon,
  PaymentRecord,
  SubscriptionPlan,
  PlatformSettings,
  AppNotification,
  SubscriptionPlanTier,
  ConcernReport,
  TourOperator,
  TourPackage,
  TourBooking
} from '../types';
import {
  INITIAL_PLANS,
  INITIAL_MERCHANTS,
  INITIAL_STORES,
  INITIAL_BRANCHES,
  INITIAL_CATEGORIES,
  GLOBAL_DEFAULT_CATEGORIES,
  INITIAL_FLYERS,
  INITIAL_OFFER_BANNERS,
  INITIAL_COUPONS,
  INITIAL_PAYMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
  INITIAL_CONCERN_REPORTS
} from '../data/initialData';
import { cleanExpiredFlyers, cleanExpiredCoupons, cleanExpiredSaleItems } from '../utils/flyerUtils';
import { getSharedAdminState, setSharedAdminStateCache } from '../lib/adminStateCache';

const ensureDefaultCategories = (list: Category[]): Category[] => {
  const existingNames = new Set<string>();
  const usedIds = new Set<string>();
  const normalized: Category[] = [];

  for (const raw of list) {
    const nameKey = (raw.name || '').trim().toLowerCase();
    const ownerKey = `${raw.merchantId || 'global'}::${nameKey}`;
    if (nameKey && existingNames.has(ownerKey)) {
      continue;
    }
    existingNames.add(ownerKey);

    let id = raw.id;
    let suffix = 1;
    while (!id || usedIds.has(id)) {
      id = `${raw.id || `cat_${Date.now()}`}_${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);
    normalized.push(id === raw.id ? raw : { ...raw, id });
  }

  const allNames = new Set(normalized.map(c => (c.name || '').trim().toLowerCase()));
  const missing = GLOBAL_DEFAULT_CATEGORIES.filter(
    def => !allNames.has(def.name.trim().toLowerCase()) && !usedIds.has(def.id)
  );
  if (missing.length === 0) return normalized;
  return [...missing, ...normalized];
};
// Xamate Supabase connection (same database as the mobile app)
const SUPABASE_URL = 'https://assegvdsqrfyhflcopjo.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8P1n6PzL3FRel27Herosrg_bO6ryMKx';

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

async function loadAdminState(options?: { force?: boolean; onlyIfChanged?: boolean }): Promise<any | null> {
  const result = await getSharedAdminState(options);
  return result.value;
}

async function syncAdminTables(state: any) {
  const rows = (items: any[], mapping: Record<string, string>) =>
    (items || [])
      .filter((it: any) => it && it.id)
      .map((it: any) => {
        const row: any = { id: it.id };
        for (const [src, dst] of Object.entries(mapping)) {
          const v = it[src];
          row[dst] = v === '' || v === undefined ? null : v;
        }
        return row;
      });
  const jobs: Array<[string, any[]]> = [
    ['subscription_plans', rows(state.plans, { name: 'name', pricePerMonth: 'price_per_month', maxStores: 'max_stores', maxBranches: 'max_branches', maxFlyers: 'max_flyers', features: 'features' })],
    ['admin_merchants', rows(state.merchants, { businessName: 'business_name', ownerName: 'owner_name', email: 'email', phone: 'phone', secondaryPhone: 'secondary_phone', licenseNumber: 'license_number', licenseDocument: 'license_document', currency: 'currency', country: 'country', logo: 'logo', status: 'status', subscriptionPlan: 'subscription_plan', subscriptionStart: 'subscription_start', subscriptionEnd: 'subscription_end', paidAmount: 'paid_amount', dueAmount: 'due_amount', paymentStatus: 'payment_status', paymentMethod: 'payment_method', username: 'username' })],
    ['admin_stores', rows(state.stores, { merchantId: 'merchant_id', name: 'name', logo: 'logo', category: 'category', description: 'description', status: 'status', approvalStatus: 'approval_status', rejectionReason: 'rejection_reason', requestedAt: 'requested_at', country: 'country', subscriptionPlan: 'subscription_plan', planPrice: 'plan_price', subscriptionStart: 'subscription_start', subscriptionEnd: 'subscription_end', paymentMethod: 'payment_method', paymentReference: 'payment_reference', paymentReceipt: 'payment_receipt', paymentReceiptName: 'payment_receipt_name', paymentNotes: 'payment_notes', locationUrl: 'maps_link' })],
    ['admin_branches', rows(state.branches, { storeId: 'store_id', merchantId: 'merchant_id', name: 'name', category: 'category', address: 'address', city: 'city', phone: 'phone', managerName: 'manager_name', operatingHours: 'operating_hours', status: 'status', approvalStatus: 'approval_status', rejectionReason: 'rejection_reason', requestedAt: 'requested_at' })],
    ['admin_categories', rows(state.categories, { merchantId: 'merchant_id', name: 'name', icon: 'icon', description: 'description', color: 'color' })],
    ['admin_flyers', rows(state.flyers, { merchantId: 'merchant_id', storeId: 'store_id', branchIds: 'branch_ids', title: 'title', image: 'image', images: 'images', categoryId: 'category_id', offerDetails: 'offer_details', discountPercentage: 'discount_percentage', couponCode: 'coupon_code', startDate: 'start_date', expiryDate: 'expiry_date', status: 'status', viewsCount: 'views_count', sharesCount: 'shares_count' })],
    ['admin_offer_banners', rows(state.offerBanners, { merchantId: 'merchant_id', storeId: 'store_id', title: 'title', subtitle: 'subtitle', imageUrl: 'image_url', targetFlyerId: 'target_flyer_id', priority: 'priority', status: 'status', startDate: 'start_date', expiryDate: 'expiry_date' })],
    ['sale_items', rows(state.saleItems, { storeId: 'store_id', merchantId: 'merchant_id', name: 'name', oldPrice: 'old_price', newPrice: 'new_price', kind: 'kind', endsAt: 'ends_at', imageUrl: 'image_url', status: 'status' })],
    ['admin_tour_packages', rows(state.tourPackages, { operatorId: 'operator_id', operatorName: 'operator_name', title: 'title', city: 'city', duration: 'duration', image: 'image', pricePerPerson: 'price_per_person', currency: 'currency', seatsTotal: 'seats_total', status: 'status', createdAt: 'created_at', itinerary: 'itinerary' })],
    ['admin_coupons', rows(state.coupons, { merchantId: 'merchant_id', code: 'code', title: 'title', discountType: 'discount_type', discountValue: 'discount_value', minPurchaseAmount: 'min_purchase_amount', maxDiscountAmount: 'max_discount_amount', validFrom: 'valid_from', validUntil: 'valid_until', usageLimit: 'usage_limit', timesUsed: 'times_used', branchIds: 'branch_ids', status: 'status' })],
    ['merchant_payments', rows(state.payments, { merchantId: 'merchant_id', merchantName: 'merchant_name', branchId: 'branch_id', branchName: 'branch_name', amount: 'amount', paymentDate: 'payment_date', paymentMethod: 'payment_method', invoiceNumber: 'invoice_number', status: 'status', notes: 'notes' })],
    ['admin_notifications', rows(state.notifications, { title: 'title', message: 'message', timestamp: 'timestamp', type: 'type', read: 'is_read', roleTarget: 'role_target', merchantId: 'merchant_id' })],
    ['concern_reports', rows(state.concernReports, { merchantId: 'merchant_id', merchantName: 'merchant_name', branchId: 'branch_id', branchName: 'branch_name', title: 'title', description: 'description', reportedDate: 'reported_date', category: 'category', status: 'status', priority: 'priority' })],
  ];
  for (const [table, data] of jobs) {
    if (!data.length) continue;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=id`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(data),
      });
      if (!res.ok && table === 'admin_tour_packages' && res.status === 400) {
        const coreData = data.map(({ itinerary: _omit, ...rest }) => rest);
        await fetch(`${SUPABASE_URL}/rest/v1/${table}?on_conflict=id`, {
          method: 'POST',
          headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify(coreData),
        });
      }
    } catch {}
  }
}

async function deleteTourPackageFromDb(id: string) {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/admin_tour_packages?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });
  } catch {}
}

async function fetchTourBookingsFromDb(): Promise<TourBooking[] | null> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/tour_bookings?select=*&order=created_at.desc`, {
      headers,
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data)) return null;
    return data.map((row: any) => ({
      id: String(row.id),
      tourId: row.tour_id ?? row.tourId ?? undefined,
      tourTitle: row.tour_title ?? row.tourTitle ?? undefined,
      operatorId: row.operator_id ?? row.operatorId ?? undefined,
      operatorName: row.operator_name ?? row.operatorName ?? undefined,
      userName: String(row.user_name ?? row.userName ?? 'Guest'),
      userEmail: row.user_email ?? row.userEmail ?? undefined,
      userPhone: row.user_phone ?? row.userPhone ?? undefined,
      seats: Number(row.seats ?? 1),
      totalPrice: Number(row.total_price ?? row.totalPrice ?? 0),
      currency: row.currency ?? undefined,
      bookingDate: row.booking_date ?? row.bookingDate ?? undefined,
      status: (['pending', 'confirmed', 'completed'].includes(row.status) ? row.status : 'pending') as TourBooking['status'],
      createdAt: row.created_at ?? row.createdAt ?? undefined,
    }));
  } catch {
    return null;
  }
}

async function patchTourBookingStatusInDb(id: string, status: TourBooking['status']) {
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/tour_bookings?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { ...headers, Prefer: 'return=minimal' },
      body: JSON.stringify({ status }),
    });
  } catch {}
}

let saveTimer: any = null;
function saveAdminState(state: any, delayMs = 800) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      const existingRemote = await loadAdminState({ onlyIfChanged: true });
      const mergedValue =
        existingRemote && typeof existingRemote === 'object'
          ? { ...existingRemote, ...state }
          : state;
      const res = await fetch(`${SUPABASE_URL}/rest/v1/app_settings?select=updated_at`, {
        method: 'POST',
        headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=representation' },
        body: JSON.stringify([{ key: 'admin_panel_state', value: mergedValue }]),
      });
      if (res.ok) {
        try {
          const savedRows = await res.json();
          setSharedAdminStateCache(mergedValue, savedRows?.[0]?.updated_at ?? null);
        } catch {
          setSharedAdminStateCache(mergedValue);
        }
        await syncAdminTables(state);
      }
    } catch {}
  }, delayMs);
}

function mergeTourOperators(remoteList: TourOperator[], localList: TourOperator[], preferRemote = true): TourOperator[] {
  const byId = new Map<string, TourOperator>();
  if (preferRemote) {
    for (const op of localList) {
      if (op?.id) byId.set(op.id, op);
    }
    for (const op of remoteList) {
      if (op?.id) byId.set(op.id, op);
    }
  } else {
    for (const op of remoteList) {
      if (op?.id) byId.set(op.id, op);
    }
    for (const op of localList) {
      if (op?.id) byId.set(op.id, op);
    }
  }
  return Array.from(byId.values()).sort((a, b) => (b.id > a.id ? 1 : -1));
}

import { detectLocalCurrencySync, detectCountryCurrencyAsync, formatMoney } from '../utils/geoCurrency';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface AppContextType {
  isAuthenticated: boolean;
  currentUser: AuthUser | null;
  login: (role: UserRole, email: string, merchantId?: string, tourOperatorId?: string, moneyExchangeId?: string) => void;
  logout: () => void;

  role: UserRole;
  setRole: (role: UserRole) => void;
  activeMerchantId: string;
  setActiveMerchantId: (id: string) => void;
  activeMerchant: Merchant | undefined;
  activeTourOperatorId: string;
  setActiveTourOperatorId: (id: string) => void;
  activeTourOperator: TourOperator | undefined;
  
  activeNav: string;
  setActiveNav: (nav: string) => void;
  
  // Data State
  plans: SubscriptionPlan[];
  merchants: Merchant[];
  stores: Store[];
  branches: Branch[];
  categories: Category[];
  flyers: Flyer[];
  offerBanners: OfferBanner[];
  saleItems: SaleItem[];
  coupons: Coupon[];
  payments: PaymentRecord[];
  notifications: AppNotification[];
  settings: PlatformSettings;
  concernReports: ConcernReport[];
  tourOperators: TourOperator[];
  tourPackages: TourPackage[];
  tourBookings: TourBooking[];
  toasts: ToastMessage[];
  
  // Handlers - Super Admin
  addMerchant: (newMerchant: Omit<Merchant, 'id' | 'createdAt'>) => Merchant;
  updateMerchant: (id: string, updates: Partial<Merchant>) => void;
  toggleMerchantStatus: (id: string) => void;
  recordPayment: (payment: Omit<PaymentRecord, 'id'>) => void;
  addConcernReport: (report: Omit<ConcernReport, 'id' | 'reportedDate'>) => void;
  updateConcernReportStatus: (id: string, status: ConcernReport['status']) => void;
  updateSubscriptionPlan: (merchantId: string, newPlan: SubscriptionPlanTier, endDate: string) => void;
  updateSubscriptionPackage: (id: string, updates: Partial<SubscriptionPlan>) => void;
  updatePlatformSettings: (newSettings: Partial<PlatformSettings>) => void;
  approveBranch: (branchId: string) => void;
  rejectBranch: (branchId: string, reason?: string) => void;
  approveStore: (storeId: string) => void;
  rejectStore: (storeId: string, reason?: string) => void;
  
  // Handlers - Merchant
  addStore: (store: Omit<Store, 'id' | 'createdAt'>) => void;
  updateStore: (id: string, updates: Partial<Store>) => void;
  deleteStore: (id: string) => void;
  
  addBranch: (branch: Omit<Branch, 'id'>) => void;
  updateBranch: (id: string, updates: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;
  
  addCategory: (category: Omit<Category, 'id'>) => Category;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  addFlyer: (flyer: Omit<Flyer, 'id' | 'createdAt' | 'viewsCount' | 'sharesCount'>) => void;
  updateFlyer: (id: string, updates: Partial<Flyer>) => void;
  deleteFlyer: (id: string) => void;
  toggleFlyerStatus: (id: string) => void;
  
  addOfferBanner: (banner: Omit<OfferBanner, 'id'>) => void;
  updateOfferBanner: (id: string, updates: Partial<OfferBanner>) => void;
  deleteOfferBanner: (id: string) => void;

  addSaleItem: (item: Omit<SaleItem, 'id'>) => void;
  updateSaleItem: (id: string, updates: Partial<Omit<SaleItem, 'id'>>) => void;
  deleteSaleItem: (id: string) => void;
  updateSaleItemStatus: (id: string, status: SaleItem['status']) => void;
  
  addCoupon: (coupon: Omit<Coupon, 'id' | 'timesUsed'>) => void;
  updateCoupon: (id: string, updates: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;

  // Handlers - Tour Operator & Tour Packages
  addTourOperator: (op: Omit<TourOperator, 'id' | 'createdAt' | 'status' | 'approvalStatus'> & { status?: TourOperator['status']; approvalStatus?: TourOperator['approvalStatus'] }) => TourOperator;
  updateTourOperator: (id: string, updates: Partial<TourOperator>) => void;
  approveTourOperator: (id: string) => void;
  rejectTourOperator: (id: string, reason?: string) => void;
  addTourPackage: (pkg: Omit<TourPackage, 'id' | 'createdAt'>) => void;
  updateTourPackage: (id: string, updates: Partial<Omit<TourPackage, 'id' | 'createdAt'>>) => void;
  deleteTourPackage: (id: string) => void;
  updateTourBookingStatus: (id: string, status: TourBooking['status']) => void;
  refreshTourBookings: () => Promise<void>;
  refreshTourOperators: (showToast?: boolean) => Promise<void>;
  
  // Helpers & Utility
  addToast: (type: ToastMessage['type'], message: string) => void;
  removeToast: (id: string) => void;
  resetToDemoData: () => void;
  markNotificationAsRead: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const authSaved = localStorage.getItem('expensy_auth');
    return authSaved === null ? true : authSaved === 'true';
  });

  // Load state from localStorage or fallback
  const [role, setRoleState] = useState<UserRole>(() => {
    return (localStorage.getItem('expensy_role') as UserRole) || 'super_admin';
  });

  const [activeMerchantId, setActiveMerchantIdState] = useState<string>(() => {
    return localStorage.getItem('expensy_active_merchant') || 'mer_1';
  });

  const [activeTourOperatorId, setActiveTourOperatorIdState] = useState<string>(() => {
    return localStorage.getItem('expensy_active_tour_operator') || '';
  });

  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    const saved = localStorage.getItem('expensy_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return {
      name: role === 'super_admin' ? 'Alex Thorne' : role === 'tour_operator' ? 'Tour Operator' : 'Store Owner',
      email: role === 'super_admin' ? 'admin@xamate.com' : 'merchant@xamate.com',
      role,
      merchantId: role === 'merchant' ? activeMerchantId : undefined,
      tourOperatorId: role === 'tour_operator' ? activeTourOperatorId : undefined
    };
  });

  const [activeNav, setActiveNavState] = useState<string>(() => {
    return localStorage.getItem('expensy_active_nav') || 'dashboard';
  });

  const [plans, setPlans] = useState<SubscriptionPlan[]>(() => {
    const saved = localStorage.getItem('expensy_plans');
    return saved ? JSON.parse(saved) : INITIAL_PLANS;
  });

  const [merchants, setMerchants] = useState<Merchant[]>(() => {
    const saved = localStorage.getItem('expensy_merchants');
    return saved ? JSON.parse(saved) : INITIAL_MERCHANTS;
  });

  const [stores, setStores] = useState<Store[]>(() => {
    const saved = localStorage.getItem('expensy_stores');
    return saved ? JSON.parse(saved) : INITIAL_STORES;
  });

  const [branches, setBranches] = useState<Branch[]>(() => {
    const saved = localStorage.getItem('expensy_branches');
    return saved ? JSON.parse(saved) : INITIAL_BRANCHES;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('expensy_categories');
    const loaded: Category[] = saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    return ensureDefaultCategories(loaded);
  });

  const [flyers, setFlyers] = useState<Flyer[]>(() => {
    const saved = localStorage.getItem('expensy_flyers');
    const loaded = saved ? JSON.parse(saved) : INITIAL_FLYERS;
    return cleanExpiredFlyers(loaded);
  });

  const [offerBanners, setOfferBanners] = useState<OfferBanner[]>(() => {
    const saved = localStorage.getItem('expensy_offer_banners');
    return saved ? JSON.parse(saved) : INITIAL_OFFER_BANNERS;
  });

  const [saleItems, setSaleItems] = useState<SaleItem[]>(() => {
    const saved = localStorage.getItem('expensy_sale_items');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? cleanExpiredSaleItems(parsed) : [];
    } catch {
      return [];
    }
  });

  const [coupons, setCoupons] = useState<Coupon[]>(() => {
    const saved = localStorage.getItem('expensy_coupons');
    const loaded = saved ? JSON.parse(saved) : INITIAL_COUPONS;
    return cleanExpiredCoupons(loaded);
  });

  const [payments, setPayments] = useState<PaymentRecord[]>(() => {
    const saved = localStorage.getItem('expensy_payments');
    return saved ? JSON.parse(saved) : INITIAL_PAYMENTS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('expensy_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [settings, setSettings] = useState<PlatformSettings>(() => {
    const detected = detectLocalCurrencySync();
    const withDetected = (base: PlatformSettings): PlatformSettings =>
      base.autoDetectCurrency === false || !detected
        ? base
        : {
            ...base,
            currencySymbol: detected.symbol,
            currencyCode: detected.code,
            currencyCountry: detected.country,
            autoDetectCurrency: true
          };

    const saved = localStorage.getItem('expensy_settings');
    if (!saved) return withDetected({ ...INITIAL_SETTINGS, autoDetectCurrency: true });
    try {
      const parsed = JSON.parse(saved) as PlatformSettings;
      const migrated: PlatformSettings = {
        ...parsed,
        appName: parsed.appName === 'Expensy' ? 'Xamate' : parsed.appName,
        supportEmail: parsed.supportEmail === 'support@expensy.app' ? 'support@xamate.app' : parsed.supportEmail,
        autoDetectCurrency: parsed.autoDetectCurrency ?? true
      };
      return withDetected(migrated);
    } catch {
      return withDetected({ ...INITIAL_SETTINGS, autoDetectCurrency: true });
    }
  });

  const [concernReports, setConcernReports] = useState<ConcernReport[]>(() => {
    const saved = localStorage.getItem('expensy_concern_reports');
    return saved ? JSON.parse(saved) : INITIAL_CONCERN_REPORTS;
  });

  const [tourOperators, setTourOperators] = useState<TourOperator[]>(() => {
    const saved = localStorage.getItem('expensy_tour_operators');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [tourPackages, setTourPackages] = useState<TourPackage[]>(() => {
    const saved = localStorage.getItem('expensy_tour_packages');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [tourBookings, setTourBookings] = useState<TourBooking[]>(() => {
    const saved = localStorage.getItem('expensy_tour_bookings');
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Supabase: load Admin Panel data from the same database as the app
  const [supabaseLoaded, setSupabaseLoaded] = useState(false);
  const lastLocalMutationRef = useRef<number>(0);
  const skipNextRemoteSaveRef = useRef<boolean>(false);
  const urgentSaveRef = useRef<boolean>(false);

  const syncTourOperatorsFromRemote = useCallback(async (showToast = false) => {
    if (Date.now() - lastLocalMutationRef.current < 2500) {
      if (showToast) {
        addToast('info', 'Tour operator list is up to date.');
      }
      return;
    }
    const { value: remote, changed: remoteChanged } = await getSharedAdminState({
      force: showToast,
      onlyIfChanged: !showToast,
    });
    if (!remote) {
      if (showToast) {
        addToast('warning', 'Could not reach database to sync tour operators.');
      }
      return;
    }
    if (!showToast && !remoteChanged) {
      return;
    }
    let changed = false;
    if (Array.isArray(remote.tourOperators)) {
      setTourOperators(prev => {
        const merged = mergeTourOperators(remote.tourOperators, prev, true);
        if (JSON.stringify(merged) !== JSON.stringify(prev)) {
          skipNextRemoteSaveRef.current = true;
          changed = true;
          return merged;
        }
        return prev;
      });
    }
    if (Array.isArray(remote.tourPackages)) {
      setTourPackages(prev => {
        if (JSON.stringify(remote.tourPackages) !== JSON.stringify(prev)) {
          skipNextRemoteSaveRef.current = true;
          changed = true;
          return remote.tourPackages;
        }
        return prev;
      });
    }
    if (showToast) {
      const count = Array.isArray(remote.tourOperators) ? remote.tourOperators.length : 0;
      const pending = Array.isArray(remote.tourOperators)
        ? remote.tourOperators.filter((op: TourOperator) => op.approvalStatus === 'pending').length
        : 0;
      addToast('success', changed ? `Synced ${count} tour operator(s) (${pending} pending).` : `Up to date — ${count} tour operator(s) (${pending} pending).`);
    }
  }, []);

  useEffect(() => {
    loadAdminState().then((remote) => {
      if (remote) {
        skipNextRemoteSaveRef.current = true;
        if (remote.plans) setPlans(remote.plans);
        if (remote.merchants) setMerchants(remote.merchants);
        if (remote.stores) setStores(remote.stores);
        if (remote.branches) setBranches(remote.branches);
        if (remote.categories) setCategories(ensureDefaultCategories(remote.categories));
        if (remote.flyers) setFlyers(remote.flyers);
        if (remote.offerBanners) setOfferBanners(remote.offerBanners);
        if (Array.isArray(remote.saleItems)) setSaleItems(cleanExpiredSaleItems(remote.saleItems));
        if (remote.coupons) setCoupons(remote.coupons);
        if (remote.payments) setPayments(remote.payments);
        if (remote.notifications) setNotifications(remote.notifications);
        if (remote.settings) {
          const detected = detectLocalCurrencySync();
          setSettings(prev => {
            const autoDetect = remote.settings.autoDetectCurrency ?? prev.autoDetectCurrency ?? true;
            if (autoDetect && detected) {
              return {
                ...remote.settings,
                currencySymbol: detected.symbol,
                currencyCode: detected.code,
                currencyCountry: detected.country,
                autoDetectCurrency: true
              };
            }
            return remote.settings;
          });
        }
        if (remote.concernReports) setConcernReports(remote.concernReports);
        if (Array.isArray(remote.tourOperators)) {
          setTourOperators(prev => mergeTourOperators(remote.tourOperators, prev, Date.now() - lastLocalMutationRef.current >= 2500));
        }
        if (Array.isArray(remote.tourPackages)) setTourPackages(remote.tourPackages);
        if (Array.isArray(remote.tourBookings)) setTourBookings(remote.tourBookings);
      }
      fetchTourBookingsFromDb().then((liveBookings) => {
        if (liveBookings && liveBookings.length > 0) {
          setTourBookings(liveBookings);
        }
      });
      setSupabaseLoaded(true);
    });
  }, []);

  // Keep Tour Operators & approvals live across tabs/devices without manual refresh
  useEffect(() => {
    if (!supabaseLoaded) return;
    const handleSync = () => {
      if (document.visibilityState === 'visible') {
        void syncTourOperatorsFromRemote(false);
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
  }, [supabaseLoaded, syncTourOperatorsFromRemote]);

  // Supabase: save every Admin Panel change to the database
  useEffect(() => {
    if (!supabaseLoaded) return;
    if (skipNextRemoteSaveRef.current) {
      skipNextRemoteSaveRef.current = false;
      return;
    }
    const delay = urgentSaveRef.current ? 80 : 800;
    urgentSaveRef.current = false;
    saveAdminState({ plans, merchants, stores, branches, categories, flyers, offerBanners, saleItems, coupons, payments, notifications, settings, concernReports, tourOperators, tourPackages, tourBookings }, delay);
  }, [supabaseLoaded, plans, merchants, stores, branches, categories, flyers, offerBanners, saleItems, coupons, payments, notifications, settings, concernReports, tourOperators, tourPackages, tourBookings]);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('expensy_auth', String(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('expensy_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('expensy_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('expensy_role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('expensy_active_merchant', activeMerchantId);
  }, [activeMerchantId]);

  useEffect(() => {
    localStorage.setItem('expensy_active_nav', activeNav);
  }, [activeNav]);

  useEffect(() => {
    localStorage.setItem('expensy_plans', JSON.stringify(plans));
  }, [plans]);

  useEffect(() => {
    localStorage.setItem('expensy_merchants', JSON.stringify(merchants));
  }, [merchants]);

  useEffect(() => {
    localStorage.setItem('expensy_stores', JSON.stringify(stores));
  }, [stores]);

  useEffect(() => {
    localStorage.setItem('expensy_branches', JSON.stringify(branches));
  }, [branches]);

  useEffect(() => {
    localStorage.setItem('expensy_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('expensy_flyers', JSON.stringify(flyers));
  }, [flyers]);

  useEffect(() => {
    localStorage.setItem('expensy_offer_banners', JSON.stringify(offerBanners));
  }, [offerBanners]);

  useEffect(() => {
    localStorage.setItem('expensy_sale_items', JSON.stringify(saleItems));
  }, [saleItems]);

  useEffect(() => {
    localStorage.setItem('expensy_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem('expensy_payments', JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem('expensy_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('expensy_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('expensy_concern_reports', JSON.stringify(concernReports));
  }, [concernReports]);

  useEffect(() => {
    localStorage.setItem('expensy_active_tour_operator', activeTourOperatorId);
  }, [activeTourOperatorId]);

  useEffect(() => {
    localStorage.setItem('expensy_tour_operators', JSON.stringify(tourOperators));
  }, [tourOperators]);

  useEffect(() => {
    localStorage.setItem('expensy_tour_packages', JSON.stringify(tourPackages));
  }, [tourPackages]);

  useEffect(() => {
    localStorage.setItem('expensy_tour_bookings', JSON.stringify(tourBookings));
  }, [tourBookings]);

  // Silently detect visitor's country currency via IP lookup when auto-detect is enabled
  useEffect(() => {
    if (settings.autoDetectCurrency === false) return;
    let cancelled = false;
    detectCountryCurrencyAsync().then(detected => {
      if (cancelled || !detected) return;
      setSettings(prev => {
        if (prev.autoDetectCurrency === false) return prev;
        if (
          prev.currencyCode === detected.code &&
          prev.currencySymbol === detected.symbol &&
          prev.currencyCountry === detected.country
        ) {
          return prev;
        }
        return {
          ...prev,
          currencySymbol: detected.symbol,
          currencyCode: detected.code,
          currencyCountry: detected.country,
          autoDetectCurrency: true
        };
      });
    });
    return () => {
      cancelled = true;
    };
  }, [settings.autoDetectCurrency]);

  // Automatically delete flyers & coupons 5 hours after their expiry date and time
  useEffect(() => {
    const runAutoDeleteCheck = () => {
      setFlyers(prevFlyers => {
        const cleaned = cleanExpiredFlyers(prevFlyers);
        if (cleaned.length !== prevFlyers.length) {
          return cleaned;
        }
        return prevFlyers;
      });
      setCoupons(prevCoupons => {
        const cleaned = cleanExpiredCoupons(prevCoupons);
        if (cleaned.length !== prevCoupons.length) {
          return cleaned;
        }
        return prevCoupons;
      });
      setSaleItems(prevItems => {
        const cleaned = cleanExpiredSaleItems(prevItems);
        if (cleaned.length !== prevItems.length) {
          return cleaned;
        }
        return prevItems;
      });
    };

    runAutoDeleteCheck();
    const interval = setInterval(runAutoDeleteCheck, 10000); // Check every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // Derived current merchant & tour operator
  const activeMerchant = merchants.find(m => m.id === activeMerchantId) || merchants[0];
  const activeTourOperator = tourOperators.find(op => op.id === activeTourOperatorId) || tourOperators[0];

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole);
    setActiveNavState(
      newRole === 'tour_operator'
        ? 'tour-packages'
        : newRole === 'money_exchange'
          ? 'money-exchange'
          : 'dashboard'
    );
    const roleLabel =
      newRole === 'super_admin'
        ? 'Super Admin'
        : newRole === 'tour_operator'
          ? 'Tour Operator Portal'
          : newRole === 'money_exchange'
            ? 'Money Exchange Portal'
            : 'Merchant Portal';
    addToast('info', `Switched view to ${roleLabel}`);
  };

  const setActiveMerchantId = (id: string) => {
    setActiveMerchantIdState(id);
    const m = merchants.find(item => item.id === id);
    if (m) {
      addToast('info', `Switched active merchant to ${m.businessName}`);
    }
  };

  const setActiveTourOperatorId = (id: string) => {
    setActiveTourOperatorIdState(id);
    const op = tourOperators.find(item => item.id === id);
    if (op) {
      addToast('info', `Switched active tour operator to ${op.operatorName}`);
    }
  };

  const setActiveNav = (nav: string) => {
    setActiveNavState(nav);
  };

  const addToast = (type: ToastMessage['type'], message: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Super Admin Actions
  const addMerchant = (newMerchant: Omit<Merchant, 'id' | 'createdAt'>): Merchant => {
    const id = `mer_${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];
    const merchant: Merchant = {
      ...newMerchant,
      id,
      createdAt: today
    };
    setMerchants(prev => [merchant, ...prev]);

    if (merchant.paidAmount > 0) {
      const initialPayment: PaymentRecord = {
        id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        merchantId: id,
        merchantName: merchant.businessName,
        amount: merchant.paidAmount,
        paymentDate: merchant.subscriptionStart || today,
        paymentMethod: merchant.paymentMethod || 'Cash',
        invoiceNumber: `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
        status: 'Completed',
        notes: `Initial ${merchant.subscriptionPlan} plan payment`
      };
      setPayments(prev => [initialPayment, ...prev]);
    }

    addToast('success', `Merchant "${merchant.businessName}" created successfully!`);
    return merchant;
  };

  const updateMerchant = (id: string, updates: Partial<Merchant>) => {
    setMerchants(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    addToast('success', `Merchant updated successfully.`);
  };

  const toggleMerchantStatus = (id: string) => {
    setMerchants(prev => prev.map(m => {
      if (m.id === id) {
        const nextStatus = m.status === 'active' ? 'inactive' : 'active';
        addToast('info', `Merchant "${m.businessName}" status set to ${nextStatus}.`);
        return { ...m, status: nextStatus };
      }
      return m;
    }));
  };

  const recordPayment = (paymentData: Omit<PaymentRecord, 'id'>) => {
    const id = `pay_${Date.now()}`;
    const payment: PaymentRecord = { ...paymentData, id };
    setPayments(prev => [payment, ...prev]);

    // Update merchant paid/due amounts
    setMerchants(prev => prev.map(m => {
      if (m.id === paymentData.merchantId) {
        const newPaid = m.paidAmount + paymentData.amount;
        const newDue = Math.max(0, m.dueAmount - paymentData.amount);
        const newStatus: Merchant['paymentStatus'] = newDue === 0 ? 'Paid' : 'Due';
        return {
          ...m,
          paidAmount: newPaid,
          dueAmount: newDue,
          paymentStatus: newStatus
        };
      }
      return m;
    }));

    addToast('success', `Payment of ${formatMoney(paymentData.amount, settings.currencySymbol)} recorded for ${paymentData.merchantName}!`);
  };

  const addConcernReport = (reportData: Omit<ConcernReport, 'id' | 'reportedDate'>) => {
    const id = `con_${Date.now()}`;
    const report: ConcernReport = {
      ...reportData,
      id,
      reportedDate: new Date().toISOString().split('T')[0]
    };
    setConcernReports(prev => [report, ...prev]);
    addToast('success', `Concern "${reportData.title}" submitted successfully!`);
  };

  const updateConcernReportStatus = (id: string, status: ConcernReport['status']) => {
    setConcernReports(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    addToast('success', `Concern status updated to ${status}.`);
  };

  const updateSubscriptionPlan = (merchantId: string, newPlan: SubscriptionPlanTier, endDate: string) => {
    setMerchants(prev => prev.map(m => {
      if (m.id === merchantId) {
        addToast('success', `Subscription updated to ${newPlan} until ${endDate}`);
        return {
          ...m,
          subscriptionPlan: newPlan,
          subscriptionEnd: endDate
        };
      }
      return m;
    }));
  };

  const updateSubscriptionPackage = (id: string, updates: Partial<SubscriptionPlan>) => {
    setPlans(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    addToast('success', `Subscription package updated successfully.`);
  };

  const updatePlatformSettings = (newSettings: Partial<PlatformSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    addToast('success', 'Platform settings saved successfully.');
  };

  // Merchant Actions
  const addStore = (storeData: Omit<Store, 'id' | 'createdAt'>) => {
    const id = `st_${Date.now()}`;
    const today = new Date().toISOString().split('T')[0];
    const isPending = storeData.status === 'pending_approval' || storeData.approvalStatus === 'pending';
    const merchantObj = merchants.find(m => m.id === storeData.merchantId);
    const store: Store = {
      ...storeData,
      id,
      createdAt: today,
      requestedAt: isPending ? today : storeData.requestedAt,
      approvalStatus: isPending ? 'pending' : (storeData.approvalStatus || 'approved')
    };
    setStores(prev => [store, ...prev]);

    if (isPending) {
      addToast('info', `Store request "${store.name}" submitted for Super Admin approval.`);
      const planInfo = store.subscriptionPlan ? ` • Plan: ${store.subscriptionPlan}` : '';
      const methodInfo = store.paymentMethod ? ` • Payment: ${store.paymentMethod}` : '';
      const notif: AppNotification = {
        id: `notif_store_${Date.now()}`,
        title: 'New Store Approval Request',
        message: `Merchant "${merchantObj?.businessName || 'Merchant'}" requested store "${store.name}"${planInfo}${methodInfo}. Pending review.`,
        timestamp: 'Just now',
        type: 'warning',
        read: false,
        roleTarget: 'super_admin'
      };
      setNotifications(prev => [notif, ...prev]);
    } else {
      addToast('success', `Store "${store.name}" added successfully.`);
    }
  };

  const approveStore = (storeId: string) => {
    const target = stores.find(s => s.id === storeId);
    if (!target) return;

    setStores(prev => prev.map(s =>
      s.id === storeId
        ? { ...s, status: 'active', approvalStatus: 'approved', rejectionReason: undefined }
        : s
    ));

    // Record payment & update merchant paid amount if the request included a subscription payment
    if (target.planPrice && target.planPrice > 0) {
      const merchantObj = merchants.find(m => m.id === target.merchantId);
      const today = new Date().toISOString().split('T')[0];
      const payment: PaymentRecord = {
        id: `pay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        merchantId: target.merchantId,
        merchantName: merchantObj?.businessName || 'Merchant',
        amount: target.planPrice,
        paymentDate: target.subscriptionStart || today,
        paymentMethod: target.paymentMethod || 'Cash',
        invoiceNumber: target.paymentReference || `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
        status: 'Completed',
        notes: `New store "${target.name}" approved (${target.subscriptionPlan || 'Custom'} plan)`
      };
      setPayments(prev => [payment, ...prev]);

      setMerchants(prev => prev.map(m =>
        m.id === target.merchantId
          ? {
              ...m,
              paidAmount: (m.paidAmount || 0) + target.planPrice!,
              subscriptionPlan: target.subscriptionPlan || m.subscriptionPlan,
              subscriptionEnd: target.subscriptionEnd || m.subscriptionEnd
            }
          : m
      ));
    }

    addToast('success', `Store "${target.name}" approved and is now active!`);
    const notif: AppNotification = {
      id: `notif_store_ok_${Date.now()}`,
      title: 'Store Request Approved',
      message: `Your new store "${target.name}" has been approved by Super Admin and is now active!`,
      timestamp: 'Just now',
      type: 'success',
      read: false,
      roleTarget: 'merchant',
      merchantId: target.merchantId
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const rejectStore = (storeId: string, reason?: string) => {
    const target = stores.find(s => s.id === storeId);
    if (!target) return;

    const finalReason = reason?.trim() || 'Requirements not met';
    setStores(prev => prev.map(s =>
      s.id === storeId
        ? { ...s, status: 'rejected', approvalStatus: 'rejected', rejectionReason: finalReason }
        : s
    ));

    addToast('warning', `Store "${target.name}" request rejected.`);
    const notif: AppNotification = {
      id: `notif_store_rej_${Date.now()}`,
      title: 'Store Request Rejected',
      message: `Your request for store "${target.name}" was rejected. Reason: ${finalReason}`,
      timestamp: 'Just now',
      type: 'warning',
      read: false,
      roleTarget: 'merchant',
      merchantId: target.merchantId
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const updateStore = (id: string, updates: Partial<Store>) => {
    setStores(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    addToast('success', 'Store details updated.');
  };

  const deleteStore = (id: string) => {
    setStores(prev => prev.filter(s => s.id !== id));
    addToast('info', 'Store deleted.');
  };

  const approveBranch = (branchId: string) => {
    let approvedBranchName = '';
    let merchantIdForNotification = '';
    
    setBranches(prev => prev.map(b => {
      if (b.id === branchId) {
        approvedBranchName = b.name;
        merchantIdForNotification = b.merchantId;
        return {
          ...b,
          status: 'active',
          approvalStatus: 'approved'
        };
      }
      return b;
    }));

    if (approvedBranchName) {
      addToast('success', `Branch "${approvedBranchName}" approved! Added to active directory.`);
      
      // Notify Merchant
      const notif: AppNotification = {
        id: `notif_${Date.now()}`,
        title: 'Branch Request Approved',
        message: `Your new branch "${approvedBranchName}" has been approved by Super Admin and is now live in the active directory!`,
        timestamp: 'Just now',
        type: 'success',
        read: false,
        roleTarget: 'merchant',
        merchantId: merchantIdForNotification
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const rejectBranch = (branchId: string, reason?: string) => {
    let rejectedBranchName = '';
    let merchantIdForNotification = '';

    setBranches(prev => prev.map(b => {
      if (b.id === branchId) {
        rejectedBranchName = b.name;
        merchantIdForNotification = b.merchantId;
        return {
          ...b,
          status: 'rejected',
          approvalStatus: 'rejected',
          rejectionReason: reason || 'Requirements not met'
        };
      }
      return b;
    }));

    if (rejectedBranchName) {
      addToast('warning', `Branch "${rejectedBranchName}" request rejected.`);

      // Notify Merchant
      const notif: AppNotification = {
        id: `notif_${Date.now()}`,
        title: 'Branch Request Rejected',
        message: `Your request for branch "${rejectedBranchName}" was rejected.${reason ? ' Reason: ' + reason : ''}`,
        timestamp: 'Just now',
        type: 'warning',
        read: false,
        roleTarget: 'merchant',
        merchantId: merchantIdForNotification
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const addBranch = (branchData: Omit<Branch, 'id'>) => {
    const id = `br_${Date.now()}`;
    const merchantObj = merchants.find(m => m.id === branchData.merchantId);
    const branch: Branch = {
      ...branchData,
      id,
      status: 'pending_approval',
      approvalStatus: 'pending',
      requestedAt: new Date().toISOString().split('T')[0]
    };
    setBranches(prev => [branch, ...prev]);
    addToast('info', `Branch "${branch.name}" created and submitted for Super Admin review.`);

    // Create Notification for Super Admin
    const notif: AppNotification = {
      id: `notif_branch_${Date.now()}`,
      title: 'New Branch Approval Request',
      message: `Merchant "${merchantObj?.businessName || 'Merchant'}" created branch "${branch.name}" in ${branch.city}. Pending review.`,
      timestamp: 'Just now',
      type: 'warning',
      read: false,
      roleTarget: 'super_admin'
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const updateBranch = (id: string, updates: Partial<Branch>) => {
    setBranches(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    addToast('success', 'Branch updated.');
  };

  const deleteBranch = (id: string) => {
    setBranches(prev => prev.filter(b => b.id !== id));
    addToast('info', 'Branch removed.');
  };

  const addCategory = (categoryData: Omit<Category, 'id'>): Category => {
    const uniqueSuffix = Math.random().toString(36).slice(2, 7);
    const id = `cat_${Date.now()}_${uniqueSuffix}`;
    const cat: Category = { ...categoryData, id };
    setCategories(prev => [...prev, cat]);
    addToast('success', `Category "${cat.name}" created.`);
    return cat;
  };

  const updateCategory = (id: string, updates: Partial<Category>) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    addToast('success', 'Category updated.');
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    addToast('info', 'Category removed.');
  };

  const addFlyer = (flyerData: Omit<Flyer, 'id' | 'createdAt' | 'viewsCount' | 'sharesCount'>) => {
    const id = `fly_${Date.now()}`;
    const flyer: Flyer = {
      ...flyerData,
      id,
      viewsCount: 0,
      sharesCount: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setFlyers(prev => [flyer, ...prev]);
    addToast('success', `Flyer "${flyer.title}" created successfully!`);
  };

  const updateFlyer = (id: string, updates: Partial<Flyer>) => {
    setFlyers(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
    addToast('success', 'Flyer updated.');
  };

  const deleteFlyer = (id: string) => {
    setFlyers(prev => prev.filter(f => f.id !== id));
    addToast('info', 'Flyer deleted.');
  };

  const toggleFlyerStatus = (id: string) => {
    setFlyers(prev => prev.map(f => {
      if (f.id === id) {
        const nextStatus = f.status === 'published' ? 'deactivated' : 'published';
        addToast('info', `Flyer status set to ${nextStatus}.`);
        return { ...f, status: nextStatus };
      }
      return f;
    }));
  };

  const addOfferBanner = (bannerData: Omit<OfferBanner, 'id'>) => {
    const id = `ob_${Date.now()}`;
    const banner: OfferBanner = { ...bannerData, id };
    setOfferBanners(prev => [banner, ...prev]);
    addToast('success', `Offer Banner "${banner.title}" created.`);
  };

  const updateOfferBanner = (id: string, updates: Partial<OfferBanner>) => {
    setOfferBanners(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    addToast('success', 'Offer banner updated.');
  };

  const deleteOfferBanner = (id: string) => {
    setOfferBanners(prev => prev.filter(b => b.id !== id));
    addToast('info', 'Offer banner deleted.');
  };

  const addSaleItem = (itemData: Omit<SaleItem, 'id'>) => {
    const id = `sale_${Date.now()}`;
    const saleItem: SaleItem = { ...itemData, id };
    setSaleItems(prev => [saleItem, ...prev]);
    addToast('success', `Sale item "${saleItem.name}" added — live in app!`);
  };

  const updateSaleItem = (id: string, updates: Partial<Omit<SaleItem, 'id'>>) => {
    setSaleItems(prev =>
      prev.map(item => (item.id === id ? { ...item, ...updates } : item))
    );
    addToast('success', 'Sale item updated successfully.');
  };

  const deleteSaleItem = (id: string) => {
    setSaleItems(prev => prev.filter(item => item.id !== id));
    addToast('info', 'Sale item deleted.');
  };

  const updateSaleItemStatus = (id: string, status: SaleItem['status']) => {
    setSaleItems(prev =>
      prev.map(item => (item.id === id ? { ...item, status } : item))
    );
    addToast('success', `Sale item set to ${status === 'active' ? 'Active' : 'Inactive'}.`);
  };

  const addCoupon = (couponData: Omit<Coupon, 'id' | 'timesUsed'>) => {
    const id = `coup_${Date.now()}`;
    const coupon: Coupon = { ...couponData, id, timesUsed: 0 };
    setCoupons(prev => [coupon, ...prev]);
    addToast('success', `Coupon "${coupon.code}" created.`);
  };

  const updateCoupon = (id: string, updates: Partial<Coupon>) => {
    setCoupons(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    addToast('success', 'Coupon updated.');
  };

  const deleteCoupon = (id: string) => {
    setCoupons(prev => prev.filter(c => c.id !== id));
    addToast('info', 'Coupon removed.');
  };

  // Tour Operator & Tour Package Handlers
  const addTourOperator = (
    opData: Omit<TourOperator, 'id' | 'createdAt' | 'status' | 'approvalStatus'> & {
      status?: TourOperator['status'];
      approvalStatus?: TourOperator['approvalStatus'];
    }
  ): TourOperator => {
    const id = `top_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const today = new Date().toISOString().split('T')[0];
    const op: TourOperator = {
      ...opData,
      id,
      status: opData.status ?? 'pending_approval',
      approvalStatus: opData.approvalStatus ?? 'pending',
      createdAt: today,
    };
    lastLocalMutationRef.current = Date.now();
    urgentSaveRef.current = true;
    setTourOperators(prev => [op, ...prev]);

    const notif: AppNotification = {
      id: `notif_top_${Date.now()}`,
      title: 'New Tour Operator Signup',
      message: `"${op.operatorName}" (${op.contactName}) signed up as a Tour Operator and is awaiting Super Admin approval.`,
      timestamp: 'Just now',
      type: 'warning',
      read: false,
      roleTarget: 'super_admin',
    };
    setNotifications(prev => [notif, ...prev]);
    addToast('info', `Tour Operator account "${op.operatorName}" submitted for Super Admin approval.`);
    return op;
  };

  const updateTourOperator = (id: string, updates: Partial<TourOperator>) => {
    lastLocalMutationRef.current = Date.now();
    urgentSaveRef.current = true;
    setTourOperators(prev => prev.map(op => (op.id === id ? { ...op, ...updates } : op)));
    addToast('success', 'Tour Operator updated.');
  };

  const approveTourOperator = (id: string) => {
    const target = tourOperators.find(op => op.id === id);
    if (!target) return;
    lastLocalMutationRef.current = Date.now();
    urgentSaveRef.current = true;
    setTourOperators(prev =>
      prev.map(op =>
        op.id === id
          ? { ...op, status: 'active', approvalStatus: 'approved', rejectionReason: undefined }
          : op
      )
    );
    addToast('success', `Tour Operator "${target.operatorName}" approved! They can now list tour packages.`);
  };

  const rejectTourOperator = (id: string, reason?: string) => {
    const target = tourOperators.find(op => op.id === id);
    if (!target) return;
    const finalReason = reason?.trim() || 'Requirements not met';
    lastLocalMutationRef.current = Date.now();
    urgentSaveRef.current = true;
    setTourOperators(prev =>
      prev.map(op =>
        op.id === id
          ? { ...op, status: 'rejected', approvalStatus: 'rejected', rejectionReason: finalReason }
          : op
      )
    );
    addToast('warning', `Tour Operator "${target.operatorName}" rejected.`);
  };

  const addTourPackage = (pkgData: Omit<TourPackage, 'id' | 'createdAt'>) => {
    const id = `tour_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
    const pkg: TourPackage = {
      ...pkgData,
      id,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setTourPackages(prev => [pkg, ...prev]);
    addToast('success', `Tour package "${pkg.title}" added successfully!`);
  };

  const updateTourPackage = (id: string, updates: Partial<Omit<TourPackage, 'id' | 'createdAt'>>) => {
    setTourPackages(prev => prev.map(pkg => (pkg.id === id ? { ...pkg, ...updates } : pkg)));
    addToast('success', 'Tour package updated successfully.');
  };

  const deleteTourPackage = (id: string) => {
    setTourPackages(prev => prev.filter(pkg => pkg.id !== id));
    void deleteTourPackageFromDb(id);
    addToast('info', 'Tour package deleted.');
  };

  const updateTourBookingStatus = (id: string, status: TourBooking['status']) => {
    setTourBookings(prev => prev.map(b => (b.id === id ? { ...b, status } : b)));
    void patchTourBookingStatusInDb(id, status);
    addToast('success', `Booking marked as ${status}.`);
  };

  const refreshTourBookings = async () => {
    const live = await fetchTourBookingsFromDb();
    if (live) {
      setTourBookings(live);
      addToast('success', `Synced ${live.length} tour booking(s) from database.`);
    } else {
      addToast('info', 'Showing saved tour bookings (database table not reachable).');
    }
  };

  const refreshTourOperators = async (showToast = true) => {
    await syncTourOperatorsFromRemote(showToast);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const resetToDemoData = () => {
    setMerchants(INITIAL_MERCHANTS);
    setStores(INITIAL_STORES);
    setBranches(INITIAL_BRANCHES);
    setCategories(INITIAL_CATEGORIES);
    setFlyers(INITIAL_FLYERS);
    setOfferBanners(INITIAL_OFFER_BANNERS);
    setCoupons(INITIAL_COUPONS);
    setPayments(INITIAL_PAYMENTS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSettings(INITIAL_SETTINGS);
    setConcernReports(INITIAL_CONCERN_REPORTS);
    addToast('info', 'Reset all state back to initial demo data.');
  };

  const login = (
    selectedRole: UserRole,
    email: string,
    targetMerchantId?: string,
    targetTourOperatorId?: string,
    targetMoneyExchangeId?: string
  ) => {
    setRoleState(selectedRole);
    if (selectedRole === 'merchant' && targetMerchantId) {
      setActiveMerchantIdState(targetMerchantId);
    }
    if (selectedRole === 'tour_operator' && targetTourOperatorId) {
      setActiveTourOperatorIdState(targetTourOperatorId);
    }
    const foundMerchant = selectedRole === 'merchant'
      ? merchants.find(m => m.id === (targetMerchantId || activeMerchantId))
      : undefined;
    const foundOperator = selectedRole === 'tour_operator'
      ? tourOperators.find(op => op.id === (targetTourOperatorId || activeTourOperatorId))
      : undefined;

    const user: AuthUser = {
      name:
        selectedRole === 'super_admin'
          ? 'Alex Thorne'
          : selectedRole === 'tour_operator'
            ? foundOperator?.contactName || foundOperator?.operatorName || 'Tour Operator'
            : selectedRole === 'money_exchange'
              ? email.split('@')[0] || 'Money Exchange'
              : foundMerchant?.ownerName || 'Store Owner',
      email:
        email ||
        (selectedRole === 'super_admin'
          ? 'admin@xamate.com'
          : selectedRole === 'tour_operator'
            ? foundOperator?.email || 'operator@xamate.com'
            : selectedRole === 'money_exchange'
              ? 'exchange@xamate.com'
              : foundMerchant?.email || 'merchant@xamate.com'),
      role: selectedRole,
      merchantId: selectedRole === 'merchant' ? (targetMerchantId || activeMerchantId) : undefined,
      tourOperatorId: selectedRole === 'tour_operator' ? (targetTourOperatorId || activeTourOperatorId) : undefined,
      moneyExchangeId: selectedRole === 'money_exchange' ? targetMoneyExchangeId : undefined,
    };

    setCurrentUser(user);
    setIsAuthenticated(true);
    setActiveNavState(
      selectedRole === 'tour_operator'
        ? 'tour-packages'
        : selectedRole === 'money_exchange'
          ? 'money-exchange'
          : 'dashboard'
    );
    const targetName =
      selectedRole === 'super_admin'
        ? 'Super Admin'
        : selectedRole === 'tour_operator'
          ? foundOperator?.operatorName || 'Tour Operator'
          : selectedRole === 'money_exchange'
            ? 'Money Exchange'
            : foundMerchant?.businessName || 'Merchant';
    addToast('success', `Logged in successfully as ${targetName}`);
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    addToast('info', 'Signed out from session successfully.');
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        currentUser,
        login,
        logout,
        role,
        setRole,
        activeMerchantId,
        setActiveMerchantId,
        activeMerchant,
        activeTourOperatorId,
        setActiveTourOperatorId,
        activeTourOperator,
        activeNav,
        setActiveNav,
        plans,
        merchants,
        stores,
        branches,
        categories,
        flyers,
        offerBanners,
        saleItems,
        coupons,
        payments,
        notifications,
        settings,
        concernReports,
        tourOperators,
        tourPackages,
        tourBookings,
        toasts,
        addMerchant,
        updateMerchant,
        toggleMerchantStatus,
        recordPayment,
        addConcernReport,
        updateConcernReportStatus,
        updateSubscriptionPlan,
        updateSubscriptionPackage,
        updatePlatformSettings,
        approveBranch,
        rejectBranch,
        approveStore,
        rejectStore,
        addStore,
        updateStore,
        deleteStore,
        addBranch,
        updateBranch,
        deleteBranch,
        addCategory,
        updateCategory,
        deleteCategory,
        addFlyer,
        updateFlyer,
        deleteFlyer,
        toggleFlyerStatus,
        addOfferBanner,
        updateOfferBanner,
        deleteOfferBanner,
        addSaleItem,
        updateSaleItem,
        deleteSaleItem,
        updateSaleItemStatus,
        addCoupon,
        updateCoupon,
        deleteCoupon,
        addTourOperator,
        updateTourOperator,
        approveTourOperator,
        rejectTourOperator,
        addTourPackage,
        updateTourPackage,
        deleteTourPackage,
        updateTourBookingStatus,
        refreshTourBookings,
        refreshTourOperators,
        addToast,
        removeToast,
        resetToDemoData,
        markNotificationAsRead
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
