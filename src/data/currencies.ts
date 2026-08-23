export interface CurrencyOption {
  code: string;
  symbol: string;
  name: string;
  country: string;
  flag?: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'SAR', symbol: 'SAR', name: 'Saudi Riyal (SAR / ر.س)', country: 'Saudi Arabia' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham (AED / د.إ)', country: 'United Arab Emirates' },
  { code: 'QAR', symbol: 'QAR', name: 'Qatari Riyal (QAR / ر.ق)', country: 'Qatar' },
  { code: 'OMR', symbol: 'OMR', name: 'Omani Rial (OMR / ر.ع.)', country: 'Oman' },
  { code: 'KWD', symbol: 'KWD', name: 'Kuwaiti Dinar (KWD / د.ك)', country: 'Kuwait' },
  { code: 'BHD', symbol: 'BHD', name: 'Bahraini Dinar (BHD / د.ب)', country: 'Bahrain' },
  { code: 'USD', symbol: '$', name: 'US Dollar (USD $)', country: 'United States' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR €)', country: 'European Union' },
  { code: 'GBP', symbol: '£', name: 'British Pound (GBP £)', country: 'United Kingdom' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (INR ₹)', country: 'India' },
  { code: 'EGP', symbol: 'EGP', name: 'Egyptian Pound (EGP / ج.م)', country: 'Egypt' },
  { code: 'JOD', symbol: 'JOD', name: 'Jordanian Dinar (JOD / د.ا)', country: 'Jordan' },
  { code: 'CAD', symbol: '$', name: 'Canadian Dollar (CAD $)', country: 'Canada' },
  { code: 'AUD', symbol: '$', name: 'Australian Dollar (AUD $)', country: 'Australia' }
];

export const getCurrencySymbol = (code: string): string => {
  const found = CURRENCIES.find(c => c.code === code || c.name.startsWith(code));
  return found ? found.symbol : '$';
};
