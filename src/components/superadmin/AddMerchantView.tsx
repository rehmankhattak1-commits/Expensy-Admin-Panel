import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SubscriptionPlanTier, TourOperatorPlanTier, PaymentRecord } from '../../types';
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
  AlertCircle,
  Banknote,
  Landmark,
  CreditCard,
  Wallet,
  Compass,
  Store,
  MapPin,
  Mail,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { CURRENCIES } from '../../data/currencies';
import { COUNTRIES } from '../../data/countries';
import { CurrencySelect } from '../common/CurrencySelect';
import { StoreLocationField } from '../common/StoreLocationField';
import { detectLocalCurrencySync, findCurrencyByCode, findCurrencyByCountry, formatMoney } from '../../utils/geoCurrency';
import { TOUR_OPERATOR_PLANS, getTourPlanByTier, addMonthsToDate } from '../../data/tourPlans';

export const AddMerchantView: React.FC = () => {
  const { addMerchant, addTourOperator, tourOperators, plans, setActiveNav, addToast, settings } = useApp();

  const [accountType, setAccountType] = useState<'merchant' | 'tour_operator'>('merchant');

  // Tour Operator Form State
  const [opName, setOpName] = useState('');
  const [opContactName, setOpContactName] = useState('');
  const [opEmail, setOpEmail] = useState('');
  const [opPhone, setOpPhone] = useState('');
  const [opCity, setOpCity] = useState('');
  const [opUsername, setOpUsername] = useState('');
  const [opPassword, setOpPassword] = useState('');
  const [opShowPassword, setOpShowPassword] = useState(false);
  const [opApprovalStatus, setOpApprovalStatus] = useState<'approved' | 'pending'>('approved');
  const defaultOpStart = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [opPlan, setOpPlan] = useState<TourOperatorPlanTier>('1-Year Package');
  const [opSubscriptionStart, setOpSubscriptionStart] = useState<string>(defaultOpStart);
  const [opSubscriptionEnd, setOpSubscriptionEnd] = useState<string>(() => addMonthsToDate(defaultOpStart, 12));
  const [opPaidAmount, setOpPaidAmount] = useState<number>(TOUR_OPERATOR_PLANS[1].price);
  const [opDueAmount, setOpDueAmount] = useState<number>(0);
  const [opPaymentMethod, setOpPaymentMethod] = useState<PaymentRecord['paymentMethod']>('Cash');

  const resolvedDefaultCurrency = useMemo(() => {
    const byCode = findCurrencyByCode(settings.currencyCode);
    if (byCode) return byCode;
    const bySymbol = CURRENCIES.find(c => c.symbol === settings.currencySymbol);
    if (bySymbol) return bySymbol;
    return detectLocalCurrencySync() || findCurrencyByCode('USD')!;
  }, [settings.currencyCode, settings.currencySymbol]);

  const resolvedDefaultCountry = useMemo(() => {
    if (settings.currencyCountry) {
      const exact = COUNTRIES.find(
        c => c.name.toLowerCase() === settings.currencyCountry!.toLowerCase()
      );
      if (exact) return exact.name;
    }
    const byCurrencyCountry = COUNTRIES.find(
      c => c.name.toLowerCase() === resolvedDefaultCurrency.country.toLowerCase()
    );
    if (byCurrencyCountry) return byCurrencyCountry.name;
    const byCodeMatch = COUNTRIES.find(
      c => findCurrencyByCountry(c.code)?.code === resolvedDefaultCurrency.code
    );
    return byCodeMatch?.name || 'United Arab Emirates';
  }, [settings.currencyCountry, resolvedDefaultCurrency]);

  const [businessName, setBusinessName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone1, setPhone1] = useState('');
  const [phone2, setPhone2] = useState('');
  const [country, setCountry] = useState<string>(resolvedDefaultCountry);
  const [hasManualCountry, setHasManualCountry] = useState(false);
  const [licenseNumber, setLicenseNumber] = useState('');
  const [currency, setCurrency] = useState<string>(resolvedDefaultCurrency.code);
  const [hasManualCurrency, setHasManualCurrency] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [locationUrl, setLocationUrl] = useState('');

  // Keep currency & country synced with auto-detected country currency until manually changed
  useEffect(() => {
    if (!hasManualCurrency) {
      setCurrency(resolvedDefaultCurrency.code);
    }
  }, [resolvedDefaultCurrency.code, hasManualCurrency]);

  useEffect(() => {
    if (!hasManualCountry) {
      setCountry(resolvedDefaultCountry);
    }
  }, [resolvedDefaultCountry, hasManualCountry]);

  const activeCurrencySymbol = useMemo(() => {
    return (
      findCurrencyByCode(currency)?.symbol ||
      settings.currencySymbol ||
      resolvedDefaultCurrency.symbol ||
      '$'
    );
  }, [currency, settings.currencySymbol, resolvedDefaultCurrency.symbol]);
  
  // License document state
  const [licenseFile, setLicenseFile] = useState<{
    name: string;
    size: string;
    type: string;
    url: string;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [logo, setLogo] = useState<string>('');
  const [logoFileName, setLogoFileName] = useState<string>('');
  const [logoFileSize, setLogoFileSize] = useState<string>('');
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const logoInputRef = React.useRef<HTMLInputElement>(null);
  const [subscriptionPlan, setSubscriptionPlan] = useState<SubscriptionPlanTier>('Professional');
  const [subscriptionStart, setSubscriptionStart] = useState('2026-08-01');
  const [subscriptionEnd, setSubscriptionEnd] = useState('2027-08-01');
  const [paidAmount, setPaidAmount] = useState<number>(129);
  const [dueAmount, setDueAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentRecord['paymentMethod']>('Cash');

  const paymentMethodOptions: { value: PaymentRecord['paymentMethod']; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: 'Cash', label: 'Cash', icon: Banknote },
    { value: 'Bank Transfer', label: 'Bank Transfer', icon: Landmark },
    { value: 'Credit Card', label: 'Credit Card', icon: CreditCard },
    { value: 'Stripe', label: 'Stripe', icon: Wallet },
    { value: 'PayPal', label: 'PayPal', icon: Wallet }
  ];

  const sampleLogos = [
    'https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=200&q=80',
    'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=200&q=80'
  ];

  const handleLogoUpload = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      addToast('error', 'Please upload a PNG, JPG, WebP, or SVG image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('error', 'Logo image must be 5 MB or smaller.');
      return;
    }

    const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
    const formattedSize = file.size > 1024 * 1024 ? `${sizeInMB} MB` : `${Math.round(file.size / 1024)} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogo(reader.result);
        setLogoFileName(file.name);
        setLogoFileSize(formattedSize);
        addToast('success', `Uploaded store logo: ${file.name}`);
      }
    };
    reader.onerror = () => {
      addToast('error', 'Could not read logo image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleLogoUpload(file);
  };

  const handleClearLogo = () => {
    setLogo('');
    setLogoFileName('');
    setLogoFileSize('');
    if (logoInputRef.current) logoInputRef.current.value = '';
  };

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
      logo: logo || sampleLogos[0],
      status: 'active',
      subscriptionPlan,
      subscriptionStart,
      subscriptionEnd,
      paidAmount: Number(paidAmount),
      dueAmount: Number(dueAmount),
      paymentStatus: Number(dueAmount) > 0 ? 'Due' : 'Paid',
      paymentMethod,
      username,
      password,
      locationUrl: locationUrl.trim() || undefined
    });

    addToast('success', `Successfully registered merchant: ${businessName}`);
    setActiveNav('merchants');
  };

  const handleTourOperatorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = opName.trim();
    const cleanedContact = opContactName.trim();
    const cleanedEmail = opEmail.trim().toLowerCase();
    const cleanedPhone = opPhone.trim();
    const cleanedCity = opCity.trim();
    const cleanedUsername = (opUsername.trim() || cleanedEmail.split('@')[0] || '').toLowerCase();

    if (!cleanedName || !cleanedContact || !cleanedEmail || !cleanedPhone || !opPassword) {
      addToast('error', 'Please fill out all required Tour Operator fields.');
      return;
    }
    if (opPassword.length < 6) {
      addToast('error', 'Password must be at least 6 characters long.');
      return;
    }
    if (tourOperators.some(op => op.email.toLowerCase() === cleanedEmail)) {
      addToast('error', 'A Tour Operator account with this email already exists.');
      return;
    }

    addTourOperator({
      operatorName: cleanedName,
      contactName: cleanedContact,
      email: cleanedEmail,
      phone: cleanedPhone,
      city: cleanedCity || undefined,
      username: cleanedUsername,
      password: opPassword,
      status: opApprovalStatus === 'approved' ? 'active' : 'pending_approval',
      approvalStatus: opApprovalStatus,
      subscriptionPlan: opPlan,
      subscriptionStart: opSubscriptionStart,
      subscriptionEnd: opSubscriptionEnd,
      paidAmount: Number.isFinite(opPaidAmount) ? opPaidAmount : 0,
      dueAmount: Number.isFinite(opDueAmount) ? opDueAmount : 0,
      paymentStatus: (Number(opDueAmount) || 0) > 0 ? 'Due' : 'Paid',
      paymentMethod: opPaymentMethod,
      currency: resolvedDefaultCurrency.code,
    });

    addToast(
      'success',
      opApprovalStatus === 'approved'
        ? `Tour Operator "${cleanedName}" created and approved!`
        : `Tour Operator "${cleanedName}" created (Pending Approval).`
    );
    setActiveNav('tour-packages');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      
      {/* 1. Header Banner matching Screenshot */}
      <div className="bg-gradient-to-r from-[#0F52BA] to-[#1E62EC] p-5 sm:p-6 rounded-2xl text-white shadow-md flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div className="p-2.5 sm:p-3 bg-white/15 rounded-xl border border-white/20 shadow-2xs shrink-0">
            {accountType === 'merchant' ? (
              <UserPlus className="w-6 h-6 text-white" />
            ) : (
              <Compass className="w-6 h-6 text-white" />
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              {accountType === 'merchant' ? 'Add New Merchant' : 'Add New Tour Operator'}
            </h1>
            <p className="text-xs text-blue-100/90 mt-1 max-w-xl font-medium">
              {accountType === 'merchant'
                ? 'Register a new merchant account with contact numbers, trade license details, currency preferences, and subscription tier.'
                : 'Register a new Tour Operator account with agency details, login credentials, and approval status so they can list tours.'}
            </p>
          </div>
        </div>
        <span className="px-4 py-1.5 bg-white/10 text-white rounded-full text-xs font-black border border-white/20 hidden md:inline-block tracking-wide shrink-0">
          Super Admin Management
        </span>
      </div>

      {/* Account Type Selector: Merchant or Tour Operator */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-1.5 shadow-2xs grid grid-cols-2 gap-1.5">
        <button
          id="btn-add-type-merchant"
          type="button"
          onClick={() => setAccountType('merchant')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            accountType === 'merchant'
              ? 'bg-[#1E62EC] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Store className="w-4 h-4 shrink-0" />
          Merchant
        </button>
        <button
          id="btn-add-type-tour-operator"
          type="button"
          onClick={() => setAccountType('tour_operator')}
          className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            accountType === 'tour_operator'
              ? 'bg-[#1E62EC] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0" />
          Tour Operator
        </button>
      </div>

      {/* TOUR OPERATOR ONBOARDING FORM */}
      {accountType === 'tour_operator' ? (
        <form key="tour-operator-form" onSubmit={handleTourOperatorSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-7 shadow-xs space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-[#1E62EC] rounded-xl border border-blue-100 shadow-2xs">
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black text-[#1E3A8A] uppercase tracking-wider">
                1. Operator &amp; Contact Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Operator / Agency Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="input-add-op-name"
                  type="text"
                  required
                  placeholder="e.g. Ajwa Travels & Tours"
                  value={opName}
                  onChange={e => setOpName(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Contact Person Name <span className="text-rose-500">*</span>
                </label>
                <input
                  id="input-add-op-contact"
                  type="text"
                  required
                  placeholder="e.g. Insaf Khan"
                  value={opContactName}
                  onChange={e => setOpContactName(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  Contact Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="input-add-op-email"
                  type="email"
                  required
                  placeholder="operator@tours.com"
                  value={opEmail}
                  onChange={e => setOpEmail(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  Phone Number <span className="text-rose-500">*</span>
                </label>
                <input
                  id="input-add-op-phone"
                  type="tel"
                  required
                  placeholder="e.g. +974 5500 1234"
                  value={opPhone}
                  onChange={e => setOpPhone(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  City
                </label>
                <input
                  id="input-add-op-city"
                  type="text"
                  placeholder="e.g. Doha"
                  value={opCity}
                  onChange={e => setOpCity(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 text-purple-700 rounded-xl border border-purple-100 shadow-2xs">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-black text-purple-900 uppercase tracking-wider">
                2. Login Credentials &amp; Approval Status
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Login Username
                </label>
                <input
                  id="input-add-op-username"
                  type="text"
                  placeholder="Auto-filled from email if blank"
                  value={opUsername}
                  onChange={e => setOpUsername(e.target.value)}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-slate-400" />
                  Login Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="input-add-op-password"
                    type={opShowPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={opPassword}
                    onChange={e => setOpPassword(e.target.value)}
                    className="w-full pl-4 pr-11 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setOpShowPassword(prev => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  >
                    {opShowPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Initial Account Status
                </label>
                <select
                  id="select-add-op-status"
                  value={opApprovalStatus}
                  onChange={e => setOpApprovalStatus(e.target.value as 'approved' | 'pending')}
                  className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800 bg-white"
                >
                  <option value="approved">Approved (Active immediately — can list tours)</option>
                  <option value="pending">Pending Approval (Review later in Tour Packages)</option>
                </select>
              </div>
            </div>
          </div>

          {/* SECTION 3: ASSIGN SUBSCRIPTION PACKAGE (6-Month & 1-Year only) */}
          <div className="space-y-4 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-xl border border-purple-100 shadow-2xs">
                  <Crown className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-black text-[#1E3A8A] uppercase tracking-wider">
                  3. Assign Tour Operator Package
                </h3>
              </div>
              <span className="text-[11px] font-bold text-slate-500">
                2 packages available: 6 Months &amp; 1 Year
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TOUR_OPERATOR_PLANS.map(plan => {
                const isSelected = opPlan === plan.name;
                return (
                  <div
                    key={plan.id}
                    id={`card-op-plan-${plan.durationMonths}m`}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setOpPlan(plan.name);
                      setOpPaidAmount(plan.price);
                      setOpDueAmount(0);
                      setOpSubscriptionEnd(addMonthsToDate(opSubscriptionStart, plan.durationMonths));
                    }}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setOpPlan(plan.name);
                        setOpPaidAmount(plan.price);
                        setOpDueAmount(0);
                        setOpSubscriptionEnd(addMonthsToDate(opSubscriptionStart, plan.durationMonths));
                      }
                    }}
                    className={`p-5 rounded-2xl border cursor-pointer transition-all relative flex flex-col justify-between ${
                      isSelected
                        ? plan.durationMonths === 12
                          ? 'border-[#8B5CF6] bg-purple-50/20 ring-2 ring-[#8B5CF6]/20 shadow-xs'
                          : 'border-[#1E62EC] bg-blue-50/20 ring-2 ring-[#1E62EC]/20 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-2xs">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}

                    <div className="space-y-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 rounded-xl ${plan.durationMonths === 12 ? 'bg-purple-50 text-purple-600' : 'bg-blue-50 text-blue-600'}`}>
                          <Crown className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-black text-slate-900">{plan.name}</span>
                          {plan.popular && (
                            <span className="bg-purple-600 text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md tracking-wider">
                              Best Value
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="text-2xl font-black text-slate-950">
                        {formatMoney(plan.price, resolvedDefaultCurrency.symbol || '$')}
                        <span className="text-xs font-medium text-slate-400"> / {plan.durationLabel}</span>
                      </div>

                      <ul className="text-xs text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                        {plan.features.map(feature => (
                          <li key={feature} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-gradient-to-r from-slate-50 to-slate-100/40 p-4 sm:p-5 rounded-2xl border border-slate-200/70 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Start Date
                </label>
                <input
                  id="input-op-start-date"
                  type="date"
                  value={opSubscriptionStart}
                  onChange={e => {
                    const nextStart = e.target.value;
                    setOpSubscriptionStart(nextStart);
                    if (nextStart) {
                      const plan = getTourPlanByTier(opPlan);
                      setOpSubscriptionEnd(addMonthsToDate(nextStart, plan.durationMonths));
                    }
                  }}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" /> Expiry Date
                </label>
                <input
                  id="input-op-end-date"
                  type="date"
                  value={opSubscriptionEnd}
                  onChange={e => setOpSubscriptionEnd(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-slate-400" /> Paid ({resolvedDefaultCurrency.symbol || '$'})
                </label>
                <input
                  id="input-op-paid-amount"
                  type="number"
                  min="0"
                  value={Number.isFinite(opPaidAmount) ? opPaidAmount : 0}
                  onChange={e => setOpPaidAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500" /> Due ({resolvedDefaultCurrency.symbol || '$'})
                </label>
                <input
                  id="input-op-due-amount"
                  type="number"
                  min="0"
                  value={Number.isFinite(opDueAmount) ? opDueAmount : 0}
                  onChange={e => setOpDueAmount(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-slate-800 bg-white"
                />
              </div>

              <div className="sm:col-span-2 md:col-span-4 pt-3 border-t border-slate-200/70">
                <label className="block text-xs font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-[#1E62EC]" /> Payment Method
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  {paymentMethodOptions.map(opt => {
                    const Icon = opt.icon;
                    const active = opPaymentMethod === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setOpPaymentMethod(opt.value)}
                        className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          active
                            ? 'bg-[#1E62EC] border-[#1E62EC] text-white shadow-xs'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setActiveNav('tour-packages')}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-submit-add-tour-operator"
              type="submit"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#1E62EC] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Create Tour Operator Account
            </button>
          </div>
        </form>
      ) : (
      /* Main Form container */
      <form key="merchant-form" onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-7 shadow-xs space-y-8">
        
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
                  value={country || ''}
                  onChange={e => {
                    const nextCountryName = e.target.value;
                    setCountry(nextCountryName);
                    setHasManualCountry(true);
                    const matched = COUNTRIES.find(c => c.name === nextCountryName);
                    const countryCurr = matched ? findCurrencyByCountry(matched.code) : null;
                    if (countryCurr) {
                      setCurrency(countryCurr.code);
                      setHasManualCurrency(true);
                    }
                  }}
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
              <CurrencySelect
                id="select-currency"
                value={currency || ''}
                onChange={code => {
                  setCurrency(code);
                  setHasManualCurrency(true);
                }}
              />
            </div>

            {/* Two Contact Numbers */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Primary Contact Number <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="input-phone-primary"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="tel-national"
                  required
                  placeholder="e.g. 5550192831"
                  value={phone1}
                  onChange={e => setPhone1(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={e => {
                    if (
                      e.key.length === 1 &&
                      !/[0-9]/.test(e.key) &&
                      !e.ctrlKey &&
                      !e.metaKey
                    ) {
                      e.preventDefault();
                    }
                  }}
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
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete="tel-national"
                  placeholder="e.g. 5550199988"
                  value={phone2}
                  onChange={e => setPhone2(e.target.value.replace(/\D/g, ''))}
                  onKeyDown={e => {
                    if (
                      e.key.length === 1 &&
                      !/[0-9]/.test(e.key) &&
                      !e.ctrlKey &&
                      !e.metaKey
                    ) {
                      e.preventDefault();
                    }
                  }}
                  className="w-full pl-4 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1E62EC] focus:border-transparent focus:outline-none font-medium text-slate-800"
                />
              </div>
            </div>

            {/* Store Location (Google Maps Link / GPS) */}
            <div className="col-span-1 md:col-span-2">
              <StoreLocationField
                id="input-merchant-location"
                value={locationUrl}
                onChange={setLocationUrl}
              />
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

          {/* Store Logo Upload */}
          <div className="space-y-3 pt-3">
            <label className="block text-xs font-bold text-slate-700">
              Upload Store Logo Image
            </label>

            <input
              ref={logoInputRef}
              id="input-logo-file"
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp,image/svg+xml"
              onChange={handleLogoFileChange}
              className="hidden"
            />

            {!logo ? (
              <div
                onDragOver={e => {
                  e.preventDefault();
                  setIsDraggingLogo(true);
                }}
                onDragLeave={() => setIsDraggingLogo(false)}
                onDrop={e => {
                  e.preventDefault();
                  setIsDraggingLogo(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleLogoUpload(file);
                }}
                onClick={() => logoInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer flex flex-col justify-center items-center ${
                  isDraggingLogo
                    ? 'border-[#1E62EC] bg-blue-50/50'
                    : 'border-slate-200/80 bg-slate-50/20 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <UploadCloud className="w-8 h-8 text-[#1E62EC] mx-auto mb-1.5" />
                <p className="text-xs font-extrabold text-slate-700">
                  Click to upload or drag & drop store logo
                </p>
                <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                  Supports PNG, JPG, WebP or SVG (Max size: 5MB)
                </p>
              </div>
            ) : (
              <div className="bg-slate-50/70 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={logo}
                    alt="Store Logo Preview"
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-white shadow-2xs shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-900 truncate">
                      {logoFileName || 'Selected Sample Logo'}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                      {logoFileSize ? `Image • ${logoFileSize}` : 'Ready to save with merchant'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    id="btn-change-logo"
                    onClick={() => logoInputRef.current?.click()}
                    className="px-3.5 py-2 bg-[#1E62EC] hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    Change Image
                  </button>
                  <button
                    type="button"
                    id="btn-remove-logo"
                    onClick={handleClearLogo}
                    className="px-3.5 py-2 bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            )}
            
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Sample Logos:</span>
              <div className="flex gap-2">
                {sampleLogos.map((sample, idx) => (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => {
                      setLogo(sample);
                      setLogoFileName('');
                      setLogoFileSize('');
                      if (logoInputRef.current) logoInputRef.current.value = '';
                    }}
                    className={`w-9 h-9 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                      logo === sample ? 'ring-2 ring-[#1E62EC] border-transparent scale-105' : 'border-slate-200 hover:scale-105'
                    }`}
                    title={`Use sample logo ${idx + 1}`}
                  >
                    <img src={sample} alt={`Sample ${idx + 1}`} className="w-full h-full object-cover" />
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
                      {formatMoney(p.pricePerMonth, activeCurrencySymbol)}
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
                <Coins className="w-3.5 h-3.5 text-slate-400" /> Initial Paid ({activeCurrencySymbol})
              </label>
              <input
                id="input-paid-amount"
                type="number"
                value={Number.isFinite(paidAmount) ? paidAmount : 0}
                onChange={e => setPaidAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1E62EC] font-bold text-slate-800 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-500" /> Outstanding Due ({activeCurrencySymbol})
              </label>
              <input
                id="input-due-amount"
                type="number"
                value={Number.isFinite(dueAmount) ? dueAmount : 0}
                onChange={e => setDueAmount(Number(e.target.value) || 0)}
                className="w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 font-bold text-slate-800 bg-white"
              />
            </div>

            <div className="md:col-span-4 pt-3 border-t border-slate-200/70">
              <label className="block text-xs font-bold text-slate-600 mb-2 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#1E62EC]" /> Payment Method <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {paymentMethodOptions.map(opt => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      id={`btn-payment-method-${opt.value.toLowerCase().replace(/\s+/g, '-')}`}
                      onClick={() => setPaymentMethod(opt.value)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#1E62EC] border-[#1E62EC] text-white shadow-xs'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons matching standard perfectly */}
        <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            id="btn-cancel-merchant"
            onClick={() => setActiveNav('merchants')}
            className="w-full sm:w-auto justify-center px-5 py-2.5 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-black rounded-xl transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                addToast('success', 'Form draft has been successfully stored.');
              }}
              className="w-full sm:w-auto justify-center px-5 py-2.5 bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-black rounded-xl transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save as Draft
            </button>
            <button
              type="submit"
              id="btn-submit-merchant"
              className="w-full sm:w-auto justify-center px-6 py-2.5 bg-[#1E62EC] hover:bg-blue-700 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Save Merchant
            </button>
          </div>
        </div>
      </form>
      )}
    </div>
  );
};
