import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, Save, Bell, Shield, Smartphone } from 'lucide-react';
import { CURRENCIES } from '../../data/currencies';

export const MerchantSettings: React.FC = () => {
  const { addToast } = useApp();

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [expiryAlerts, setExpiryAlerts] = useState(true);
  const [defaultCurrency, setDefaultCurrency] = useState('SAR');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('success', 'Store preferences saved.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Settings className="w-6 h-6 text-[#4285F4]" />
            Store Preferences & Settings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Settings: Configure operational defaults and regional display currency preferences.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Display Regional Currency</label>
          <select
            id="select-merchant-currency"
            value={defaultCurrency}
            onChange={e => setDefaultCurrency(e.target.value)}
            className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl font-bold text-slate-800 focus:ring-2 focus:ring-[#4285F4]"
          >
            {CURRENCIES.map(curr => (
              <option key={curr.code} value={curr.code}>
                {curr.name} — {curr.country}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              id="checkbox-email-alerts"
              type="checkbox"
              checked={emailAlerts}
              onChange={e => setEmailAlerts(e.target.checked)}
              className="w-4 h-4 text-[#4285F4] rounded border-slate-300"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Weekly Flyer View Analytics Emails</span>
              <span className="text-[10px] text-slate-500">Receive weekly summaries of flyer views and coupon redemptions.</span>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              id="checkbox-expiry-alerts"
              type="checkbox"
              checked={expiryAlerts}
              onChange={e => setExpiryAlerts(e.target.checked)}
              className="w-4 h-4 text-[#4285F4] rounded border-slate-300"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Subscription Expiry Reminders</span>
              <span className="text-[10px] text-slate-500">Get notified 7 days before your subscription plan expires.</span>
            </div>
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            id="btn-save-merchant-settings"
            className="w-full sm:w-auto justify-center px-6 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Store Preferences
          </button>
        </div>
      </form>
    </div>
  );
};
