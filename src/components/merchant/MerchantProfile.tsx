import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Save, Building, Mail, Phone, ShieldCheck } from 'lucide-react';

export const MerchantProfile: React.FC = () => {
  const { activeMerchant, updateMerchant, addToast } = useApp();

  if (!activeMerchant) return null;

  const [businessName, setBusinessName] = useState(activeMerchant.businessName);
  const [ownerName, setOwnerName] = useState(activeMerchant.ownerName);
  const [email, setEmail] = useState(activeMerchant.email);
  const [phone, setPhone] = useState(activeMerchant.phone);
  const [logo, setLogo] = useState(activeMerchant.logo);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMerchant(activeMerchant.id, {
      businessName,
      ownerName,
      email,
      phone,
      logo
    });
    addToast('success', 'Merchant profile updated successfully.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-[#4285F4]" />
            Merchant Profile & Contact
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Merchant Responsibility: Keep your business details and credentials up to date.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-4 p-4 bg-blue-50/50 rounded-2xl border border-blue-100">
          <img src={logo} alt={businessName} className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-xs" />
          <div className="flex-1">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Logo URL</label>
            <input
              id="input-profile-logo"
              type="url"
              value={logo}
              onChange={e => setLogo(e.target.value)}
              className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
            <input
              id="input-profile-business"
              type="text"
              required
              value={businessName}
              onChange={e => setBusinessName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Owner / Manager Name</label>
            <input
              id="input-profile-owner"
              type="text"
              required
              value={ownerName}
              onChange={e => setOwnerName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
            <input
              id="input-profile-email"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              id="input-profile-phone"
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            id="btn-save-profile"
            className="px-6 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};
