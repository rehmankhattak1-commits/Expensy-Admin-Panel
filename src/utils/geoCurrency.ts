import { CURRENCIES, CurrencyOption } from '../data/currencies';

// Map ISO 3166-1 alpha-2 country codes to ISO 4217 currency codes
const COUNTRY_TO_CURRENCY: Record<string, string> = {
  AF: 'AFN', AL: 'ALL', DZ: 'DZD', AD: 'EUR', AO: 'AOA', AG: 'XCD', AR: 'ARS', AM: 'AMD',
  AW: 'AWG', AU: 'AUD', AT: 'EUR', AZ: 'AZN', BS: 'BSD', BH: 'BHD', BD: 'BDT', BB: 'BBD',
  BY: 'BYN', BE: 'EUR', BZ: 'BZD', BJ: 'XOF', BM: 'BMD', BT: 'BTN', BO: 'BOB', BA: 'BAM',
  BW: 'BWP', BR: 'BRL', BN: 'BND', BG: 'BGN', BF: 'XOF', BI: 'BIF', CV: 'CVE', KH: 'KHR',
  CM: 'XAF', CA: 'CAD', KY: 'KYD', CF: 'XAF', TD: 'XAF', CL: 'CLP', CN: 'CNY', CO: 'COP',
  KM: 'KMF', CG: 'XAF', CD: 'CDF', CR: 'CRC', CI: 'XOF', HR: 'EUR', CU: 'CUP', CW: 'ANG',
  CY: 'EUR', CZ: 'CZK', DK: 'DKK', DJ: 'DJF', DM: 'XCD', DO: 'DOP', EC: 'USD', EG: 'EGP',
  SV: 'USD', GQ: 'XAF', ER: 'ERN', EE: 'EUR', SZ: 'SZL', ET: 'ETB', FK: 'FKP', FJ: 'FJD',
  FI: 'EUR', FR: 'EUR', PF: 'XPF', GA: 'XAF', GM: 'GMD', GE: 'GEL', DE: 'EUR', GH: 'GHS',
  GI: 'GIP', GR: 'EUR', GD: 'XCD', GT: 'GTQ', GN: 'GNF', GW: 'XOF', GY: 'GYD', HT: 'HTG',
  HN: 'HNL', HK: 'HKD', HU: 'HUF', IS: 'ISK', IN: 'INR', ID: 'IDR', IR: 'IRR', IQ: 'IQD',
  IE: 'EUR', IL: 'ILS', IT: 'EUR', JM: 'JMD', JP: 'JPY', JO: 'JOD', KZ: 'KZT', KE: 'KES',
  KW: 'KWD', KG: 'KGS', LA: 'LAK', LV: 'EUR', LB: 'LBP', LS: 'LSL', LR: 'LRD', LY: 'LYD',
  LI: 'CHF', LT: 'EUR', LU: 'EUR', MO: 'MOP', MG: 'MGA', MW: 'MWK', MY: 'MYR', MV: 'MVR',
  ML: 'XOF', MT: 'EUR', MR: 'MRU', MU: 'MUR', MX: 'MXN', MD: 'MDL', MC: 'EUR', MN: 'MNT',
  ME: 'EUR', MA: 'MAD', MZ: 'MZN', MM: 'MMK', NA: 'NAD', NP: 'NPR', NL: 'EUR', NZ: 'NZD',
  NI: 'NIO', NE: 'XOF', NG: 'NGN', KP: 'KPW', MK: 'MKD', NO: 'NOK', OM: 'OMR', PK: 'PKR',
  PA: 'PAB', PG: 'PGK', PY: 'PYG', PE: 'PEN', PH: 'PHP', PL: 'PLN', PT: 'EUR', PR: 'USD',
  QA: 'QAR', RO: 'RON', RU: 'RUB', RW: 'RWF', KN: 'XCD', LC: 'XCD', VC: 'XCD', WS: 'WST',
  SM: 'EUR', ST: 'STN', SA: 'SAR', SN: 'XOF', RS: 'RSD', SC: 'SCR', SL: 'SLE', SG: 'SGD',
  SK: 'EUR', SI: 'EUR', SB: 'SBD', SO: 'SOS', ZA: 'ZAR', KR: 'KRW', SS: 'SSP', ES: 'EUR',
  LK: 'LKR', SD: 'SDG', SR: 'SRD', SE: 'SEK', CH: 'CHF', SY: 'SYP', TW: 'TWD', TJ: 'TJS',
  TZ: 'TZS', TH: 'THB', TL: 'USD', TG: 'XOF', TO: 'TOP', TT: 'TTD', TN: 'TND', TR: 'TRY',
  TM: 'TMT', UG: 'UGX', UA: 'UAH', AE: 'AED', GB: 'GBP', US: 'USD', UY: 'UYU', UZ: 'UZS',
  VU: 'VUV', VA: 'EUR', VE: 'VES', VN: 'VND', YE: 'YER', ZM: 'ZMW', ZW: 'ZWG'
};

// Map common IANA timezones to ISO 3166-1 alpha-2 country codes for instant detection
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Asia/Karachi': 'PK',
  'Asia/Riyadh': 'SA',
  'Asia/Dubai': 'AE',
  'Asia/Qatar': 'QA',
  'Asia/Kuwait': 'KW',
  'Asia/Muscat': 'OM',
  'Asia/Bahrain': 'BH',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Dhaka': 'BD',
  'Asia/Colombo': 'LK',
  'Asia/Kathmandu': 'NP',
  'Asia/Kabul': 'AF',
  'Asia/Tehran': 'IR',
  'Asia/Baghdad': 'IQ',
  'Asia/Amman': 'JO',
  'Asia/Beirut': 'LB',
  'Asia/Damascus': 'SY',
  'Asia/Jerusalem': 'IL',
  'Asia/Aden': 'YE',
  'Asia/Istanbul': 'TR',
  'Europe/Istanbul': 'TR',
  'Asia/Tashkent': 'UZ',
  'Asia/Samarkand': 'UZ',
  'Asia/Almaty': 'KZ',
  'Asia/Bishkek': 'KG',
  'Asia/Dushanbe': 'TJ',
  'Asia/Ashgabat': 'TM',
  'Asia/Baku': 'AZ',
  'Asia/Tbilisi': 'GE',
  'Asia/Yerevan': 'AM',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Kuching': 'MY',
  'Asia/Singapore': 'SG',
  'Asia/Manila': 'PH',
  'Asia/Jakarta': 'ID',
  'Asia/Makassar': 'ID',
  'Asia/Jayapura': 'ID',
  'Asia/Bangkok': 'TH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Saigon': 'VN',
  'Asia/Phnom_Penh': 'KH',
  'Asia/Vientiane': 'LA',
  'Asia/Yangon': 'MM',
  'Asia/Rangoon': 'MM',
  'Asia/Shanghai': 'CN',
  'Asia/Chongqing': 'CN',
  'Asia/Urumqi': 'CN',
  'Asia/Hong_Kong': 'HK',
  'Asia/Macau': 'MO',
  'Asia/Taipei': 'TW',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Pyongyang': 'KP',
  'Asia/Ulaanbaatar': 'MN',
  'Asia/Brunei': 'BN',
  'Asia/Male': 'MV',
  'Indian/Maldives': 'MV',
  'Africa/Cairo': 'EG',
  'Africa/Lagos': 'NG',
  'Africa/Nairobi': 'KE',
  'Africa/Johannesburg': 'ZA',
  'Africa/Casablanca': 'MA',
  'Africa/Algiers': 'DZ',
  'Africa/Tunis': 'TN',
  'Africa/Tripoli': 'LY',
  'Africa/Khartoum': 'SD',
  'Africa/Accra': 'GH',
  'Africa/Addis_Ababa': 'ET',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Kampala': 'UG',
  'Africa/Kigali': 'RW',
  'Africa/Lusaka': 'ZM',
  'Africa/Harare': 'ZW',
  'Africa/Maputo': 'MZ',
  'Africa/Luanda': 'AO',
  'Africa/Dakar': 'SN',
  'Africa/Abidjan': 'CI',
  'Africa/Douala': 'CM',
  'Africa/Kinshasa': 'CD',
  'Europe/London': 'GB',
  'Europe/Dublin': 'IE',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Brussels': 'BE',
  'Europe/Vienna': 'AT',
  'Europe/Lisbon': 'PT',
  'Europe/Athens': 'GR',
  'Europe/Helsinki': 'FI',
  'Europe/Luxembourg': 'LU',
  'Europe/Malta': 'MT',
  'Europe/Nicosia': 'CY',
  'Europe/Tallinn': 'EE',
  'Europe/Riga': 'LV',
  'Europe/Vilnius': 'LT',
  'Europe/Bratislava': 'SK',
  'Europe/Ljubljana': 'SI',
  'Europe/Zagreb': 'HR',
  'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
  'Europe/Sofia': 'BG',
  'Europe/Belgrade': 'RS',
  'Europe/Moscow': 'RU',
  'Europe/Kyiv': 'UA',
  'Europe/Kiev': 'UA',
  'Europe/Minsk': 'BY',
  'Atlantic/Reykjavik': 'IS',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/Mexico_City': 'MX',
  'America/Monterrey': 'MX',
  'America/Tijuana': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Manaus': 'BR',
  'America/Recife': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'America/Buenos_Aires': 'AR',
  'America/Bogota': 'CO',
  'America/Santiago': 'CL',
  'America/Lima': 'PE',
  'America/Caracas': 'VE',
  'America/Guayaquil': 'EC',
  'America/Montevideo': 'UY',
  'America/Asuncion': 'PY',
  'America/La_Paz': 'BO',
  'America/Panama': 'PA',
  'America/Costa_Rica': 'CR',
  'America/Guatemala': 'GT',
  'America/Havana': 'CU',
  'America/Jamaica': 'JM',
  'America/Santo_Domingo': 'DO',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'Australia/Adelaide': 'AU',
  'Australia/Hobart': 'AU',
  'Pacific/Auckland': 'NZ',
  'Pacific/Fiji': 'FJ'
};

export const findCurrencyByCode = (currencyCode?: string): CurrencyOption | null => {
  if (!currencyCode) return null;
  const normalized = currencyCode.trim().toUpperCase();
  return CURRENCIES.find(c => c.code === normalized) || null;
};

export const findCurrencyByCountry = (countryCode?: string): CurrencyOption | null => {
  if (!countryCode) return null;
  const currencyCode = COUNTRY_TO_CURRENCY[countryCode.trim().toUpperCase()];
  return findCurrencyByCode(currencyCode);
};

/**
 * Instantly detects the user's local currency using browser timezone first,
 * then navigator locale region subtag. Zero network calls or permission prompts.
 */
export const detectLocalCurrencySync = (): CurrencyOption | null => {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz) {
      const countryFromTz = TIMEZONE_TO_COUNTRY[tz];
      const byTz = findCurrencyByCountry(countryFromTz);
      if (byTz) return byTz;
    }
  } catch {
    // Ignore Intl errors in older environments
  }

  try {
    const locales = [
      ...(typeof navigator !== 'undefined' && Array.isArray(navigator.languages) ? navigator.languages : []),
      ...(typeof navigator !== 'undefined' && navigator.language ? [navigator.language] : [])
    ];
    for (const loc of locales) {
      const parts = loc.split(/[-_]/);
      if (parts.length >= 2) {
        const region = parts[parts.length - 1];
        if (region.length === 2) {
          const byRegion = findCurrencyByCountry(region);
          if (byRegion) return byRegion;
        }
      }
    }
  } catch {
    // Ignore navigator errors
  }

  return null;
};

/**
 * Silently detects the visitor's country currency via HTTPS IP lookup (no popup),
 * falling back cleanly to instant timezone/locale detection if offline or blocked.
 */
export const detectCountryCurrencyAsync = async (): Promise<CurrencyOption | null> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch('https://ipapi.co/json/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (res.ok) {
      const data = await res.json();
      const byCurrency = findCurrencyByCode(data?.currency);
      if (byCurrency) return byCurrency;
      const byCountry = findCurrencyByCountry(data?.country_code);
      if (byCountry) return byCountry;
    }
  } catch {
    // Silent fallback to timezone/locale detection
  } finally {
    clearTimeout(timeout);
  }

  return detectLocalCurrencySync();
};

/**
 * Formats a numeric amount cleanly with the active currency symbol.
 * Adds a space for multi-character or letter-based symbols (e.g. "Rs 500", "ر.س 500").
 */
export const formatMoney = (amount: number, symbol: string, decimals?: number): string => {
  const sym = (symbol || '$').trim();
  const num = Number.isFinite(amount) ? amount : 0;
  const formatted =
    typeof decimals === 'number'
      ? num.toFixed(decimals)
      : num.toLocaleString(undefined, { maximumFractionDigits: 2 });
  const needsSpace = sym.length > 1 || /[A-Za-z\u0600-\u06FF]/.test(sym);
  return needsSpace ? `${sym} ${formatted}` : `${sym}${formatted}`;
};
