import {
  CustomExchangeCurrency,
  ExchangeCurrencyCode,
  ExchangeCurrencyRates,
  MoneyExchangeBranch,
} from '../types';
import { EXCHANGE_CURRENCIES } from './exchangeRates';

export const EXCHANGE_CURRENCY_META: Record<
  ExchangeCurrencyCode,
  { name: string; country: string; flag: string; sample: string }
> = {
  PKR: { name: 'Pakistani Rupee', country: 'Pakistan', flag: '🇵🇰', sample: '76.50' },
  INR: { name: 'Indian Rupee', country: 'India', flag: '🇮🇳', sample: '23.65' },
  BDT: { name: 'Bangladeshi Taka', country: 'Bangladesh', flag: '🇧🇩', sample: '33.70' },
  PHP: { name: 'Philippine Peso', country: 'Philippines', flag: '🇵🇭', sample: '15.42' },
  LKR: { name: 'Sri Lankan Rupee', country: 'Sri Lanka', flag: '🇱🇰', sample: '82.20' },
  NPR: { name: 'Nepalese Rupee', country: 'Nepal', flag: '🇳🇵', sample: '37.60' },
};

/**
 * Curated popular remittance & international currencies users can add with one tap.
 */
export const POPULAR_EXTRA_CURRENCIES: CustomExchangeCurrency[] = [
  { code: 'USD', name: 'US Dollar', country: 'United States', flag: '🇺🇸', sample: '0.2747' },
  { code: 'EUR', name: 'Euro', country: 'Europe', flag: '🇪🇺', sample: '0.2530' },
  { code: 'GBP', name: 'British Pound', country: 'United Kingdom', flag: '🇬🇧', sample: '0.2160' },
  { code: 'SAR', name: 'Saudi Riyal', country: 'Saudi Arabia', flag: '🇸🇦', sample: '1.0300' },
  { code: 'AED', name: 'UAE Dirham', country: 'UAE', flag: '🇦🇪', sample: '1.0100' },
  { code: 'OMR', name: 'Omani Rial', country: 'Oman', flag: '🇴🇲', sample: '0.1058' },
  { code: 'BHD', name: 'Bahraini Dinar', country: 'Bahrain', flag: '🇧🇭', sample: '0.1035' },
  { code: 'KWD', name: 'Kuwaiti Dinar', country: 'Kuwait', flag: '🇰🇼', sample: '0.0842' },
  { code: 'EGP', name: 'Egyptian Pound', country: 'Egypt', flag: '🇪🇬', sample: '13.45' },
  { code: 'JOD', name: 'Jordanian Dinar', country: 'Jordan', flag: '🇯🇴', sample: '0.1948' },
  { code: 'TRY', name: 'Turkish Lira', country: 'Turkey', flag: '🇹🇷', sample: '9.45' },
  { code: 'MYR', name: 'Malaysian Ringgit', country: 'Malaysia', flag: '🇲🇾', sample: '1.22' },
  { code: 'IDR', name: 'Indonesian Rupiah', country: 'Indonesia', flag: '🇮🇩', sample: '4350' },
  { code: 'THB', name: 'Thai Baht', country: 'Thailand', flag: '🇹🇭', sample: '9.40' },
  { code: 'CNY', name: 'Chinese Yuan', country: 'China', flag: '🇨🇳', sample: '1.99' },
  { code: 'KES', name: 'Kenyan Shilling', country: 'Kenya', flag: '🇰🇪', sample: '35.50' },
  { code: 'ETB', name: 'Ethiopian Birr', country: 'Ethiopia', flag: '🇪🇹', sample: '34.20' },
  { code: 'UGX', name: 'Ugandan Shilling', country: 'Uganda', flag: '🇺🇬', sample: '1010' },
  { code: 'NGN', name: 'Nigerian Naira', country: 'Nigeria', flag: '🇳🇬', sample: '420.00' },
  { code: 'GHS', name: 'Ghanaian Cedi', country: 'Ghana', flag: '🇬🇭', sample: '4.15' },
  { code: 'MAD', name: 'Moroccan Dirham', country: 'Morocco', flag: '🇲🇦', sample: '2.73' },
  { code: 'SDG', name: 'Sudanese Pound', country: 'Sudan', flag: '🇸🇩', sample: '165.00' },
];

export const getCurrencyDisplayMeta = (
  code: string,
  customCurrencies: CustomExchangeCurrency[] = []
): { code: string; name: string; country: string; flag: string; sample: string; isCore: boolean } => {
  const upper = code.trim().toUpperCase();
  if ((EXCHANGE_CURRENCIES as string[]).includes(upper)) {
    const core = EXCHANGE_CURRENCY_META[upper as ExchangeCurrencyCode];
    return { code: upper, ...core, isCore: true };
  }
  const found = customCurrencies.find(c => c.code.toUpperCase() === upper);
  if (found) {
    return {
      code: upper,
      name: found.name,
      country: found.country,
      flag: found.flag || '🌍',
      sample: found.sample || '0.00',
      isCore: false,
    };
  }
  const popular = POPULAR_EXTRA_CURRENCIES.find(c => c.code.toUpperCase() === upper);
  if (popular) {
    return {
      code: upper,
      name: popular.name,
      country: popular.country,
      flag: popular.flag,
      sample: popular.sample || '0.00',
      isCore: false,
    };
  }
  return {
    code: upper,
    name: `${upper} Currency`,
    country: upper,
    flag: '🌍',
    sample: '0.00',
    isCore: false,
  };
};

export interface ParsedCsvRateRow {
  rowNumber: number;
  date: string;
  branchInput: string;
  branchId: string; // 'all' or matched branch ID
  branchLabel: string;
  rates: ExchangeCurrencyRates;
  fee: number;
  note: string;
  enabled: boolean;
  errors: string[];
  warnings: string[];
}

export interface CsvParseResult {
  rows: ParsedCsvRateRow[];
  fileError?: string;
}

const escapeCsvField = (value: string | number | boolean): string => {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
};

/**
 * Generates an Excel/Google Sheets ready CSV template with headers and example rows.
 */
export const buildExchangeRatesCsvTemplate = (
  branches: MoneyExchangeBranch[],
  customCurrencies: CustomExchangeCurrency[] = []
): string => {
  const today = new Date().toISOString().split('T')[0];
  const allCodes = [
    ...EXCHANGE_CURRENCIES,
    ...customCurrencies.map(c => c.code.toUpperCase()),
  ];
  const header = ['date', 'branch', ...allCodes, 'fee', 'note', 'enabled'].join(',');

  const sampleForCode = (code: string, offset = 0): string => {
    const meta = getCurrencyDisplayMeta(code, customCurrencies);
    const num = Number(meta.sample);
    if (Number.isFinite(num) && num > 0) {
      return (num + offset).toFixed(num < 2 ? 4 : 2);
    }
    return '0.00';
  };

  const sampleAll = [
    today,
    'all',
    ...allCodes.map(c => sampleForCode(c, 0)),
    '15',
    'Official Counter Rate • App & Branch',
    'true',
  ]
    .map(escapeCsvField)
    .join(',');

  const lines = [header, sampleAll];

  if (branches.length > 0) {
    branches.forEach((b, idx) => {
      const sampleBranch = [
        today,
        b.name,
        ...allCodes.map(c => sampleForCode(c, idx === 0 ? 0.05 : 0.02)),
        '15',
        `${b.name} Daily Rate`,
        idx === 0 ? 'true' : 'false',
      ]
        .map(escapeCsvField)
        .join(',');
      lines.push(sampleBranch);
    });
  } else {
    const sampleBranchHint = [
      today,
      'Main Branch',
      ...allCodes.map(c => sampleForCode(c, 0.05)),
      '15',
      'Direct Bank Deposit',
      'false',
    ]
      .map(escapeCsvField)
      .join(',');
    lines.push(sampleBranchHint);
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
};

export const downloadExchangeRatesCsvTemplate = (
  exchangeName: string,
  branches: MoneyExchangeBranch[],
  customCurrencies: CustomExchangeCurrency[] = []
): void => {
  const csv = buildExchangeRatesCsvTemplate(branches, customCurrencies);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const slug = (exchangeName || 'exchange')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug || 'xamate'}-exchange-rates-template.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/**
 * RFC-4180 compliant CSV parser handling quoted commas, escaped quotes, and CRLF/LF.
 */
const tokenizeCsv = (text: string): string[][] => {
  const cleaned = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some(cell => cell !== '')) rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some(cell => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  row.push(field.trim());
  if (row.some(cell => cell !== '')) rows.push(row);

  return rows;
};

const normalizeDate = (raw: string): { value: string; valid: boolean } => {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: new Date().toISOString().split('T')[0], valid: true };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const d = new Date(`${trimmed}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().startsWith(trimmed)) {
      return { value: trimmed, valid: true };
    }
    return { value: trimmed, valid: false };
  }
  const dmY = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmY) {
    const dd = dmY[1].padStart(2, '0');
    const mm = dmY[2].padStart(2, '0');
    const yyyy = dmY[3];
    const iso = `${yyyy}-${mm}-${dd}`;
    const d = new Date(`${iso}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().startsWith(iso)) {
      return { value: iso, valid: true };
    }
  }
  return { value: trimmed, valid: false };
};

const parseEnabledFlag = (raw: string): { value: boolean; recognized: boolean } => {
  const v = raw.trim().toLowerCase();
  if (!v) return { value: true, recognized: true };
  if (['true', '1', 'yes', 'y', 'enabled', 'active', 'live', 'on'].includes(v)) {
    return { value: true, recognized: true };
  }
  if (['false', '0', 'no', 'n', 'disabled', 'inactive', 'draft', 'off'].includes(v)) {
    return { value: false, recognized: true };
  }
  return { value: true, recognized: false };
};

export const parseExchangeRatesCsv = (
  csvText: string,
  branches: MoneyExchangeBranch[],
  customCurrencies: CustomExchangeCurrency[] = []
): CsvParseResult => {
  const matrix = tokenizeCsv(csvText);
  if (matrix.length < 2) {
    return {
      rows: [],
      fileError: 'CSV must include a header row and at least one data row.',
    };
  }

  const rawHeaders = matrix[0].map(h => h.trim().toLowerCase().replace(/[\s-]+/g, '_'));
  const findCol = (aliases: string[]) => rawHeaders.findIndex(h => aliases.includes(h));

  const dateCol = findCol(['date', 'rate_date', 'day']);
  const branchCol = findCol(['branch', 'branch_name', 'branch_id', 'scope', 'apply_to']);
  const feeCol = findCol(['fee', 'transfer_fee', 'fee_qar', 'charge']);
  const noteCol = findCol(['note', 'notes', 'remark', 'remarks']);
  const enabledCol = findCol(['enabled', 'status', 'active', 'publish']);

  const allCodes = [
    ...EXCHANGE_CURRENCIES,
    ...customCurrencies.map(c => c.code.toUpperCase()),
  ];

  const currencyCols: Record<string, number> = {};
  for (const code of allCodes) {
    currencyCols[code] = findCol([
      code.toLowerCase(),
      `1_qar_${code.toLowerCase()}`,
      `rate_${code.toLowerCase()}`,
    ]);
  }

  const foundAnyCurrency = allCodes.some(c => currencyCols[c] !== -1);
  if (!foundAnyCurrency) {
    return {
      rows: [],
      fileError:
        'Could not find currency columns (PKR, INR, BDT, PHP, LKR, NPR). Please download and use the CSV template.',
    };
  }

  const branchById = new Map<string, MoneyExchangeBranch>();
  const branchByName = new Map<string, MoneyExchangeBranch>();
  for (const b of branches) {
    branchById.set(b.id.trim().toLowerCase(), b);
    branchByName.set(b.name.trim().toLowerCase(), b);
  }

  const today = new Date().toISOString().split('T')[0];
  const parsed: ParsedCsvRateRow[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const cells = matrix[i];
    const rowNumber = i + 1;
    const errors: string[] = [];
    const warnings: string[] = [];

    const rawDate = dateCol >= 0 ? cells[dateCol] || '' : '';
    const dateRes = normalizeDate(rawDate);
    if (!dateRes.valid) {
      errors.push(`Invalid date "${rawDate}" (use YYYY-MM-DD)`);
    } else if (!rawDate) {
      warnings.push(`Blank date defaulted to ${today}`);
    }

    const rawBranch = branchCol >= 0 ? cells[branchCol] || '' : 'all';
    const branchKey = rawBranch.trim().toLowerCase();
    let branchId = 'all';
    let branchLabel = 'All Branches';
    if (!branchKey || ['all', 'all branches', 'all_branches', '*', 'every branch'].includes(branchKey)) {
      branchId = 'all';
      branchLabel = 'All Branches';
    } else {
      const matched = branchById.get(branchKey) || branchByName.get(branchKey);
      if (matched) {
        branchId = matched.id;
        branchLabel = `${matched.name} (${matched.type})`;
      } else {
        errors.push(`Unknown branch "${rawBranch}" (use "all" or exact branch name)`);
        branchId = '';
        branchLabel = rawBranch;
      }
    }

    const rates: ExchangeCurrencyRates = {
      PKR: 0,
      INR: 0,
      BDT: 0,
      PHP: 0,
      LKR: 0,
      NPR: 0,
    };
    for (const code of allCodes) {
      const idx = currencyCols[code];
      if (idx === -1) continue;
      const rawVal = (cells[idx] || '').replace(/,/g, '').trim();
      if (!rawVal) {
        rates[code] = 0;
        continue;
      }
      const num = Number(rawVal);
      if (!Number.isFinite(num) || num < 0) {
        errors.push(`Invalid ${code} rate "${cells[idx]}"`);
      } else {
        rates[code] = num;
      }
    }
    if (!allCodes.some(c => (rates[c] || 0) > 0)) {
      errors.push('At least one currency rate must be greater than 0');
    }

    const rawFee = feeCol >= 0 ? (cells[feeCol] || '').replace(/,/g, '').trim() : '';
    let fee = 0;
    if (rawFee) {
      const numFee = Number(rawFee);
      if (!Number.isFinite(numFee) || numFee < 0) {
        errors.push(`Invalid fee "${rawFee}"`);
      } else {
        fee = numFee;
      }
    }

    const note = noteCol >= 0 ? (cells[noteCol] || '').trim() : '';

    const rawEnabled = enabledCol >= 0 ? cells[enabledCol] || '' : 'true';
    const enabledRes = parseEnabledFlag(rawEnabled);
    if (!enabledRes.recognized) {
      warnings.push(`Unknown enabled value "${rawEnabled}", defaulted to enabled`);
    }

    parsed.push({
      rowNumber,
      date: dateRes.value,
      branchInput: rawBranch || 'all',
      branchId,
      branchLabel,
      rates,
      fee,
      note,
      enabled: enabledRes.value,
      errors,
      warnings,
    });
  }

  return { rows: parsed };
};
