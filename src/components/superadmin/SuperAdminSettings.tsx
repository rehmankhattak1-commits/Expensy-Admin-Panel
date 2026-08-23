import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Settings, Save, ShieldCheck, Mail, DollarSign } from 'lucide-react';

export const SuperAdminSettings: React.FC = () => {
  const { settings, updatePlatformSettings } = useApp();

  const [appName, setAppName] = useState(settings.appName);
  const [currencySymbol, setCurrencySymbol] = useState(settings.currencySymbol);
  const [taxPercentage, setTaxPercentage] = useState(settings.taxPercentage);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [allowMerchantSelfRegistration, setAllowMerchantSelfRegistration] = useState(settings.allowMerchantSelfRegistration);
  const [autoExpiryNotifications, setAutoExpiryNotifications] = useState(settings.autoExpiryNotifications);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformSettings({
      appName,
      currencySymbol,
      taxPercentage,
      supportEmail,
      allowMerchantSelfRegistration,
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
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Global Currency Symbol</label>
            <input
              id="input-currency"
              type="text"
              value={currencySymbol}
              onChange={e => setCurrencySymbol(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Default Tax / VAT Rate (%)</label>
            <input
              id="input-tax"
              type="number"
              value={taxPercentage}
              onChange={e => setTaxPercentage(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Support Email Contact</label>
            <input
              id="input-support-email"
              type="email"
              value={supportEmail}
              onChange={e => setSupportEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              id="checkbox-self-reg"
              type="checkbox"
              checked={allowMerchantSelfRegistration}
              onChange={e => setAllowMerchantSelfRegistration(e.target.checked)}
              className="w-4 h-4 text-[#4285F4] rounded border-slate-300 focus:ring-[#4285F4]"
            />
            <div>
              <span className="text-xs font-bold text-slate-900 block">Allow Merchant Self Registration</span>
              <span className="text-[10px] text-slate-500">If unchecked, Super Admin must manually add all merchants.</span>
            </div>
          </label>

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
            className="px-6 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Platform Settings
          </button>
        </div>
      </form>
    </div>
  );
};
