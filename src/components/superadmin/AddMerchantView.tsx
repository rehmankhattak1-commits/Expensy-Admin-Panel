import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SubscriptionPlanTier } from '../../types';
import { 
  UserPlus, 
  ShieldCheck, 
  Check, 
  Sparkles, 
  Phone, 
  FileText, 
  UploadCloud, 
  X, 
  Coins, 
  Building2, 
  FileCheck2,
  Paperclip,
  ChevronDown,
  Calendar,
  DollarSign,
  Briefcase,
  Layers,
  Crown,
  Save,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { CURRENCIES } from '../../data/currencies';
import { COUNTRIES } from '../../data/countries';

export const AddMerchantView: React.FC = () => {
  const { addMerchant, plans, setActiveNav, addToast } = useApp();

  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [country, setCountry] = useState('United Arab Emirates');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  // License document state
  const [licenseFile, setLicenseFile] = useState<{
    name: string;
    size: string;
    type: string;
    url: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [logo, setLogo] = useState('https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=200&q=80');
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlanTier>('Professional');
  const [subscriptionStart, setSubscriptionStart] = useState('2026-08-01');
  const [subscriptionEnd, setSubscriptionEnd] = useState('2027-08-01');
  const [paidAmount, setPaidAmount] = useState<number>(129);
  const [dueAmount, setDueAmount] = useState<number>(0);

  const sampleLogos = [
    'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80'
  ];

  const handleFileUpload = (file: File) => {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      addToast('error', 'Please upload a PDF, JPG, or PNG document.');
      return;
    }

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const formattedSize = file.size > 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;
    const fileUrl = URL.createObjectURL(file);

    setLicenseFile({
      name: file.name,
      size: formattedSize,
      type: file.type.includes('pdf') ? 'PDF Document' : 'Image File',
      url: fileUrl
    });

    addToast('success', `Attached license file: ${file.name}`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName || !ownerName || !email || !username || !password) {
      addToast('error', 'Please fill out all required fields, including store login credentials.');
      return;
    }

    addMerchant({
      businessName,
      ownerName,
      email,
      phone: phone1,
      secondaryPhone: phone2,
      country,
      licenseNumber,
      licenseDocument: licenseFile ? licenseFile.name : undefined,
      currency,
      logo,
      status: 'active',
      subscriptionPlan,
      subscriptionStart,
      subscriptionEnd,
      paidAmount: Number(paidAmount),
      dueAmount: Number(dueAmount),
      paymentStatus: Number(dueAmount) > 0 ? 'Due' : 'Paid',
      username,
      password
    });

    addToast('success', `Successfully registered merchant: ${businessName}`);
    setActiveNav('merchants');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in duration-300">
      
      {/* 1. Header Banner matching Screenshot */}
      <div className="bg-gradient-to-r from-[#0F52BA] to-[#1E62EC] p-6 rounded-2xl text-white shadow-md flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/15 rounded-xl border border-white/20 shadow-2xs">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">Add New Merchant</h1>
            <p className="text-xs text-blue-100/90 mt-1 max-w-xl font-medium">
              Register a new merchant account with contact numbers, trade license details, currency preferences, and subscription tier.
            </p>
          </div>
        </div>
        <span className="px-4 py-1.5 bg-white/10 text-white rounded-full text-xs font-black border border-white/20 hidden md:inline-block tracking-wide">
          Super Admin Management
        </span>
      </div>

      {/* Main Form container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-7 shadow-xs space-y-8">
        
        {/* SECTION 1: BUSINESS & CONTACT INFORMATION */}
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-[#1E62EC] rounded-xl border border-blue-100 shadow-2xs">
              <Building2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black text-[#1E3A8A] uppercase tracking-wider">
              1. Business & Contact Information
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Business / Organization Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="input-business-name"
                  type="text"
                  required
                  placeholder="e.g. Apex Electronics Retail"
                  value={businessName}
                  onChange={e => setBusinessName(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Owner / Manager Name <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="input-owner-name"
                  type="text"
                  required
                  placeholder="e.g. Robert Vance"
                  value={ownerName}
                  onChange={e => setOwnerName(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Contact Email Address <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="input-email"
                  type="email"
                  required
                  placeholder="robert@apexelectronics.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Select Country */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Country / Region <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="select-country"
                  value={country}
                  onChange={e => setCountry(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none bg-white appearance-none font-bold text-slate-800"
                >
                  <optgroup label="Middle East">
                    {COUNTRIES.filter(c => c.region === 'Middle East').map(c => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="North America">
                    {COUNTRIES.filter(c => c.region === 'North America').map(c => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Europe">
                    {COUNTRIES.filter(c => c.region === 'Europe').map(c => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Asia & Other">
                    {COUNTRIES.filter(c => c.region === 'Asia & Other').map(c => (
                      <option key={c.code} value={c.name}>
                        {c.flag} {c.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Select Currency with Pricing link */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Select Currency <span className="text-rose-500">*</span></span>
                <span className="text-[10px] text-purple-600 font-extrabold hover:underline cursor-pointer">Pricing & Invoices</span>
              </label>
              <div className="relative">
                <select
                  id="select-currency"
                  value={currency}
                  onChange={e => setCurrency(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none bg-white appearance-none font-bold text-slate-800"
                >
                  {CURRENCIES.map(curr => (
                    <option key={curr.code} value={curr.code}>
                      {curr.name} ({curr.code})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Two Contact Numbers */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Primary Contact Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="input-phone-primary"
                  type="text"
                  required
                  placeholder="e.g. +1 555 019 2831"
                  value={phone1}
                  onChange={e => setPhone1(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Secondary Contact Number (Optional)
              </label>
              <div className="relative">
                <input
                  id="input-phone-secondary"
                  type="text"
                  placeholder="e.g. +1 555 019 9988 (WhatsApp / Support)"
                  value={phone2}
                  onChange={e => setPhone2(e.target.value)}
                  className="w-full pl-4 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Store Access Credentials */}
            <div className="col-span-1 md:col-span-2 pt-4 border-t border-dashed border-slate-200 mt-2">
              <h4 className="text-[11px] font-black uppercase text-purple-600 tracking-wider mb-3">
                Store Login Credentials (Supermarket Access)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Login Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-login-username"
                    type="text"
                    required
                    placeholder="e.g. apex_retail"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Login Password <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-login-password"
                    type="text"
                    required
                    placeholder="e.g. SecurePass123!"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: COMMERCIAL LICENSE & VERIFICATION */}
        <div className="space-y-5 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl border border-emerald-100 shadow-2xs">
              <FileCheck2 className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black text-[#1E3A8A] uppercase tracking-wider">
              2. Commercial License & Verification
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            {/* License input on left */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Trade / Commercial License Number
                </label>
                <input
                  id="input-license-number"
                  type="text"
                  placeholder="e.g. CN-9842019-B or TRD-2026-778"
                  value={licenseNumber}
                  onChange={e => setLicenseNumber(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800"
                />
                <p className="text-[11px] text-slate-400 mt-1.5 font-medium">Official government registration or tax ID.</p>
              </div>
            </div>

            {/* Drag and Drop Zone on right */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Upload License Document (PDF or JPG/PNG)
              </label>
              
              {!licenseFile ? (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer h-[120px] flex flex-col justify-center items-center ${
                    isDragging
                      ? 'border-[#1E62EC] bg-blue-50/50'
                      : 'border-slate-200/80 bg-slate-50/20 hover:bg-slate-50 hover:border-slate-300'
                  }`}
                >
                  <input
                    id="input-license-file"
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/jpg"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <label htmlFor="input-license-file" className="cursor-pointer space-y-1 block w-full">
                    <UploadCloud className="w-8 h-8 text-[#1E62EC] mx-auto mb-1.5" />
                    <p className="text-xs font-extrabold text-slate-700">
                      Click to upload or drag & drop license file
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      Supports PDF, PNG, JPG or JPEG (Max size: 10MB)
                    </p>
                  </label>
                </div>
              ) : (
                <div className="bg-blue-50/50 border border-blue-200/80 rounded-2xl p-4 flex items-center justify-between h-[120px]">
                  <div className="flex items-center gap-3.5 overflow-hidden">
                    {licenseFile.type === 'PDF Document' ? (
                      <div className="w-12 h-12 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-black text-xs shrink-0 shadow-2xs">
                        PDF
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 shadow-2xs">
                        <Paperclip className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-black text-slate-900 truncate">{licenseFile.name}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{licenseFile.type} • {licenseFile.size}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLicenseFile(null)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors shrink-0"
                    title="Remove File"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Logo input and previews */}
          <div className="space-y-3 pt-3">
            <label className="block text-xs font-bold text-slate-700">
              Store Logo Image URL
            </label>
            <div className="flex items-center gap-4">
              <input
                id="input-logo-url"
                type="url"
                value={logo}
                onChange={e => setLogo(e.target.value)}
                className="flex-1 px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800"
              />
              <img src={logo} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-slate-200 shadow-2xs" />
            </div>
            
            <div className="flex items-center gap-2.5 pt-1.5">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sample Logos:</span>
              <div className="flex gap-2">
                {sampleLogos.map((sample, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => setLogo(sample)}
                    className={`w-8 h-8 rounded-xl overflow-hidden border transition-all ${
                      logo === sample ? 'ring-2 ring-[#1E62EC] border-transparent scale-105' : 'border-slate-200 hover:scale-105'
                    }`}
                  >
                    <img src={sample} alt="Sample" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: ASSIGN SUBSCRIPTION PLAN */}
        <div className="space-y-5 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl border border-purple-100 shadow-2xs">
              <Crown className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black text-[#1E3A8A] uppercase tracking-wider">
              3. Assign Subscription Plan
            </h3>
          </div>

          {/* Plan Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {plans.map(p => {
              const isSelected = subscriptionPlan === p.name;
              const isPopular = p.name === 'Professional';
              
              // Custom theme color based on plan tier
              let badgeColor = "bg-slate-100 text-slate-700";
              let selectedClass = "border-slate-200 hover:border-slate-300";
              let iconColor = "bg-slate-100 text-slate-500";
              
              if (p.name === 'Starter') {
                badgeColor = "bg-blue-100 text-blue-700";
                iconColor = "bg-blue-50 text-blue-600";
                if (isSelected) selectedClass = "border-[#1E62EC] bg-blue-50/15 ring-2 ring-[#1E62EC]/20 shadow-xs";
              } else if (p.name === 'Professional') {
                badgeColor = "bg-purple-100 text-purple-700";
                iconColor = "bg-purple-50 text-purple-600";
                if (isSelected) selectedClass = "border-[#8B5CF6] bg-purple-50/15 ring-2 ring-[#8B5CF6]/20 shadow-xs";
              } else if (p.name === 'Enterprise') {
                badgeColor = "bg-emerald-100 text-emerald-700";
                iconColor = "bg-emerald-50 text-emerald-600";
                if (isSelected) selectedClass = "border-emerald-500 bg-emerald-50/15 ring-2 ring-emerald-500/20 shadow-xs";
              }

              return (
                <div
                  key={p.id}
                  onClick={() => {
                    setSubscriptionPlan(p.name);
                    setPaidAmount(p.pricePerMonth);
                  }}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all relative flex flex-col justify-between ${selectedClass}`}
                >
                  {/* Selected check circle in top corner */}
                  {isSelected && (
                    <div className="absolute top-4 right-4 text-[#1E62EC]">
                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-2xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className={`p-2 rounded-xl ${iconColor}`}>
                        <Crown className="w-4.5 h-4.5" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-black text-slate-900">{p.name}</span>
                        {isPopular && (
                          <span className="bg-purple-500 text-white text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md tracking-wider">
                            Popular
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-2xl font-black text-slate-950">
                      {CURRENCIES.find(c => c.code === currency)?.symbol || '$'}{p.pricePerMonth}
                      <span className="text-xs font-medium text-slate-400"> /mo</span>
                    </div>

                    <ul className="text-xs text-slate-500 space-y-1.5 pt-2 border-t border-slate-100/50">
                      <li className="flex items-center gap-1.5">
                        <span className="text-slate-300">•</span> Max Stores: <span className="font-bold text-slate-700">{p.maxStores}</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="text-slate-300">•</span> Max Branches: <span className="font-bold text-slate-700">{p.maxBranches}</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <span className="text-slate-300">•</span> Max Flyers: <span className="font-bold text-slate-700">{p.maxFlyers}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing dates & numeric amounts in a shaded footer block */}
          <div className="bg-gradient-to-r from-slate-50 to-slate-100/30 p-5 rounded-2xl border border-slate-200/50 grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Subscription Start Date
              </label>
              <input
                id="input-start-date"
                type="date"
                value={subscriptionStart}
                onChange={e => setSubscriptionStart(e.target.value)}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Subscription Expiry Date
              </label>
              <input
                id="input-end-date"
                type="date"
                value={subscriptionEnd}
                onChange={e => setSubscriptionEnd(e.target.value)}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-slate-400" /> Initial Paid ({CURRENCIES.find(c => c.code === currency)?.symbol || '$'})
              </label>
              <input
                id="input-paid-amount"
                type="number"
                value={paidAmount}
                onChange={e => setPaidAmount(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500" /> Outstanding Due ({CURRENCIES.find(c => c.code === currency)?.symbol || '$'})
              </label>
              <input
                id="input-due-amount"
                type="number"
                value={dueAmount}
                onChange={e => setDueAmount(Number(e.target.value))}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-slate-800 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons matching standard perfectly */}
        <div className="pt-5 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            id="btn-cancel-merchant"
            onClick={() => setActiveNav('merchants')}
            className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-black rounded-xl transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                addToast('success', 'Form draft has been successfully stored.');
              }}
              className="px-5 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-black rounded-xl transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save as Draft
            </button>
            <button
              type="submit"
              id="btn-submit-merchant"
              className="px-6 py-2.5 bg-[#1E62EC] hover:bg-blue-700 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Save Merchant
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
