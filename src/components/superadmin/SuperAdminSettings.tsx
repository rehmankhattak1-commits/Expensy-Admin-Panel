import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { CURRENCIES, CurrencyOption } from '../../data/currencies';
import { detectCountryCurrencyAsync } from '../../utils/geoCurrency';
import { Settings, Save, ChevronDown, Search, Check, Globe, RefreshCw } from 'lucide-react';

export const SuperAdminSettings: React.FC = () => {
  const { settings, updatePlatformSettings, addToast } = useApp();

  const [appName, setAppName] = useState(settings.appName ?? '');
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol ?? '$');
  const [autoDetectCurrency, setAutoDetectCurrency] = useState<boolean>(
    settings.autoDetectCurrency !== false
  );
  const [selectedCode, setSelectedCode] = useState<string>(() => {
    if (settings.currencyCode) return settings.currencyCode;
    const match = CURRENCIES.find(
      c => c.symbol === settings.currencySymbol || c.code === settings.currencySymbol
    );
    return match ? match.code : '';
  });
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail ?? '');
  const [autoExpiryNotifications, setAutoExpiryNotifications] = useState<boolean>(
    Boolean(settings.autoExpiryNotifications)
  );
  const [isDetecting, setIsDetecting] = useState(false);

  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [currencyQuery, setCurrencyQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync local currency fields when async geo-detection updates global settings
  useEffect(() => {
    if (settings.autoDetectCurrency !== false) {
      setCurrencySymbol(settings.currencySymbol ?? '$');
      if (settings.currencyCode) {
        setSelectedCode(settings.currencyCode);
      }
      setAutoDetectCurrency(true);
    }
  }, [settings.currencySymbol, settings.currencyCode, settings.autoDetectCurrency]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setCurrencyOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (currencyOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setCurrencyQuery('');
    }
  }, [currencyOpen]);

  const selectedCurrency: CurrencyOption | undefined = useMemo(() => {
    if (selectedCode) {
      return CURRENCIES.find(c => c.code === selectedCode);
    }
    return CURRENCIES.find(c => c.symbol === currencySymbol || c.code === currencySymbol);
  }, [selectedCode, currencySymbol]);

  const filteredCurrencies = useMemo(() => {
    const q = currencyQuery.trim().toLowerCase();
    if (!q) return CURRENCIES;
    return CURRENCIES.filter(
      c =>
        c.country.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [currencyQuery]);

  const handleSelectCurrency = (curr: CurrencyOption) => {
    setSelectedCode(curr.code);
    setCurrencySymbol(curr.symbol);
    setAutoDetectCurrency(false);
    setCurrencyOpen(false);
  };

  const handleDetectNow = async () => {
    setIsDetecting(true);
    try {
      const detected = await detectCountryCurrencyAsync();
      if (detected) {
        setSelectedCode(detected.code);
        setCurrencySymbol(detected.symbol);
        setAutoDetectCurrency(true);
        updatePlatformSettings({
          currencySymbol: detected.symbol,
          currencyCode: detected.code,
          currencyCountry: detected.country,
          autoDetectCurrency: true
        });
      } else {
        addToast('info', 'Could not detect country automatically. Please select manually.');
      }
    } finally {
      setIsDetecting(false);
    }
  };

  const handleToggleAutoDetect = async (checked: boolean) => {
    setAutoDetectCurrency(checked);
    if (checked) {
      await handleDetectNow();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformSettings({
      appName,
      currencySymbol,
      currencyCode: selectedCurrency?.code,
      currencyCountry: selectedCurrency?.country,
      autoDetectCurrency,
      supportEmail,
      autoExpiryNotifications
    });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#4285F4]" />
            Platform System Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Super Admin Portal: Configure global platform defaults, regional currency, and support rules.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Brand Name</label>
            <input
              id="input-app-name"
              type="text"
              value={appName}
              onChange={e => setAppName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
            />
          </div>

          <div ref={dropdownRef} className="relative">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Global Currency Symbol
            </label>
            <button
              id="input-currency"
              type="button"
              onClick={() => setCurrencyOpen(prev => !prev)}
              aria-expanded={currencyOpen}
              aria-haspopup="listbox"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white hover:border-slate-300 focus:ring-2 focus:ring-[#4285F4] focus:outline-none flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] border border-blue-100 rounded-md font-bold text-xs shrink-0">
                  {currencySymbol || '$'}
                </span>
                {selectedCurrency ? (
                  <span className="truncate text-slate-800">
                    <span className="mr-1.5">{selectedCurrency.flag}</span>
                    {selectedCurrency.country} ({selectedCurrency.code})
                  </span>
                ) : (
                  <span className="truncate text-slate-500">Select country currency...</span>
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                  currencyOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {currencyOpen && (
              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-lg z-40 overflow-hidden">
                <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      id="search-currency-input"
                      type="text"
                      value={currencyQuery}
                      onChange={e => setCurrencyQuery(e.target.value)}
                      placeholder="Search country, currency, code, or symbol..."
                      className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
                    />
                  </div>
                  <div className="mt-1.5 px-1 text-[11px] text-slate-500">
                    Showing {filteredCurrencies.length} of {CURRENCIES.length} world currencies
                  </div>
                </div>

                <ul
                  role="listbox"
                  aria-label="World country currency symbols"
                  className="max-h-72 overflow-y-auto divide-y divide-slate-50"
                >
                  {filteredCurrencies.length === 0 ? (
                    <li className="p-4 text-center text-xs text-slate-400">
                      No matching country or currency found.
                    </li>
                  ) : (
                    filteredCurrencies.map(curr => {
                      const isSelected = selectedCurrency?.code === curr.code;
                      return (
                        <li key={curr.code} role="option" aria-selected={isSelected}>
                          <button
                            type="button"
                            onClick={() => handleSelectCurrency(curr)}
                            className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                              isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-base shrink-0 leading-none">{curr.flag}</span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-slate-900 truncate">
                                  {curr.country}
                                </div>
                                <div className="text-[11px] text-slate-500 truncate">
                                  {curr.name} · {curr.code}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span
                                className={`px-2 py-0.5 rounded-md text-xs font-bold border ${
                                  isSelected
                                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                    : 'bg-slate-100 text-slate-700 border-slate-200'
                                }`}
                              >
                                {curr.symbol}
                              </span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                            </div>
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* Auto-Detect Currency by Country Box */}
          <div className="md:col-span-2 p-3.5 bg-blue-50/60 border border-blue-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
              <input
                id="checkbox-auto-detect-currency"
                type="checkbox"
                checked={autoDetectCurrency}
                onChange={e => handleToggleAutoDetect(e.target.checked)}
                className="w-4 h-4 mt-0.5 text-[#2563EB] rounded border-slate-300 focus:ring-[#2563EB]"
              />
              <div className="min-w-0">
                <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  Auto-detect currency by visitor country
                </span>
                <span className="text-[11px] text-slate-600 block mt-0.5">
                  {autoDetectCurrency && selectedCurrency
                    ? `Active: ${selectedCurrency.flag || ''} ${selectedCurrency.country} — ${selectedCurrency.name} (${selectedCurrency.symbol})`
                    : 'Automatically shows the currency symbol of whichever country opens the app.'}
                </span>
              </div>
            </label>
            <button
              type="button"
              id="btn-detect-currency-now"
              onClick={handleDetectNow}
              disabled={isDetecting}
              className="px-3 py-2 bg-white hover:bg-blue-50 text-[#2563EB] border border-blue-200 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isDetecting ? 'animate-spin' : ''}`} />
              {isDetecting ? 'Detecting...' : 'Detect Now'}
            </button>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email Contact</label>
            <input
              id="input-support-email"
              type="email"
              value={supportEmail}
              onChange={e => setSupportEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              id="checkbox-auto-expiry"
              type="checkbox"
              checked={autoExpiryNotifications}
              onChange={e => setAutoExpiryNotifications(e.target.checked)}
              className="w-4 h-4 text-[#4285F4] rounded border-slate-300 focus:ring-[#4285F4]"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Automated Subscription Expiry Alerts</span>
              <span className="text-[10px] text-slate-500">Automatically send email reminders 7 days prior to merchant plan expiration.</span>
            </div>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            id="btn-save-settings"
            className="w-full sm:w-auto justify-center px-6 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Platform Settings
          </button>
        </div>
      </form>
    </div>
  );
};
