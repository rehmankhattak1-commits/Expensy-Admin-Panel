import React, { useState, useRef, useEffect, useMemo } from 'react';
import { CURRENCIES, CurrencyOption } from '../../data/currencies';
import { ChevronDown, Search, Check } from 'lucide-react';

interface CurrencySelectProps {
  id?: string;
  value: string;
  onChange: (currencyCode: string, option: CurrencyOption) => void;
  placeholder?: string;
}

export const CurrencySelect: React.FC<CurrencySelectProps> = ({
  id,
  value,
  onChange,
  placeholder = 'Select country currency...'
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setQuery('');
    }
  }, [open]);

  const selectedCurrency = useMemo(() => {
    const normalized = (value || '').trim().toUpperCase();
    return CURRENCIES.find(
      c => c.code === normalized || c.symbol.toUpperCase() === normalized
    );
  }, [value]);

  const filteredCurrencies = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CURRENCIES;
    return CURRENCIES.filter(
      c =>
        c.country.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white hover:border-slate-300 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          {selectedCurrency ? (
            <>
              <span className="text-base leading-none shrink-0">{selectedCurrency.flag}</span>
              <span className="truncate font-medium text-slate-900">
                {selectedCurrency.code} — {selectedCurrency.country}
              </span>
              <span className="px-1.5 py-0.5 bg-blue-50 text-[#2563EB] border border-blue-100 rounded font-bold text-xs shrink-0">
                {selectedCurrency.symbol}
              </span>
            </>
          ) : (
            <span className="truncate text-slate-500">{value || placeholder}</span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/70">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search country, currency, code, or symbol..."
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
            <div className="mt-1.5 px-1 text-[11px] text-slate-500">
              Showing {filteredCurrencies.length} of {CURRENCIES.length} world currencies
            </div>
          </div>

          <ul
            role="listbox"
            aria-label="All country currencies"
            className="max-h-60 overflow-y-auto divide-y divide-slate-50"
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
                      onClick={() => {
                        onChange(curr.code, curr);
                        setOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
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
  );
};
