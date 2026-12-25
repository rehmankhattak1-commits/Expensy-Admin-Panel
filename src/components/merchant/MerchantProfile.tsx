import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { User, Save, Upload, Camera, Link as LinkIcon, RotateCcw } from 'lucide-react';

export const MerchantProfile: React.FC = () => {
  const { activeMerchant, updateMerchant, addToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!activeMerchant) return null;

  const [businessName, setBusinessName] = useState(activeMerchant.businessName);
  const [ownerName, setOwnerName] = useState(activeMerchant.ownerName);
  const [email, setEmail] = useState(activeMerchant.email);
  const [phone, setPhone] = useState(activeMerchant.phone);
  const [logo, setLogo] = useState(activeMerchant.logo);
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        addToast('error', 'Please select a valid image file (JPG, PNG, WEBP).');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setLogo(reader.result);
          addToast('info', 'New photo loaded! Click "Save Profile" to update.');
        }
      };
      reader.readAsDataURL(file);
    }
  };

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

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
        {/* Profile Photo Upload Section */}
        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-4">
          <label className="block text-xs font-bold text-slate-800">
            Profile Photo / Business Logo
          </label>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            {/* Interactive Image Avatar with Camera Overlay */}
            <div className="relative group shrink-0">
              <img
                src={logo || 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80'}
                alt={businessName}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-white shadow-md bg-white group-hover:brightness-95 transition-all"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-1 right-1 p-2 bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-xl shadow-md transition-all cursor-pointer"
                title="Upload New Photo"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 flex-1 w-full">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  id="btn-upload-profile-photo"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Upload Photo
                </button>

                <button
                  type="button"
                  onClick={() => setShowUrlInput(!showUrlInput)}
                  className="px-3.5 py-2 bg-white text-slate-700 hover:bg-slate-100 text-xs font-semibold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <LinkIcon className="w-3.5 h-3.5 text-slate-500" />
                  {showUrlInput ? 'Hide URL Input' : 'Use Image URL'}
                </button>
              </div>

              {showUrlInput && (
                <div className="pt-2 animate-in fade-in duration-200">
                  <input
                    id="input-profile-logo-url"
                    type="url"
                    placeholder="https://example.com/logo.png"
                    value={logo}
                    onChange={e => setLogo(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-white font-mono focus:ring-2 focus:ring-[#4285F4]"
                  />
                </div>
              )}

              <p className="text-[11px] text-slate-500">
                Supports JPG, PNG or WEBP formats. Recommended size: at least 300x300 px.
              </p>
            </div>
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
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4]"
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
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4]"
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
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
            <input
              id="input-profile-phone"
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            id="btn-save-profile"
            className="px-6 py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl transition-colors shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};
