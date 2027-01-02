import {
  BusinessDayName,
  DayBusinessHours,
  ExchangeCurrencyCode,
  ExchangeCurrencyRates,
  ExchangeSubscriptionCurrency,
  MoneyExchange,
  MoneyExchangeBranch,
  MoneyExchangeRatePost,
  MoneyExchangeSubscriptionSettings,
  PublishedExchangeBranchRate,
  PublishedExchangeRateItem,
} from '../types';

export const EXCHANGE_CURRENCIES: ExchangeCurrencyCode[] = [
  'PKR',
  'INR',
  'BDT',
  'PHP',
  'LKR',
  'NPR',
];

export const RATE_NOTE_PRESETS = [
  'Official Counter Rate',
  'App & Branch',
  'Cash pickup & Bank transfer',
  'Direct Bank Deposit',
  'Live from branches',
];

export const QAR_PER_USD = 3.64;
export const DEFAULT_MONTHLY_USD = 137.3626;
export const DEFAULT_YEARLY_USD = DEFAULT_MONTHLY_USD * 12; // 1648.3512

export const SUBSCRIPTION_COUNTRY_LIST: Array<{
  country: string;
  currency: ExchangeSubscriptionCurrency;
  flag: string;
  decimals: number;
}> = [
  { country: 'United States', currency: 'USD', flag: 'US', decimals: 4 },
  { country: 'Qatar', currency: 'QAR', flag: 'QA', decimals: 2 },
  { country: 'Pakistan', currency: 'PKR', flag: 'PK', decimals: 0 },
  { country: 'India', currency: 'INR', flag: 'IN', decimals: 0 },
  { country: 'Bangladesh', currency: 'BDT', flag: 'BD', decimals: 0 },
  { country: 'Philippines', currency: 'PHP', flag: 'PH', decimals: 0 },
  { country: 'Sri Lanka', currency: 'LKR', flag: 'LK', decimals: 0 },
  { country: 'Nepal', currency: 'NPR', flag: 'NP', decimals: 0 },
  { country: 'Saudi Arabia', currency: 'SAR', flag: 'SA', decimals: 2 },
  { country: 'UAE', currency: 'AED', flag: 'AE', decimals: 2 },
  { country: 'Oman', currency: 'OMR', flag: 'OM', decimals: 3 },
  { country: 'Bahrain', currency: 'BHD', flag: 'BH', decimals: 3 },
  { country: 'Kuwait', currency: 'KWD', flag: 'KW', decimals: 3 },
];

export const DEFAULT_MONEY_EXCHANGE_SETTINGS: MoneyExchangeSubscriptionSettings = {
  subscriptionRequired: true,
  monthlyPriceQar: 500, // Equivalent to USD 137.3626 @ 1 USD = 3.64 QAR
  yearlyPriceQar: 6000, // Yearly = Monthly x 12 (USD 1,648.3512)
  defaultTrialDays: 14,
  conversionRatesFromQar: {
    USD: 1 / QAR_PER_USD,
    QAR: 1,
    PKR: 76.5,
    INR: 23.65,
    BDT: 33.7,
    PHP: 15.42,
    LKR: 82.2,
    NPR: 37.6,
    SAR: 1.03,
    AED: 1.01,
    OMR: 0.106,
    BHD: 0.104,
    KWD: 0.084,
  },
  updatedAt: new Date().toISOString(),
};

export const formatDisplayTimestamp = (date = new Date()): string => {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  let hours = date.getHours();
  const mins = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${yyyy}-${mm}-${dd} ${String(hours).padStart(2, '0')}:${mins} ${ampm}`;
};

export const normalizeWhatsappDigits = (raw?: string): string => {
  return (raw || '').replace(/[^\d]/g, '');
};

export const isSafeExternalUrl = (raw?: string): boolean => {
  if (!raw) return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isSubscriptionExpired = (exchange: MoneyExchange, todayStr?: string): boolean => {
  if (!exchange.subscriptionEnd) return false;
  const today = todayStr || new Date().toISOString().split('T')[0];
  return exchange.subscriptionEnd < today;
};

/**
 * Checks whether an exchange is eligible to be published to app_settings.admin_panel_state.exchangeRates.
 */
export const isExchangeLiveEligible = (
  exchange: MoneyExchange,
  settings: MoneyExchangeSubscriptionSettings,
  todayStr?: string
): boolean => {
  if (!exchange.enabled) return false;
  if (exchange.approvalStatus !== 'approved') return false;
  if (exchange.manualOverrideEnabled) return true;
  if (!settings.subscriptionRequired) return true;
  if (exchange.subscriptionPaymentStatus === 'unpaid') return false;
  if (isSubscriptionExpired(exchange, todayStr)) return false;
  return true;
};

const pickLatestRatePost = (posts: MoneyExchangeRatePost[]): MoneyExchangeRatePost | undefined => {
  if (posts.length === 0) return undefined;
  return [...posts].sort((a, b) => {
    const byDate = (b.date || '').localeCompare(a.date || '');
    if (byDate !== 0) return byDate;
    return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
  })[0];
};

const hasAnyRate = (rates?: ExchangeCurrencyRates): boolean => {
  if (!rates) return false;
  return Object.values(rates).some(v => Number(v) > 0);
};

export const sanitizeExchangeRates = (
  rates?: Record<string, unknown>
): ExchangeCurrencyRates => {
  const out: ExchangeCurrencyRates = {
    PKR: Number(rates?.PKR) || 0,
    INR: Number(rates?.INR) || 0,
    BDT: Number(rates?.BDT) || 0,
    PHP: Number(rates?.PHP) || 0,
    LKR: Number(rates?.LKR) || 0,
    NPR: Number(rates?.NPR) || 0,
  };
  if (rates && typeof rates === 'object') {
    for (const [rawKey, rawVal] of Object.entries(rates)) {
      const key = rawKey.trim().toUpperCase();
      if (!key || (EXCHANGE_CURRENCIES as string[]).includes(key)) continue;
      const num = Number(rawVal);
      if (Number.isFinite(num) && num > 0) {
        out[key] = num;
      }
    }
  }
  return out;
};

/**
 * Builds the exact app-ready exchangeRates array written to app_settings.admin_panel_state.exchangeRates.
 * Includes ONLY enabled, approved, subscription-valid exchanges and ONLY enabled latest rates + enabled branches.
 */
export const buildPublishedExchangeRates = (
  exchanges: MoneyExchange[],
  branches: MoneyExchangeBranch[],
  ratePosts: MoneyExchangeRatePost[],
  settings: MoneyExchangeSubscriptionSettings
): PublishedExchangeRateItem[] => {
  const today = new Date().toISOString().split('T')[0];
  const output: PublishedExchangeRateItem[] = [];

  for (const ex of exchanges) {
    if (!isExchangeLiveEligible(ex, settings, today)) continue;

    const exBranches = branches.filter(b => b.exchangeId === ex.id && b.enabled);
    const exActivePosts = ratePosts.filter(
      r => r.exchangeId === ex.id && r.enabled && hasAnyRate(r.rates)
    );
    if (exActivePosts.length === 0) continue;

    const allBranchesPost = pickLatestRatePost(exActivePosts.filter(r => r.branchId === 'all'));

    const branchRates: PublishedExchangeBranchRate[] = [];
    for (const br of exBranches) {
      const branchSpecific = pickLatestRatePost(
        exActivePosts.filter(r => r.branchId === br.id)
      );
      const effectivePost = branchSpecific || allBranchesPost;
      if (!effectivePost) continue;

      branchRates.push({
        branchId: br.id,
        branchName: br.name,
        type: br.type,
        location: br.location,
        ...(br.mapsLink && isSafeExternalUrl(br.mapsLink) ? { mapsLink: br.mapsLink.trim() } : {}),
        ...(br.timing ? { timing: br.timing } : {}),
        whatsapp: normalizeWhatsappDigits(br.whatsapp || ex.whatsapp),
        rates: sanitizeExchangeRates(effectivePost.rates),
        fee: Number(effectivePost.fee) || 0,
        note: effectivePost.note || '',
      });
    }

    // Main exchange card rate: prefer All Branches post, else Main Office branch post, else latest active post
    let mainPost = allBranchesPost;
    if (!mainPost) {
      const mainOffice = exBranches.find(b => b.type === 'Main Office');
      if (mainOffice) {
        mainPost = pickLatestRatePost(exActivePosts.filter(r => r.branchId === mainOffice.id));
      }
    }
    if (!mainPost) {
      mainPost = pickLatestRatePost(exActivePosts);
    }
    if (!mainPost) continue;

    output.push({
      id: ex.id,
      name: ex.name,
      ...(ex.logo ? { logo: ex.logo } : {}),
      branches: exBranches.length,
      verified: Boolean(ex.verified),
      fee: Number(mainPost.fee) || 0,
      note: mainPost.note || '',
      whatsapp: normalizeWhatsappDigits(ex.whatsapp),
      email: ex.email,
      crNumber: ex.crNumber,
      contactPerson: ex.contactPerson,
      mainOfficeLocation: ex.mainOfficeLocation,
      ...(ex.businessHours && ex.businessHours.length > 0
        ? (() => {
            const sanitized = sanitizeBusinessHours(ex.businessHours);
            const status = getExchangeOpenStatus(sanitized);
            return {
              businessHours: sanitized,
              isOpenNow: status.isOpen,
              openStatusLabel: status.label,
            };
          })()
        : {}),
      updatedAt: mainPost.updatedAt || ex.updatedAt || formatDisplayTimestamp(),
      rates: sanitizeExchangeRates(mainPost.rates),
      branchRates,
    });
  }

  return output;
};

/**
 * Returns live conversion factor from 1 QAR to the target currency.
 * For PKR/INR/BDT/PHP/LKR/NPR it averages active published exchange rates if available,
 * falling back to Super Admin conversionRatesFromQar.
 */
export const getEffectiveConversionRate = (
  currency: ExchangeSubscriptionCurrency,
  settings: MoneyExchangeSubscriptionSettings,
  publishedRates: PublishedExchangeRateItem[]
): { rate: number; source: 'live' | 'admin' } => {
  if (currency === 'QAR') return { rate: 1, source: 'admin' };

  if (EXCHANGE_CURRENCIES.includes(currency as ExchangeCurrencyCode)) {
    const code = currency as ExchangeCurrencyCode;
    const vals = publishedRates
      .map(item => Number(item.rates?.[code]) || 0)
      .filter(v => v > 0);
    if (vals.length > 0) {
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      return { rate: avg, source: 'live' };
    }
  }

  const configured = Number(settings.conversionRatesFromQar?.[currency]);
  return {
    rate: Number.isFinite(configured) && configured > 0
      ? configured
      : DEFAULT_MONEY_EXCHANGE_SETTINGS.conversionRatesFromQar[currency],
    source: 'admin',
  };
};

export const formatSubscriptionAmount = (
  qarAmount: number,
  currency: ExchangeSubscriptionCurrency,
  rate: number,
  decimals = 2
): string => {
  const converted = qarAmount * rate;
  const formatted = converted.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return `${currency} ${formatted}`;
};

export const buildEmptyRates = (): ExchangeCurrencyRates => ({
  PKR: 0,
  INR: 0,
  BDT: 0,
  PHP: 0,
  LKR: 0,
  NPR: 0,
});

export const WEEK_DAYS: BusinessDayName[] = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const createDefaultBusinessHours = (): DayBusinessHours[] =>
  WEEK_DAYS.map(day => ({
    day,
    open: '09:00',
    close: '22:00',
    closed: false,
  }));

export const sanitizeBusinessHours = (hours?: DayBusinessHours[]): DayBusinessHours[] => {
  const byDay = new Map<string, DayBusinessHours>();
  if (Array.isArray(hours)) {
    for (const item of hours) {
      if (item && typeof item.day === 'string') {
        byDay.set(item.day, {
          day: item.day as BusinessDayName,
          open: typeof item.open === 'string' && /^\d{2}:\d{2}$/.test(item.open) ? item.open : '09:00',
          close: typeof item.close === 'string' && /^\d{2}:\d{2}$/.test(item.close) ? item.close : '22:00',
          closed: Boolean(item.closed),
        });
      }
    }
  }
  return WEEK_DAYS.map(day => byDay.get(day) || { day, open: '09:00', close: '22:00', closed: false });
};

const JS_DAY_TO_NAME: BusinessDayName[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const parseTimeToMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
};

export interface ExchangeOpenStatus {
  isOpen: boolean;
  label: 'Open Now' | 'Closed';
  detail: string;
}

/**
 * Evaluates whether an exchange is currently Open or Closed based on its
 * full-week business hours schedule (including overnight hours).
 */
export const getExchangeOpenStatus = (
  hours?: DayBusinessHours[],
  now = new Date()
): ExchangeOpenStatus => {
  const schedule = sanitizeBusinessHours(hours);
  const byDay = new Map<BusinessDayName, DayBusinessHours>();
  for (const row of schedule) byDay.set(row.day, row);

  const todayIdx = now.getDay();
  const yesterdayIdx = (todayIdx + 6) % 7;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const yesterdayRow = byDay.get(JS_DAY_TO_NAME[yesterdayIdx]);
  if (yesterdayRow && !yesterdayRow.closed) {
    const yOpen = parseTimeToMinutes(yesterdayRow.open);
    const yClose = parseTimeToMinutes(yesterdayRow.close);
    if (yClose < yOpen && nowMinutes < yClose) {
      return { isOpen: true, label: 'Open Now', detail: `Closes at ${yesterdayRow.close}` };
    }
  }

  const todayRow = byDay.get(JS_DAY_TO_NAME[todayIdx]);
  if (!todayRow || todayRow.closed) {
    return { isOpen: false, label: 'Closed', detail: 'Closed today' };
  }

  const tOpen = parseTimeToMinutes(todayRow.open);
  const tClose = parseTimeToMinutes(todayRow.close);

  if (tOpen === tClose) {
    return { isOpen: true, label: 'Open Now', detail: 'Open 24 hours' };
  }
  if (tClose > tOpen) {
    if (nowMinutes >= tOpen && nowMinutes < tClose) {
      return { isOpen: true, label: 'Open Now', detail: `Closes at ${todayRow.close}` };
    }
    return {
      isOpen: false,
      label: 'Closed',
      detail: nowMinutes < tOpen ? `Opens at ${todayRow.open}` : 'Closed for today',
    };
  }
  // Overnight shift starting today
  if (nowMinutes >= tOpen) {
    return { isOpen: true, label: 'Open Now', detail: `Closes at ${todayRow.close}` };
  }
  return { isOpen: false, label: 'Closed', detail: `Opens at ${todayRow.open}` };
};

const COUNTRY_TO_CURRENCY: Record<string, ExchangeSubscriptionCurrency> = {
  US: 'USD',
  QA: 'QAR',
  PK: 'PKR',
  IN: 'INR',
  BD: 'BDT',
  PH: 'PHP',
  LK: 'LKR',
  NP: 'NPR',
  SA: 'SAR',
  AE: 'AED',
  OM: 'OMR',
  BH: 'BHD',
  KW: 'KWD',
};

const TIMEZONE_TO_CURRENCY: Record<string, ExchangeSubscriptionCurrency> = {
  'Asia/Qatar': 'QAR',
  'Asia/Karachi': 'PKR',
  'Asia/Kolkata': 'INR',
  'Asia/Calcutta': 'INR',
  'Asia/Dhaka': 'BDT',
  'Asia/Manila': 'PHP',
  'Asia/Colombo': 'LKR',
  'Asia/Kathmandu': 'NPR',
  'Asia/Katmandu': 'NPR',
  'Asia/Riyadh': 'SAR',
  'Asia/Dubai': 'AED',
  'Asia/Muscat': 'OMR',
  'Asia/Bahrain': 'BHD',
  'Asia/Kuwait': 'KWD',
};

/**
 * Synchronously detects the visitor's subscription currency from device timezone
 * and browser locale, falling back to USD if unsupported.
 */
export const detectLocalSubscriptionCurrency = (): ExchangeSubscriptionCurrency => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_CURRENCY[tz]) {
      return TIMEZONE_TO_CURRENCY[tz];
    }
  } catch {
    // Ignore Intl errors
  }

  try {
    const locales =
      typeof navigator !== 'undefined'
        ? [navigator.language, ...(navigator.languages || [])].filter(Boolean)
        : [];
    for (const loc of locales) {
      const match = loc.match(/[-_]([A-Za-z]{2})\b/);
      if (match) {
        const region = match[1].toUpperCase();
        if (COUNTRY_TO_CURRENCY[region]) {
          return COUNTRY_TO_CURRENCY[region];
        }
      }
    }
  } catch {
    // Ignore navigator errors
  }

  return 'USD';
};

/**
 * Attempts a lightweight IP country lookup to auto-select the visitor's local
 * subscription currency when timezone/locale is generic (e.g. en-US).
 */
const IP_CURRENCY_CACHE_KEY = 'xamate_detected_sub_currency';

export const fetchIpSubscriptionCurrency = async (): Promise<ExchangeSubscriptionCurrency | null> => {
  if (typeof fetch === 'undefined') return null;
  try {
    const cached = sessionStorage.getItem(IP_CURRENCY_CACHE_KEY) as ExchangeSubscriptionCurrency | null;
    if (cached && Object.values(COUNTRY_TO_CURRENCY).includes(cached)) {
      return cached;
    }
  } catch {
    // Ignore storage errors
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch('https://api.country.is/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { country?: string };
    const code = (data?.country || '').trim().toUpperCase();
    const detected = COUNTRY_TO_CURRENCY[code] || null;
    if (detected) {
      try {
        sessionStorage.setItem(IP_CURRENCY_CACHE_KEY, detected);
      } catch {
        // Ignore storage errors
      }
    }
    return detected;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
};

