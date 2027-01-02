import React, { useEffect, useRef, useState } from 'react';
import {
  CreditCard,
  Globe,
  Save,
  CheckCircle2,
  Clock,
  AlertTriangle,
  RefreshCw,
  Crown,
} from 'lucide-react';
import { ExchangeSubscriptionCurrency, MoneyExchange } from '../../types';
import {
  DEFAULT_MONTHLY_USD,
  QAR_PER_USD,
  SUBSCRIPTION_COUNTRY_LIST,
  detectLocalSubscriptionCurrency,
  fetchIpSubscriptionCurrency,
  formatSubscriptionAmount,
  getEffectiveConversionRate,
  isSubscriptionExpired,
} from '../../utils/exchangeRates';
import { useMoneyExchange } from '../../context/MoneyExchangeContext';

interface ExchangeSubscriptionSettingsPanelProps {
  onSaved?: () => void;
}

export const ExchangeSubscriptionSettingsPanel: React.FC<ExchangeSubscriptionSettingsPanelProps> = ({
  onSaved,
}) => {
  const { subscriptionSettings, publishedExchangeRates, updateSubscriptionSettings } =
    useMoneyExchange();

  const qarToUsd = (qar: number) => qar / QAR_PER_USD;
  const usdToQar = (usd: number) => Math.round(usd * QAR_PER_USD * 100) / 100;

  const [subscriptionRequired, setSubscriptionRequired] = useState(
    subscriptionSettings.subscriptionRequired
  );
  const [monthlyPriceUsd, setMonthlyPriceUsd] = useState(
    String(
      Math.abs(subscriptionSettings.monthlyPriceQar - 500) < 0.01
        ? DEFAULT_MONTHLY_USD
        : Number(qarToUsd(subscriptionSettings.monthlyPriceQar ?? 500).toFixed(4))
    )
  );
  const [yearlyPriceUsd, setYearlyPriceUsd] = useState(
    subscriptionSettings.yearlyPriceQar === null ||
      subscriptionSettings.yearlyPriceQar === undefined
      ? ''
      : String(
          Math.abs(subscriptionSettings.yearlyPriceQar - 6000) < 0.01
            ? Number((DEFAULT_MONTHLY_USD * 12).toFixed(4))
            : Number(qarToUsd(subscriptionSettings.yearlyPriceQar).toFixed(4))
        )
  );
  const [defaultTrialDays, setDefaultTrialDays] = useState(
    String(subscriptionSettings.defaultTrialDays ?? 14)
  );
  const [ratesDraft, setRatesDraft] = useState<Record<ExchangeSubscriptionCurrency, string>>(() => {
    const out = {} as Record<ExchangeSubscriptionCurrency, string>;
    for (const c of SUBSCRIPTION_COUNTRY_LIST) {
      out[c.currency] = String(subscriptionSettings.conversionRatesFromQar[c.currency] ?? 1);
    }
    return out;
  });

  useEffect(() => {
    setSubscriptionRequired(subscriptionSettings.subscriptionRequired);
    setMonthlyPriceUsd(
      String(
        Math.abs(subscriptionSettings.monthlyPriceQar - 500) < 0.01
          ? DEFAULT_MONTHLY_USD
          : Number(qarToUsd(subscriptionSettings.monthlyPriceQar ?? 500).toFixed(4))
      )
    );
    setYearlyPriceUsd(
      subscriptionSettings.yearlyPriceQar === null ||
        subscriptionSettings.yearlyPriceQar === undefined
        ? ''
        : String(
            Math.abs(subscriptionSettings.yearlyPriceQar - 6000) < 0.01
              ? Number((DEFAULT_MONTHLY_USD * 12).toFixed(4))
              : Number(qarToUsd(subscriptionSettings.yearlyPriceQar).toFixed(4))
          )
    );
    setDefaultTrialDays(String(subscriptionSettings.defaultTrialDays ?? 14));
    const next = {} as Record<ExchangeSubscriptionCurrency, string>;
    for (const c of SUBSCRIPTION_COUNTRY_LIST) {
      next[c.currency] = String(subscriptionSettings.conversionRatesFromQar[c.currency] ?? 1);
    }
    setRatesDraft(next);
  }, [subscriptionSettings]);

  const parsedMonthlyUsd = Number(monthlyPriceUsd);
  const safeMonthlyUsd =
    Number.isFinite(parsedMonthlyUsd) && parsedMonthlyUsd >= 0
      ? parsedMonthlyUsd
      : DEFAULT_MONTHLY_USD;
  const safeMonthly = usdToQar(safeMonthlyUsd);

  const trimmedYearly = yearlyPriceUsd.trim();
  const parsedYearlyUsd =
    trimmedYearly !== '' && Number.isFinite(Number(trimmedYearly)) && Number(trimmedYearly) > 0
      ? Number(trimmedYearly)
      : null;
  const parsedYearly = parsedYearlyUsd !== null ? usdToQar(parsedYearlyUsd) : null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const conversionRatesFromQar = { ...subscriptionSettings.conversionRatesFromQar };
    for (const c of SUBSCRIPTION_COUNTRY_LIST) {
      const n = Number(ratesDraft[c.currency]);
      if (Number.isFinite(n) && n > 0) {
        conversionRatesFromQar[c.currency] = n;
      }
    }
    updateSubscriptionSettings({
      subscriptionRequired,
      monthlyPriceQar: safeMonthly,
      yearlyPriceQar: parsedYearly,
      defaultTrialDays: Math.max(1, Math.round(Number(defaultTrialDays) || 14)),
      conversionRatesFromQar,
    });
    onSaved?.();
  };

  return (
    <div className="space-y-5">
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#0E2566]/10 text-[#0E2566]">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#0E2566]">
                Money Exchange Subscription Configuration
              </h3>
              <p className="text-xs text-slate-500">
                Base prices are in USD (converted at 1 USD = {QAR_PER_USD} QAR) and automatically shown in each country&apos;s currency.
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200">
            <input
              id="toggle-mex-sub-required"
              type="checkbox"
              checked={subscriptionRequired}
              onChange={e => setSubscriptionRequired(e.target.checked)}
              className="w-4 h-4 rounded accent-[#1B3FA0]"
            />
            <span className="text-xs font-bold text-slate-800">
              Require Active Subscription
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Monthly Price (USD) <span className="text-rose-500">*</span>
            </label>
            <input
              id="input-mex-monthly-usd"
              type="number"
              step="0.0001"
              min="0"
              value={monthlyPriceUsd}
              onChange={e => setMonthlyPriceUsd(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none font-bold text-slate-900 tabular-nums"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Default: USD 137.3626 / mo (≈ QAR {safeMonthly.toFixed(2)})
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Yearly Price (USD)
              </label>
              <button
                type="button"
                onClick={() => setYearlyPriceUsd(String(Number((safeMonthlyUsd * 12).toFixed(4))))}
                className="text-[10px] font-bold text-[#1B3FA0] hover:underline cursor-pointer"
              >
                Set 12× Monthly
              </button>
            </div>
            <input
              id="input-mex-yearly-usd"
              type="number"
              step="0.0001"
              min="0"
              placeholder="Leave blank = Coming Soon"
              value={yearlyPriceUsd}
              onChange={e => setYearlyPriceUsd(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none font-bold text-slate-900 placeholder:font-normal placeholder:text-slate-400 tabular-nums"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              {parsedYearlyUsd !== null
                ? `12× Monthly: USD ${parsedYearlyUsd.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} (≈ QAR ${parsedYearly?.toFixed(2)})`
                : 'Not set — shown as Coming Soon / Contact Admin'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Default Free Trial (Days)
            </label>
            <input
              id="input-mex-trial-days"
              type="number"
              min="1"
              max="365"
              value={defaultTrialDays}
              onChange={e => setDefaultTrialDays(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none font-bold text-slate-900"
            />
            <p className="text-[11px] text-slate-500 mt-1">Applied when approving or granting trial</p>
          </div>
        </div>

        {/* Country conversion rates editor */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#1B3FA0]" />
            <h4 className="text-xs font-black uppercase tracking-wider text-[#0E2566]">
              Fallback Conversion Rates (1 QAR = ?)
            </h4>
          </div>
          <p className="text-[11px] text-slate-500">
            For PKR, INR, BDT, PHP, LKR &amp; NPR, live published exchange averages are used automatically when available; these fallback values apply otherwise (and always for SAR, AED, OMR, BHD, KWD).
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {SUBSCRIPTION_COUNTRY_LIST.filter(c => c.currency !== 'QAR').map(item => (
              <div
                key={item.currency}
                className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1"
              >
                <label className="block text-[10px] font-bold text-slate-600 truncate">
                  {item.country} ({item.currency})
                </label>
                <input
                  type="number"
                  step="0.0001"
                  min="0.0001"
                  value={ratesDraft[item.currency] ?? ''}
                  onChange={e =>
                    setRatesDraft(prev => ({ ...prev, [item.currency]: e.target.value }))
                  }
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            id="btn-save-mex-sub-settings"
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#1B3FA0] hover:bg-[#0E2566] text-white text-xs sm:text-sm font-bold shadow-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Subscription Settings
          </button>
        </div>
      </form>

      {/* Multi-Country Converted Pricing Preview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[#0E2566]">
              Converted Subscription Prices by Country
            </h3>
            <p className="text-xs text-slate-500">
              Based on USD {safeMonthlyUsd.toFixed(4)} / month (≈ QAR {safeMonthly.toFixed(2)})
              {parsedYearlyUsd !== null && parsedYearly !== null
                ? ` and USD ${parsedYearlyUsd.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} / year (≈ QAR ${parsedYearly.toFixed(2)})`
                : ''}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {SUBSCRIPTION_COUNTRY_LIST.map(item => {
            const { rate, source } = getEffectiveConversionRate(
              item.currency,
              {
                ...subscriptionSettings,
                conversionRatesFromQar: {
                  ...subscriptionSettings.conversionRatesFromQar,
                  [item.currency]: Number(ratesDraft[item.currency]) || subscriptionSettings.conversionRatesFromQar[item.currency],
                },
              },
              publishedExchangeRates
            );
            return (
              <div
                key={item.currency}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-slate-900 block truncate">
                      {item.country}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      1 QAR = {rate.toFixed(item.decimals === 3 ? 3 : 2)} {item.currency}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase shrink-0 ${
                      source === 'live'
                        ? 'bg-[#1FA36B]/15 text-[#1FA36B]'
                        : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {source === 'live' ? 'Live' : 'Admin'}
                  </span>
                </div>
                <div className="space-y-1 pt-1 border-t border-slate-200/70">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Monthly:</span>
                    <span className="font-black text-[#0E2566]">
                      {formatSubscriptionAmount(safeMonthly, item.currency, rate, item.decimals)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Yearly:</span>
                    {parsedYearly ? (
                      <span className="font-bold text-[#1FA36B]">
                        {formatSubscriptionAmount(parsedYearly, item.currency, rate, item.decimals)}
                      </span>
                    ) : (
                      <span className="font-semibold text-amber-700 text-[11px]">
                        Coming Soon / Contact Admin
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface ExchangeOwnSubscriptionCardProps {
  exchange: MoneyExchange;
}

export const ExchangeOwnSubscriptionCard: React.FC<ExchangeOwnSubscriptionCardProps> = ({
  exchange,
}) => {
  const { subscriptionSettings, publishedExchangeRates, requestRenewal } = useMoneyExchange();
  const [selectedCountry, setSelectedCountry] = useState<ExchangeSubscriptionCurrency>(() =>
    detectLocalSubscriptionCurrency()
  );
  const userPickedCurrencyRef = useRef(false);

  useEffect(() => {
    let active = true;
    void fetchIpSubscriptionCurrency().then(detected => {
      if (active && detected && !userPickedCurrencyRef.current) {
        setSelectedCountry(detected);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const expired = isSubscriptionExpired(exchange);
  const countryMeta =
    SUBSCRIPTION_COUNTRY_LIST.find(c => c.currency === selectedCountry) ||
    SUBSCRIPTION_COUNTRY_LIST[0];
  const { rate, source } = getEffectiveConversionRate(
    countryMeta.currency,
    subscriptionSettings,
    publishedExchangeRates
  );

  const planLabel =
    exchange.subscriptionPlan === 'yearly'
      ? 'Yearly Plan'
      : exchange.subscriptionPlan === 'six_month'
        ? '6-Month Plan'
        : exchange.subscriptionPlan === 'monthly'
          ? 'Monthly Plan'
          : exchange.subscriptionPlan === 'trial'
            ? 'Free Trial'
            : 'No Active Plan';

  const statusTone =
    expired || exchange.subscriptionPaymentStatus === 'unpaid'
      ? 'bg-rose-100 text-rose-700 border-rose-200'
      : exchange.subscriptionPaymentStatus === 'trial'
        ? 'bg-blue-100 text-[#1B3FA0] border-blue-200'
        : 'bg-[#1FA36B]/15 text-[#1FA36B] border-[#1FA36B]/30';

  const statusText = expired
    ? 'Expired'
    : exchange.subscriptionPaymentStatus === 'paid'
      ? 'Paid'
      : exchange.subscriptionPaymentStatus === 'trial'
        ? 'Free Trial'
        : 'Unpaid';

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="p-2.5 rounded-xl bg-[#0E2566] text-white shrink-0">
            <Crown className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-[#0E2566]">{planLabel}</h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${statusTone}`}
              >
                {statusText}
              </span>
              {exchange.manualOverrideEnabled && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-700 border border-purple-200">
                  Admin Override ON
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              {exchange.subscriptionEnd ? (
                <span>
                  Expiry Date: <strong className="text-slate-800">{exchange.subscriptionEnd}</strong>
                </span>
              ) : (
                <span>Expiry Date: Not assigned yet</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          <select
            aria-label="Preview subscription price currency"
            value={selectedCountry}
            onChange={e => {
              userPickedCurrencyRef.current = true;
              setSelectedCountry(e.target.value as ExchangeSubscriptionCurrency);
            }}
            className="px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
          >
            {SUBSCRIPTION_COUNTRY_LIST.map(c => (
              <option key={c.currency} value={c.currency}>
                {c.country} ({c.currency})
              </option>
            ))}
          </select>

          <button
            type="button"
            id="btn-request-exchange-renewal"
            onClick={() => requestRenewal(exchange.id)}
            className="px-4 py-2 rounded-xl bg-[#1FA36B] hover:bg-[#178a59] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            {exchange.renewalRequestedAt ? 'Renewal Requested' : 'Request Renewal'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500">Monthly Plan</p>
            <p className="text-base sm:text-lg font-black text-[#0E2566]">
              {formatSubscriptionAmount(
                subscriptionSettings.monthlyPriceQar,
                countryMeta.currency,
                rate,
                countryMeta.decimals
              )}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Base: USD {(subscriptionSettings.monthlyPriceQar / QAR_PER_USD).toFixed(4)} (QAR {subscriptionSettings.monthlyPriceQar.toFixed(2)}) •{' '}
              {source === 'live' ? 'Live Rate' : 'Admin Rate'}
            </p>
          </div>
          <CheckCircle2 className="w-5 h-5 text-[#1B3FA0] shrink-0" />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500">6-Month Plan (6×)</p>
            <p className="text-base sm:text-lg font-black text-[#1B3FA0]">
              {formatSubscriptionAmount(
                subscriptionSettings.monthlyPriceQar * 6,
                countryMeta.currency,
                rate,
                countryMeta.decimals
              )}
            </p>
            <p className="text-[10px] text-slate-400 font-mono">
              Base: USD {((subscriptionSettings.monthlyPriceQar * 6) / QAR_PER_USD).toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} (QAR {(subscriptionSettings.monthlyPriceQar * 6).toFixed(2)})
            </p>
          </div>
          <Clock className="w-5 h-5 text-[#1B3FA0] shrink-0" />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500">Yearly Plan (12×)</p>
            {(() => {
              const yearlyQar =
                subscriptionSettings.yearlyPriceQar || subscriptionSettings.monthlyPriceQar * 12;
              return (
                <>
                  <p className="text-base sm:text-lg font-black text-[#1FA36B]">
                    {formatSubscriptionAmount(
                      yearlyQar,
                      countryMeta.currency,
                      rate,
                      countryMeta.decimals
                    )}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono">
                    Base: USD {(yearlyQar / QAR_PER_USD).toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} (QAR {yearlyQar.toFixed(2)})
                  </p>
                </>
              );
            })()}
          </div>
          <Crown className="w-5 h-5 text-[#1FA36B] shrink-0" />
        </div>
      </div>

      {(expired || exchange.subscriptionPaymentStatus === 'unpaid') &&
        !exchange.manualOverrideEnabled &&
        subscriptionSettings.subscriptionRequired && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>
              Your exchange rates are currently hidden from the Xamate mobile app because your subscription is{' '}
              <strong>{expired ? 'expired' : 'unpaid'}</strong>. Tap <strong>Request Renewal</strong> or contact Super Admin.
            </span>
          </div>
        )}
    </div>
  );
};
