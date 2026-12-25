export interface CountryOption {
  code: string;
  name: string;
  flag: string;
  region: 'Middle East' | 'North America' | 'Europe' | 'Asia & Other';
}

export const COUNTRIES: CountryOption[] = [
  // Middle East
  { code: 'AE', name: 'United Arab Emirates', flag: '🇦🇪', region: 'Middle East' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', region: 'Middle East' },
  { code: 'QA', name: 'Qatar', flag: '🇶🇦', region: 'Middle East' },
  { code: 'KW', name: 'Kuwait', flag: '🇰🇼', region: 'Middle East' },
  { code: 'OM', name: 'Oman', flag: '🇴🇲', region: 'Middle East' },
  { code: 'BH', name: 'Bahrain', flag: '🇧🇭', region: 'Middle East' },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', region: 'Middle East' },
  { code: 'JO', name: 'Jordan', flag: '🇯🇴', region: 'Middle East' },
  { code: 'LB', name: 'Lebanon', flag: '🇱🇧', region: 'Middle East' },
  { code: 'IQ', name: 'Iraq', flag: '🇮🇶', region: 'Middle East' },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', region: 'Middle East' },
  { code: 'YE', name: 'Yemen', flag: '🇾🇪', region: 'Middle East' },
  { code: 'CY', name: 'Cyprus', flag: '🇨🇾', region: 'Middle East' },

  // North America
  { code: 'US', name: 'United States', flag: '🇺🇸', region: 'North America' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', region: 'North America' },

  // Europe & Global
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', region: 'Europe' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', region: 'Europe' },
  { code: 'FR', name: 'France', flag: '🇫🇷', region: 'Europe' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', region: 'Europe' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', region: 'Europe' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', region: 'Europe' },

  // Asia & Other
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', region: 'Asia & Other' },
  { code: 'IN', name: 'India', flag: '🇮🇳', region: 'Asia & Other' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', region: 'Asia & Other' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', region: 'Asia & Other' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', region: 'Asia & Other' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', region: 'Asia & Other' },
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', region: 'Asia & Other' },
];
