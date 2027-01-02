import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useMoneyExchange } from '../../context/MoneyExchangeContext';
import { UserRole, TourOperatorPlanTier, ExchangeSubscriptionCurrency, DayBusinessHours } from '../../types';
import { TOUR_OPERATOR_PLANS, getTourPlanByTier, addMonthsToDate } from '../../data/tourPlans';
import {
  QAR_PER_USD,
  SUBSCRIPTION_COUNTRY_LIST,
  createDefaultBusinessHours,
  detectLocalSubscriptionCurrency,
  fetchIpSubscriptionCurrency,
  formatSubscriptionAmount,
  getEffectiveConversionRate,
} from '../../utils/exchangeRates';
import { XamateLogo } from '../common/XamateLogo';
import { Modal } from '../common/Modal';
import { BusinessHoursEditor } from '../moneyexchange/BusinessHoursEditor';
import { 
  ShieldCheck, 
  Store, 
  Lock, 
  Mail, 
  ArrowRight, 
  ArrowLeft,
  CheckCircle2, 
  Sparkles, 
  Building2, 
  Shield, 
  Eye, 
  EyeOff, 
  TrendingUp,
  Tag,
  Users,
  Check,
  KeyRound,
  Compass,
  Phone,
  MapPin,
  UserPlus,
  User,
  ArrowLeftRight,
  Crown,
  Clock
} from 'lucide-react';

const ADMIN_PASSWORD_STORAGE_KEY = 'expensy_admin_password';

export const LoginPage: React.FC = () => {
  const {
    login,
    merchants,
    tourOperators,
    settings,
    addMerchant,
    updateMerchant,
    addTourOperator,
    updateTourOperator,
    addToast
  } = useApp();
  const {
    exchanges,
    subscriptionSettings,
    publishedExchangeRates,
    addExchange,
    updateExchange,
  } = useMoneyExchange();

  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [activeTab, setActiveTab] = useState<UserRole>('super_admin');
  const [signupType, setSignupType] = useState<'merchant' | 'tour_operator' | 'money_exchange'>('merchant');
  
  // Super Admin Credentials
  const getStoredAdminPassword = () => {
    try {
      return localStorage.getItem(ADMIN_PASSWORD_STORAGE_KEY) || 'admin123';
    } catch {
      return 'admin123';
    }
  };
  const [adminEmail, setAdminEmail] = useState('rehman.khattak1@gmail.com');
  const [adminPassword, setAdminPassword] = useState(() => getStoredAdminPassword());

  // Merchant Credentials
  const [selectedMerchantId, setSelectedMerchantId] = useState(merchants[0]?.id || 'mer_1');
  const [merchantEmail, setMerchantEmail] = useState(merchants[0]?.email || 'robert@apexelectronics.com');
  const [merchantPassword, setMerchantPassword] = useState('merchant123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Tour Operator Credentials
  const [selectedOperatorId, setSelectedOperatorId] = useState(tourOperators[0]?.id || '');
  const [operatorEmail, setOperatorEmail] = useState(tourOperators[0]?.email || '');
  const [operatorPassword, setOperatorPassword] = useState('');

  // Money Exchange Credentials
  const [selectedExchangeId, setSelectedExchangeId] = useState(exchanges[0]?.id || '');
  const [exchangeEmail, setExchangeEmail] = useState(exchanges[0]?.email || '');
  const [exchangePassword, setExchangePassword] = useState('');

  // Sign Up Form State
  const [signupBusinessName, setSignupBusinessName] = useState('');
  const [signupOwnerName, setSignupOwnerName] = useState('');
  const [signupCity, setSignupCity] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupTourPlan, setSignupTourPlan] = useState<TourOperatorPlanTier>('1-Year Package');
  // Money Exchange Signup Extra Fields
  const [signupCrNumber, setSignupCrNumber] = useState('');
  const [signupMainOfficeLocation, setSignupMainOfficeLocation] = useState('');
  const [signupFirstBranchLocation, setSignupFirstBranchLocation] = useState('');
  const [signupExchangeCountry, setSignupExchangeCountry] = useState<ExchangeSubscriptionCurrency>(() =>
    detectLocalSubscriptionCurrency()
  );
  const userPickedSignupCurrencyRef = useRef(false);
  const [signupExchangePlan, setSignupExchangePlan] = useState<'monthly' | 'six_month' | 'yearly'>('monthly');
  const [signupBusinessHours, setSignupBusinessHours] = useState<DayBusinessHours[]>(() =>
    createDefaultBusinessHours()
  );

  useEffect(() => {
    let active = true;
    void fetchIpSubscriptionCurrency().then(detected => {
      if (active && detected && !userPickedSignupCurrencyRef.current) {
        setSignupExchangeCountry(detected);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Forgot Password Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'reset' | 'done'>('email');
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetRole, setResetRole] = useState<UserRole>('super_admin');
  const [resetMerchantId, setResetMerchantId] = useState<string | null>(null);
  const [resetOperatorId, setResetOperatorId] = useState<string | null>(null);
  const [resetExchangeId, setResetExchangeId] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleOpenForgotPassword = () => {
    setResetRole(activeTab);
    setResetIdentifier(
      activeTab === 'super_admin'
        ? adminEmail
        : activeTab === 'tour_operator'
          ? operatorEmail
          : activeTab === 'money_exchange'
            ? exchangeEmail
            : merchantEmail
    );
    setResetMerchantId(null);
    setResetOperatorId(null);
    setResetExchangeId(null);
    setGeneratedCode('');
    setEnteredCode('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setForgotStep('email');
    setIsForgotOpen(true);
  };

  const handleSendResetCode = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = resetIdentifier.trim().toLowerCase();
    if (!cleaned) {
      addToast('error', 'Please enter your registered email or username.');
      return;
    }

    if (resetRole === 'super_admin') {
      if (cleaned !== 'admin@xamate.com' && cleaned !== adminEmail.trim().toLowerCase()) {
        addToast('error', 'No Super Admin account found with that email.');
        return;
      }
      setResetMerchantId(null);
      setResetOperatorId(null);
      setResetExchangeId(null);
    } else if (resetRole === 'tour_operator') {
      const matched = tourOperators.find(
        op => op.email.toLowerCase() === cleaned || (op.username || '').toLowerCase() === cleaned
      );
      if (!matched) {
        addToast('error', 'No Tour Operator account found with that email or username.');
        return;
      }
      setResetOperatorId(matched.id);
      setResetMerchantId(null);
      setResetExchangeId(null);
    } else if (resetRole === 'money_exchange') {
      const matched = exchanges.find(
        ex => ex.email.toLowerCase() === cleaned
      );
      if (!matched) {
        addToast('error', 'No Money Exchange account found with that email.');
        return;
      }
      setResetExchangeId(matched.id);
      setResetMerchantId(null);
      setResetOperatorId(null);
    } else {
      const matched = merchants.find(
        m => m.email.toLowerCase() === cleaned || (m.username || '').toLowerCase() === cleaned
      );
      if (!matched) {
        addToast('error', 'No merchant account found with that email or username.');
        return;
      }
      setResetMerchantId(matched.id);
      setResetOperatorId(null);
      setResetExchangeId(null);
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedCode(code);
    setEnteredCode('');
    setForgotStep('reset');
    addToast('success', 'Verification code generated. Enter it below to set a new password.');
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredCode.trim() !== generatedCode) {
      addToast('error', 'Invalid verification code. Please check the 6-digit code and try again.');
      return;
    }
    if (newPassword.length < 6) {
      addToast('error', 'New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('error', 'Passwords do not match. Please confirm your new password.');
      return;
    }

    if (resetRole === 'super_admin') {
      try {
        localStorage.setItem(ADMIN_PASSWORD_STORAGE_KEY, newPassword);
      } catch {
        // Ignore storage errors
      }
      setAdminPassword(newPassword);
      addToast('success', 'Super Admin password updated successfully.');
    } else if (resetRole === 'tour_operator' && resetOperatorId) {
      updateTourOperator(resetOperatorId, { password: newPassword });
      setSelectedOperatorId(resetOperatorId);
      setOperatorPassword(newPassword);
      addToast('success', 'Tour Operator password updated successfully.');
    } else if (resetRole === 'money_exchange' && resetExchangeId) {
      updateExchange(resetExchangeId, { password: newPassword });
      setSelectedExchangeId(resetExchangeId);
      setExchangePassword(newPassword);
      addToast('success', 'Money Exchange password updated successfully.');
    } else if (resetMerchantId) {
      updateMerchant(resetMerchantId, { password: newPassword });
      setSelectedMerchantId(resetMerchantId);
      setMerchantPassword(newPassword);
      addToast('success', 'Merchant password updated successfully.');
    }

    setForgotStep('done');
  };

  const handleMerchantSelect = (mId: string) => {
    setSelectedMerchantId(mId);
    const m = merchants.find(item => item.id === mId);
    if (m) {
      setMerchantEmail(m.username || m.email);
    }
  };

  const handleOperatorSelect = (opId: string) => {
    setSelectedOperatorId(opId);
    const op = tourOperators.find(item => item.id === opId);
    if (op) {
      setOperatorEmail(op.username || op.email);
    }
  };

  const handleExchangeSelect = (exId: string) => {
    setSelectedExchangeId(exId);
    const ex = exchanges.find(item => item.id === exId);
    if (ex) {
      setExchangeEmail(ex.email);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === 'super_admin') {
      if (!adminEmail || !adminPassword) {
        addToast('error', 'Please enter your admin email and security password.');
        return;
      }
      const expectedAdminPassword = getStoredAdminPassword();
      if (adminPassword !== expectedAdminPassword) {
        addToast('error', 'Invalid Super Admin password. Use "Forgot password?" if you need to reset it.');
        return;
      }
      login('super_admin', adminEmail);
    } else if (activeTab === 'tour_operator') {
      const cleanedEmail = operatorEmail.trim().toLowerCase();
      if (!cleanedEmail || !operatorPassword) {
        addToast('error', 'Please enter your Tour Operator email/username and password.');
        return;
      }
      const matched =
        tourOperators.find(
          op =>
            op.email.toLowerCase() === cleanedEmail ||
            (op.username || '').toLowerCase() === cleanedEmail
        ) || tourOperators.find(op => op.id === selectedOperatorId);

      if (!matched) {
        addToast('error', 'No Tour Operator account found. Please sign up first.');
        return;
      }
      const expectedPass = matched.password || '';
      const isUserMatch =
        cleanedEmail === matched.email.toLowerCase() ||
        cleanedEmail === (matched.username || '').toLowerCase();
      if (!isUserMatch || (expectedPass && operatorPassword !== expectedPass)) {
        addToast('error', 'Invalid Tour Operator credentials. Please check your email and password.');
        return;
      }
      login('tour_operator', matched.email, undefined, matched.id);
    } else if (activeTab === 'money_exchange') {
      const cleanedEmail = exchangeEmail.trim().toLowerCase();
      if (!cleanedEmail || !exchangePassword) {
        addToast('error', 'Please enter your Money Exchange email and password.');
        return;
      }
      const matched =
        exchanges.find(ex => ex.email.toLowerCase() === cleanedEmail) ||
        exchanges.find(ex => ex.id === selectedExchangeId);

      if (!matched) {
        addToast('error', 'No Money Exchange account found. Please sign up first.');
        return;
      }
      const isUserMatch = cleanedEmail === matched.email.toLowerCase();
      const expectedPass = matched.password || '';
      if (!isUserMatch || (expectedPass && exchangePassword !== expectedPass)) {
        addToast('error', 'Invalid Money Exchange credentials. Please check your email and password.');
        return;
      }
      login('money_exchange', matched.email, undefined, undefined, matched.id);
    } else {
      if (!merchantEmail || !merchantPassword) {
        addToast('error', 'Please enter merchant email/username and password.');
        return;
      }
      
      const m = merchants.find(item => item.id === selectedMerchantId);
      if (m) {
        const expectedPass = m.password || 'merchant123';
        const isUserMatch = merchantEmail.trim().toLowerCase() === m.email.toLowerCase() || 
                            merchantEmail.trim().toLowerCase() === (m.username || '').toLowerCase();
        const isPassMatch = merchantPassword === expectedPass;
        
        if (!isUserMatch || !isPassMatch) {
          addToast('error', 'Invalid merchant credentials. Please verify your username/email and password.');
          return;
        }
      }
      login('merchant', merchantEmail, selectedMerchantId);
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const businessName = signupBusinessName.trim();
    const ownerName = signupOwnerName.trim();
    const email = signupEmail.trim().toLowerCase();
    const phone = signupPhone.trim();
    const city = signupCity.trim();
    const password = signupPassword;

    if (!businessName || !ownerName || !email || !phone || !password) {
      addToast('error', 'Please fill in all required signup fields.');
      return;
    }
    if (password.length < 6) {
      addToast('error', 'Password must be at least 6 characters long.');
      return;
    }

    if (signupType === 'merchant') {
      const exists = merchants.some(m => m.email.toLowerCase() === email);
      if (exists) {
        addToast('error', 'A Merchant account with this email already exists.');
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const created = addMerchant({
        businessName,
        ownerName,
        email,
        phone,
        currency: settings.currencyCode || 'USD',
        country: settings.currencyCountry || undefined,
        logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(businessName)}&background=2563EB&color=fff&size=128`,
        status: 'active',
        subscriptionPlan: 'Starter',
        subscriptionStart: today,
        subscriptionEnd: nextMonth,
        paidAmount: 0,
        dueAmount: 0,
        paymentStatus: 'Pending',
        username: email.split('@')[0],
        password,
      });
      login('merchant', created.email, created.id);
    } else if (signupType === 'tour_operator') {
      const exists = tourOperators.some(op => op.email.toLowerCase() === email);
      if (exists) {
        addToast('error', 'A Tour Operator account with this email already exists.');
        return;
      }
      const today = new Date().toISOString().split('T')[0];
      const chosenPlan = getTourPlanByTier(signupTourPlan);
      const created = addTourOperator({
        operatorName: businessName,
        contactName: ownerName,
        email,
        phone,
        city: city || undefined,
        username: email.split('@')[0],
        password,
        status: 'pending_approval',
        approvalStatus: 'pending',
        subscriptionPlan: chosenPlan.name,
        subscriptionStart: today,
        subscriptionEnd: addMonthsToDate(today, chosenPlan.durationMonths),
        paidAmount: 0,
        dueAmount: chosenPlan.price,
        paymentStatus: 'Pending',
        currency: settings.currencyCode || 'USD',
      });
      login('tour_operator', created.email, undefined, created.id);
    } else if (signupType === 'money_exchange') {
      const crNumber = signupCrNumber.trim();
      const mainOfficeLocation = signupMainOfficeLocation.trim();
      if (!crNumber || !mainOfficeLocation) {
        addToast('error', 'Please enter your CR Number and Main Office Location.');
        return;
      }
      const exists = exchanges.some(ex => ex.email.toLowerCase() === email);
      if (exists) {
        addToast('error', 'A Money Exchange account with this email already exists.');
        return;
      }
      const created = addExchange({
        name: businessName,
        crNumber,
        contactPerson: ownerName,
        whatsapp: phone,
        email,
        password,
        mainOfficeLocation,
        officeType: 'Main Office',
        firstBranchLocation: signupFirstBranchLocation.trim() || undefined,
        autoApprove: false,
        preferredPlan: signupExchangePlan,
        businessHours: signupBusinessHours,
      });
      login('money_exchange', created.email, undefined, undefined, created.id);
    }
  };

  const handleQuickMerchantLogin = (mId: string, email: string) => {
    login('merchant', email, mId);
  };

  const selectedMerchant = merchants.find(m => m.id === selectedMerchantId) || merchants[0];
  const selectedOperator = tourOperators.find(op => op.id === selectedOperatorId) || tourOperators[0];
  const selectedExchange = exchanges.find(ex => ex.id === selectedExchangeId) || exchanges[0];

  return (
    <div className="min-h-[100dvh] w-full bg-slate-950 flex items-center justify-center p-4 sm:p-6 md:p-10 relative overflow-y-auto select-none font-sans">
      
      {/* Background Ambient Decorative Lights */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#4285F4]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container */}
      <div className="w-full max-w-5xl bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10 my-auto">
        
        {/* Left Panel: Platform Visual Showcase */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/80 p-5 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 relative overflow-hidden">
          
          {/* Subtle Grid Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-25 pointer-events-none" />

          {/* Top Branding */}
          <div className="relative z-10 space-y-4 sm:space-y-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <XamateLogo className="w-10 h-10 sm:w-11 sm:h-11 shadow-xl shadow-blue-500/20" />
                <div>
                  <span className="text-lg sm:text-xl font-black text-white tracking-tight block leading-none">Xamate</span>
                  <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block mt-1">Enterprise Catalog Engine</span>
                </div>
              </div>
              <span className="sm:hidden px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-300 text-[10px] font-bold flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>

            <div className="hidden sm:block pt-2">
              <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-semibold inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Version 2.4 Enterprise Release
              </span>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-white mt-3 leading-tight tracking-tight">
                Streamline Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-sky-400">Digital Catalog</span> & Flyer Operations
              </h2>
              <p className="text-xs text-slate-400 mt-2.5 leading-relaxed">
                Centralized multi-tenant platform empowering Super Admins and Merchants to manage branches, digital promotional flyers, dynamic offer banners, and instant claimable coupons.
              </p>
            </div>
          </div>

          {/* Core Highlights List */}
          <div className="hidden sm:block relative z-10 my-8 space-y-3.5">
            <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-800/40 border border-slate-800/80 backdrop-blur-xs">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Super Admin Governance</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Full merchant onboarding, subscription control, license verification & dues tracking.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-800/40 border border-slate-800/80 backdrop-blur-xs">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Flyer & Branch Management</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Publish multi-page digital catalog flyers targeted across regional store locations.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-2xl bg-slate-800/40 border border-slate-800/80 backdrop-blur-xs">
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-200">Coupons & Offer Banners</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Create discount voucher codes and interactive promo banners with usage analytics.</p>
              </div>
            </div>
          </div>

          {/* System Footer Bar */}
          <div className="hidden sm:flex relative z-10 pt-4 border-t border-slate-800/80 items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-medium text-slate-300">All Cloud Servers Operational</span>
            </div>
            <span className="font-mono text-[10px] text-slate-500">256-bit SSL</span>
          </div>

        </div>

        {/* Right Panel: Active Authentication Form */}
        <div className="lg:col-span-7 bg-white p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5">
          
          <div>
            {/* Header Switcher Tabs */}
            <div className="space-y-4 pb-6 border-b border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {authMode === 'signin' ? 'Sign In' : 'Create Account'}
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {authMode === 'signin'
                      ? 'Select your account type to continue'
                      : 'Choose Merchant, Tour Operator, or Money Exchange'}
                  </p>
                </div>
                <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 self-start sm:self-auto shrink-0">
                  <button
                    id="btn-mode-signin"
                    type="button"
                    onClick={() => setAuthMode('signin')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      authMode === 'signin'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    id="btn-mode-signup"
                    type="button"
                    onClick={() => setAuthMode('signup')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                      authMode === 'signup'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Sign Up
                  </button>
                </div>
              </div>

              {authMode === 'signin' ? (
                <div className="p-1 bg-slate-100 rounded-xl grid grid-cols-2 sm:grid-cols-4 items-center gap-1 border border-slate-200/80 w-full">
                  <button
                    id="login-tab-superadmin"
                    type="button"
                    onClick={() => setActiveTab('super_admin')}
                    className={`px-2 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeTab === 'super_admin'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ShieldCheck className={`w-4 h-4 shrink-0 ${activeTab === 'super_admin' ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                    <span className="truncate">Admin</span>
                  </button>

                  <button
                    id="login-tab-merchant"
                    type="button"
                    onClick={() => setActiveTab('merchant')}
                    className={`px-2 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeTab === 'merchant'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Store className={`w-4 h-4 shrink-0 ${activeTab === 'merchant' ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                    <span className="truncate">Merchant</span>
                  </button>

                  <button
                    id="login-tab-tour-operator"
                    type="button"
                    onClick={() => setActiveTab('tour_operator')}
                    className={`px-2 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeTab === 'tour_operator'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Compass className={`w-4 h-4 shrink-0 ${activeTab === 'tour_operator' ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                    <span className="truncate">Tour Op</span>
                  </button>

                  <button
                    id="login-tab-money-exchange"
                    type="button"
                    onClick={() => setActiveTab('money_exchange')}
                    className={`px-2 py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      activeTab === 'money_exchange'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ArrowLeftRight className={`w-4 h-4 shrink-0 ${activeTab === 'money_exchange' ? 'text-[#1B3FA0]' : 'text-slate-400'}`} />
                    <span className="truncate">Exchange</span>
                  </button>
                </div>
              ) : (
                <div className="p-1 bg-slate-100 rounded-xl grid grid-cols-1 sm:grid-cols-3 items-center gap-1 border border-slate-200/80 w-full">
                  <button
                    id="signup-type-merchant"
                    type="button"
                    onClick={() => setSignupType('merchant')}
                    className={`px-2.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      signupType === 'merchant'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Store className={`w-4 h-4 shrink-0 ${signupType === 'merchant' ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                    Merchant
                  </button>

                  <button
                    id="signup-type-tour-operator"
                    type="button"
                    onClick={() => setSignupType('tour_operator')}
                    className={`px-2.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      signupType === 'tour_operator'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Compass className={`w-4 h-4 shrink-0 ${signupType === 'tour_operator' ? 'text-[#2563EB]' : 'text-slate-400'}`} />
                    Tour Operator
                  </button>

                  <button
                    id="signup-type-money-exchange"
                    type="button"
                    onClick={() => setSignupType('money_exchange')}
                    className={`px-2.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                      signupType === 'money_exchange'
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <ArrowLeftRight className={`w-4 h-4 shrink-0 ${signupType === 'money_exchange' ? 'text-[#1B3FA0]' : 'text-slate-400'}`} />
                    Money Exchange
                  </button>
                </div>
              )}
            </div>

            {/* Interactive Form */}
            {authMode === 'signup' ? (
              <form key="signup-form" onSubmit={handleSignupSubmit} className="mt-6 space-y-4">
                {signupType === 'tour_operator' && (
                  <div className="space-y-3">
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      Tour Operator accounts require Super Admin approval before listing tour packages.
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Select Package <span className="text-rose-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {TOUR_OPERATOR_PLANS.map(plan => {
                          const selected = signupTourPlan === plan.name;
                          return (
                            <button
                              key={plan.id}
                              type="button"
                              id={`btn-signup-tour-plan-${plan.durationMonths}m`}
                              onClick={() => setSignupTourPlan(plan.name)}
                              className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative ${
                                selected
                                  ? 'border-[#2563EB] bg-blue-50/70 ring-2 ring-[#2563EB]/20'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-900">{plan.durationLabel}</span>
                                {selected && <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />}
                              </div>
                              <div className="text-sm font-black text-slate-950 mt-1">
                                {settings.currencySymbol || '$'}{plan.price}
                              </div>
                              <div className="text-[10px] text-slate-500 font-medium mt-0.5 truncate">
                                {plan.name}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {signupType === 'money_exchange' && (() => {
                  const countryMeta =
                    SUBSCRIPTION_COUNTRY_LIST.find(c => c.currency === signupExchangeCountry) ||
                    SUBSCRIPTION_COUNTRY_LIST[0];
                  const { rate, source } = getEffectiveConversionRate(
                    countryMeta.currency,
                    subscriptionSettings,
                    publishedExchangeRates
                  );
                  const monthlyQar = subscriptionSettings.monthlyPriceQar;
                  const sixMonthQar = monthlyQar * 6;
                  const yearlyQar = subscriptionSettings.yearlyPriceQar || monthlyQar * 12;
                  const monthlyBaseUsd = (monthlyQar / QAR_PER_USD).toFixed(4);
                  const sixMonthBaseUsd = (sixMonthQar / QAR_PER_USD).toLocaleString('en-US', {
                    minimumFractionDigits: 4,
                    maximumFractionDigits: 4,
                  });
                  const yearlyBaseUsd = (yearlyQar / QAR_PER_USD).toLocaleString('en-US', {
                    minimumFractionDigits: 4,
                    maximumFractionDigits: 4,
                  });

                  return (
                    <div className="bg-slate-50/90 rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0">
                          <div className="p-2 rounded-xl bg-[#0E2566] text-white shrink-0">
                            <Crown className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="text-sm font-extrabold text-[#0E2566]">
                                Subscription Plans
                              </h4>
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-blue-100 text-[#1B3FA0] border border-blue-200">
                                Approval Required
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              Choose your preferred package (Monthly, 6 Months, or Yearly)
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Currency Selector */}
                      <select
                        id="select-signup-mex-currency"
                        aria-label="Preview subscription price currency"
                        value={signupExchangeCountry}
                        onChange={e => {
                          userPickedSignupCurrencyRef.current = true;
                          setSignupExchangeCountry(e.target.value as ExchangeSubscriptionCurrency);
                        }}
                        className="w-full px-3 py-2 text-xs font-bold border border-slate-200 rounded-xl bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1B3FA0]/25"
                      >
                        {SUBSCRIPTION_COUNTRY_LIST.map(c => (
                          <option key={c.currency} value={c.currency}>
                            {c.country} ({c.currency})
                          </option>
                        ))}
                      </select>

                      {/* Selectable Package Cards: Monthly, 6-Month, Yearly */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Monthly Plan */}
                        <button
                          type="button"
                          id="btn-signup-mex-plan-monthly"
                          onClick={() => setSignupExchangePlan('monthly')}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            signupExchangePlan === 'monthly'
                              ? 'bg-white border-[#1B3FA0] ring-2 ring-[#1B3FA0]/20 shadow-xs'
                              : 'bg-white border-slate-200/90 hover:border-slate-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase text-slate-500">
                              Monthly Plan
                            </p>
                            <p className="text-base font-black text-[#0E2566] leading-tight mt-0.5">
                              {formatSubscriptionAmount(
                                monthlyQar,
                                countryMeta.currency,
                                rate,
                                countryMeta.decimals
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5 leading-snug">
                              Base: USD {monthlyBaseUsd} (QAR {monthlyQar.toFixed(2)}) •{' '}
                              {source === 'live' ? 'Live Rate' : 'Admin Rate'}
                            </p>
                          </div>
                          <CheckCircle2
                            className={`w-5 h-5 shrink-0 ${
                              signupExchangePlan === 'monthly' ? 'text-[#1B3FA0]' : 'text-slate-300'
                            }`}
                          />
                        </button>

                        {/* 6-Month Plan (6×) */}
                        <button
                          type="button"
                          id="btn-signup-mex-plan-6month"
                          onClick={() => setSignupExchangePlan('six_month')}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            signupExchangePlan === 'six_month'
                              ? 'bg-white border-[#1B3FA0] ring-2 ring-[#1B3FA0]/20 shadow-xs'
                              : 'bg-white border-slate-200/90 hover:border-slate-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase text-slate-500">
                              6-Month Plan (6×)
                            </p>
                            <p className="text-base font-black text-[#1B3FA0] leading-tight mt-0.5">
                              {formatSubscriptionAmount(
                                sixMonthQar,
                                countryMeta.currency,
                                rate,
                                countryMeta.decimals
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5 leading-snug">
                              Base: USD {sixMonthBaseUsd} (QAR {sixMonthQar.toFixed(2)})
                            </p>
                          </div>
                          <Clock
                            className={`w-5 h-5 shrink-0 ${
                              signupExchangePlan === 'six_month' ? 'text-[#1B3FA0]' : 'text-slate-300'
                            }`}
                          />
                        </button>

                        {/* Yearly Plan (12×) */}
                        <button
                          type="button"
                          id="btn-signup-mex-plan-yearly"
                          onClick={() => setSignupExchangePlan('yearly')}
                          className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            signupExchangePlan === 'yearly'
                              ? 'bg-white border-[#1FA36B] ring-2 ring-[#1FA36B]/20 shadow-xs'
                              : 'bg-white border-slate-200/90 hover:border-slate-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase text-slate-500">
                              Yearly Plan (12×)
                            </p>
                            <p className="text-base font-black text-[#1FA36B] leading-tight mt-0.5">
                              {formatSubscriptionAmount(
                                yearlyQar,
                                countryMeta.currency,
                                rate,
                                countryMeta.decimals
                              )}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5 leading-snug">
                              Base: USD {yearlyBaseUsd} (QAR {yearlyQar.toFixed(2)})
                            </p>
                          </div>
                          <Crown
                            className={`w-5 h-5 shrink-0 ${
                              signupExchangePlan === 'yearly' ? 'text-[#1FA36B]' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      {signupType === 'merchant' ? (
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      ) : signupType === 'tour_operator' ? (
                        <Compass className="w-3.5 h-3.5 text-slate-400" />
                      ) : (
                        <ArrowLeftRight className="w-3.5 h-3.5 text-[#1B3FA0]" />
                      )}
                      {signupType === 'merchant'
                        ? 'Store / Business Name *'
                        : signupType === 'tour_operator'
                          ? 'Operator / Agency Name *'
                          : 'Exchange Name *'}
                    </label>
                    <input
                      id="input-signup-business"
                      type="text"
                      required
                      value={signupBusinessName}
                      onChange={e => setSignupBusinessName(e.target.value)}
                      placeholder={
                        signupType === 'merchant'
                          ? 'e.g. Fresh Mart'
                          : signupType === 'tour_operator'
                            ? 'e.g. Horizon Tours'
                            : 'e.g. Al Zaman Exchange'
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  {signupType === 'money_exchange' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> CR Number *
                      </label>
                      <input
                        id="input-signup-cr"
                        type="text"
                        required
                        value={signupCrNumber}
                        onChange={e => setSignupCrNumber(e.target.value)}
                        placeholder="e.g. CR-12345"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      {signupType === 'merchant' ? 'Owner Name *' : 'Contact Person Name *'}
                    </label>
                    <input
                      id="input-signup-owner"
                      type="text"
                      required
                      value={signupOwnerName}
                      onChange={e => setSignupOwnerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Email Address *
                    </label>
                    <input
                      id="input-signup-email"
                      type="email"
                      required
                      value={signupEmail}
                      onChange={e => setSignupEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />{' '}
                      {signupType === 'money_exchange' ? 'WhatsApp Number *' : 'Phone Number *'}
                    </label>
                    <input
                      id="input-signup-phone"
                      type="tel"
                      required
                      value={signupPhone}
                      onChange={e => setSignupPhone(e.target.value)}
                      placeholder={signupType === 'money_exchange' ? '+974 5000 0000' : '+971 50 123 4567'}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  {signupType === 'tour_operator' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" /> City
                      </label>
                      <input
                        id="input-signup-city"
                        type="text"
                        value={signupCity}
                        onChange={e => setSignupCity(e.target.value)}
                        placeholder="e.g. Dubai"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>
                  )}

                  {signupType === 'money_exchange' && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> Main Office Location *
                        </label>
                        <input
                          id="input-signup-main-office"
                          type="text"
                          required
                          value={signupMainOfficeLocation}
                          onChange={e => setSignupMainOfficeLocation(e.target.value)}
                          placeholder="e.g. Souq Waqif, Doha"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" /> Business Location (Optional)
                        </label>
                        <input
                          id="input-signup-first-branch"
                          type="text"
                          value={signupFirstBranchLocation}
                          onChange={e => setSignupFirstBranchLocation(e.target.value)}
                          placeholder="e.g. Al Wakrah Street, Doha"
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#1B3FA0]/25 focus:border-[#1B3FA0] focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <BusinessHoursEditor
                          value={signupBusinessHours}
                          onChange={setSignupBusinessHours}
                          compact
                        />
                      </div>
                    </>
                  )}

                  <div className={signupType === 'tour_operator' ? '' : 'sm:col-span-2'}>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> Password *
                    </label>
                    <div className="relative">
                      <input
                        id="input-signup-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        value={signupPassword}
                        onChange={e => setSignupPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/70 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-signup-submit"
                  type="submit"
                  className={`w-full py-3.5 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 mt-2 cursor-pointer ${
                    signupType === 'money_exchange'
                      ? 'bg-[#0E2566] hover:bg-[#1B3FA0]'
                      : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
                  }`}
                >
                  <span>
                    {signupType === 'merchant'
                      ? 'Create Merchant Account'
                      : signupType === 'tour_operator'
                        ? 'Register as Tour Operator'
                        : 'Register Money Exchange Account'}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </form>
            ) : (
            <form key={`signin-form-${activeTab}`} onSubmit={handleSubmit} className="mt-6 space-y-5">
              
              {/* SUPER ADMIN FIELDS */}
              {activeTab === 'super_admin' ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-slate-400" /> Email Address
                    </label>
                    <input
                      id="input-admin-email"
                      type="email"
                      required
                      value={adminEmail}
                      onChange={e => setAdminEmail(e.target.value)}
                      placeholder="admin@xamate.com"
                      className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none bg-slate-50/70 font-medium text-slate-900 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Lock className="w-4 h-4 text-slate-400" /> Password
                    </label>
                    <div className="relative">
                      <input
                        id="input-admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={adminPassword}
                        onChange={e => setAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none bg-slate-50/70 font-medium text-slate-900 pr-11 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : activeTab === 'tour_operator' ? (
                /* TOUR OPERATOR FIELDS */
                <>
                  {tourOperators.length > 0 && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Compass className="w-3.5 h-3.5 text-slate-400" /> Select Tour Operator
                        </span>
                        <span className="text-[10px] text-[#4285F4] font-bold">({tourOperators.length} Registered)</span>
                      </label>
                      <div className="relative">
                        <select
                          id="select-login-operator"
                          value={selectedOperatorId}
                          onChange={e => handleOperatorSelect(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-bold text-slate-800 appearance-none pr-8 transition-all"
                        >
                          {tourOperators.map(op => (
                            <option key={op.id} value={op.id}>
                              {op.operatorName} — {op.contactName} ({op.approvalStatus})
                            </option>
                          ))}
                        </select>
                        <Compass className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {tourOperators.length === 0 && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 flex items-center justify-between gap-2">
                      <span>No Tour Operator accounts yet.</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signup');
                          setSignupType('tour_operator');
                        }}
                        className="font-bold text-[#2563EB] underline shrink-0 cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Tour Operator Email or Username
                    </label>
                    <input
                      id="input-operator-email"
                      type="text"
                      required
                      value={operatorEmail}
                      onChange={e => setOperatorEmail(e.target.value)}
                      placeholder="operator@tours.com"
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> Account Password
                    </label>
                    <div className="relative">
                      <input
                        id="input-operator-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={operatorPassword}
                        onChange={e => setOperatorPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800 pr-10 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : activeTab === 'money_exchange' ? (
                /* MONEY EXCHANGE FIELDS */
                <>
                  {exchanges.length > 0 && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <ArrowLeftRight className="w-3.5 h-3.5 text-[#1B3FA0]" /> Select Exchange House
                        </span>
                        <span className="text-[10px] text-[#1B3FA0] font-bold">({exchanges.length} Registered)</span>
                      </label>
                      <div className="relative">
                        <select
                          id="select-login-exchange"
                          value={selectedExchangeId}
                          onChange={e => handleExchangeSelect(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0] focus:outline-none bg-slate-50/50 font-bold text-slate-800 appearance-none pr-8 transition-all"
                        >
                          {exchanges.map(ex => (
                            <option key={ex.id} value={ex.id}>
                              {ex.name} — {ex.contactPerson} ({ex.approvalStatus})
                            </option>
                          ))}
                        </select>
                        <ArrowLeftRight className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  {exchanges.length === 0 && (
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-[#0E2566] flex items-center justify-between gap-2">
                      <span>No Money Exchange accounts yet.</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('signup');
                          setSignupType('money_exchange');
                        }}
                        className="font-bold text-[#1B3FA0] underline shrink-0 cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Exchange Email Address
                    </label>
                    <input
                      id="input-exchange-email"
                      type="email"
                      required
                      value={exchangeEmail}
                      onChange={e => setExchangeEmail(e.target.value)}
                      placeholder="rates@exchange.qa"
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0] focus:outline-none bg-slate-50/50 font-medium text-slate-800 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> Account Password
                    </label>
                    <div className="relative">
                      <input
                        id="input-exchange-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={exchangePassword}
                        onChange={e => setExchangePassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#1B3FA0] focus:outline-none bg-slate-50/50 font-medium text-slate-800 pr-10 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* MERCHANT FIELDS */
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" /> Select Store Account
                      </span>
                      <span className="text-[10px] text-[#4285F4] font-bold">({merchants.length} Active Stores)</span>
                    </label>
                    
                    <div className="relative">
                      <select
                        id="select-login-merchant"
                        value={selectedMerchantId}
                        onChange={e => handleMerchantSelect(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-bold text-slate-800 appearance-none pr-8 transition-all"
                      >
                        {merchants.map(m => (
                          <option key={m.id} value={m.id}>
                            {m.businessName} — {m.ownerName} ({m.currency || 'USD'})
                          </option>
                        ))}
                      </select>
                      <Store className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    {/* Store Card Preview Badge */}
                    {selectedMerchant && (
                      <div className="mt-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center gap-3">
                        <img
                          src={selectedMerchant.logo}
                          alt={selectedMerchant.businessName}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-slate-800 truncate">{selectedMerchant.businessName}</p>
                          <p className="text-[10px] text-slate-500 truncate">Owner: {selectedMerchant.ownerName} • {selectedMerchant.phone}</p>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md shrink-0">
                          {selectedMerchant.status}
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Merchant Email or Username
                    </label>
                    <input
                      id="input-merchant-email"
                      type="text"
                      required
                      value={merchantEmail}
                      onChange={e => setMerchantEmail(e.target.value)}
                      placeholder="merchant@store.com or username"
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> Account Password
                    </label>
                    <div className="relative">
                      <input
                        id="input-merchant-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={merchantPassword}
                        onChange={e => setMerchantPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800 pr-10 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* Utility Row */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="rounded text-[#2563EB] focus:ring-[#2563EB] w-4 h-4 cursor-pointer"
                  />
                  <span className="text-sm text-slate-600 font-medium">Keep me logged in</span>
                </label>

                <button
                  id="btn-forgot-password"
                  type="button"
                  onClick={handleOpenForgotPassword}
                  className="text-sm font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Primary CTA */}
              <button
                id="btn-login-submit"
                type="submit"
                className="w-full py-3.5 bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <span>
                  {activeTab === 'super_admin'
                    ? 'Sign In to Admin Portal'
                    : activeTab === 'tour_operator'
                      ? `Sign In to ${selectedOperator?.operatorName || 'Tour Operator Portal'}`
                      : activeTab === 'money_exchange'
                        ? `Sign In to ${selectedExchange?.name || 'Money Exchange Portal'}`
                        : `Sign In to ${selectedMerchant?.businessName || 'Store Portal'}`}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </form>
            )}
          </div>

          {/* Quick Demo Access Component (Merchant Tab Only) */}
          {authMode === 'signin' && activeTab === 'merchant' && (
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
                  <Sparkles className="w-3 h-3 text-amber-500" /> One-Click Quick Login
                </span>
                <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Tap card to enter</span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {merchants.slice(0, 3).map(m => (
                  <button
                    key={m.id}
                    id={`btn-quick-merchant-${m.id}`}
                    type="button"
                    onClick={() => handleQuickMerchantLogin(m.id, m.email)}
                    className="w-full p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 rounded-2xl text-xs font-semibold transition-all flex items-center justify-between gap-2 group text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={m.logo} alt={m.businessName} className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-[#4285F4] transition-colors truncate">
                          {m.businessName}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">{m.ownerName} • {m.subscriptionPlan}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-[#4285F4] bg-white px-2.5 py-1 rounded-lg border border-slate-200 group-hover:bg-[#4285F4] group-hover:text-white transition-all shrink-0 whitespace-nowrap">
                      Log In →
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Footer Info */}
          <div className="pt-3 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-400 border-t border-slate-100">
            <span className="truncate">© 2026 Xamate Digital Catalog</span>
            <span className="font-mono text-[10px] whitespace-nowrap shrink-0">Portal Security v2.4</span>
          </div>

        </div>

      </div>

      {/* Forgot / Reset Password Modal */}
      <Modal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        title={
          forgotStep === 'done'
            ? 'Password Updated'
            : forgotStep === 'reset'
              ? 'Set New Password'
              : 'Reset Password'
        }
        subtitle={
          forgotStep === 'done'
            ? 'Your account password has been changed'
            : forgotStep === 'reset'
              ? 'Enter the verification code and choose a new password'
              : 'Verify your account to reset your login password'
        }
        maxWidth="sm"
      >
        {forgotStep === 'email' && (
          <form onSubmit={handleSendResetCode} className="space-y-4 text-xs">
            {/* Account Type Toggle */}
            <div className="p-1 bg-slate-100 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-1 border border-slate-200/80">
              <button
                type="button"
                id="forgot-role-admin"
                onClick={() => {
                  setResetRole('super_admin');
                  setResetIdentifier(adminEmail);
                }}
                className={`py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  resetRole === 'super_admin'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Admin
              </button>
              <button
                type="button"
                id="forgot-role-merchant"
                onClick={() => {
                  setResetRole('merchant');
                  setResetIdentifier(merchantEmail);
                }}
                className={`py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  resetRole === 'merchant'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                Merchant
              </button>
              <button
                type="button"
                id="forgot-role-tour-operator"
                onClick={() => {
                  setResetRole('tour_operator');
                  setResetIdentifier(operatorEmail);
                }}
                className={`py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  resetRole === 'tour_operator'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Compass className="w-3.5 h-3.5" />
                Tour Op
              </button>
              <button
                type="button"
                id="forgot-role-money-exchange"
                onClick={() => {
                  setResetRole('money_exchange');
                  setResetIdentifier(exchangeEmail);
                }}
                className={`py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                  resetRole === 'money_exchange'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Exchange
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {resetRole === 'super_admin'
                  ? 'Admin Email Address'
                  : resetRole === 'tour_operator'
                    ? 'Tour Operator Email or Username'
                    : resetRole === 'money_exchange'
                      ? 'Money Exchange Email Address'
                      : 'Merchant Email or Username'}
              </label>
              <input
                id="input-forgot-identifier"
                type="text"
                required
                value={resetIdentifier}
                onChange={e => setResetIdentifier(e.target.value)}
                placeholder={
                  resetRole === 'super_admin'
                    ? 'admin@xamate.com'
                    : resetRole === 'tour_operator'
                      ? 'operator@tours.com'
                      : resetRole === 'money_exchange'
                        ? 'rates@exchange.qa'
                        : 'merchant@store.com'
                }
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsForgotOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                id="btn-send-reset-code"
                className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Send Code
              </button>
            </div>
          </form>
        )}

        {forgotStep === 'reset' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200/80 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-blue-900">Verification Code</p>
                <p className="text-[10px] text-blue-700 truncate">For {resetIdentifier}</p>
              </div>
              <span className="px-2.5 py-1 bg-white border border-blue-200 rounded-lg font-mono text-sm font-black tracking-widest text-[#4285F4] shrink-0">
                {generatedCode}
              </span>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Enter 6-Digit Code *</label>
              <input
                id="input-reset-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="123456"
                value={enteredCode}
                onChange={e => setEnteredCode(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3.5 py-2.5 text-sm font-mono font-bold tracking-widest border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 text-slate-900"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">New Password *</label>
              <div className="relative">
                <input
                  id="input-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                >
                  {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Confirm New Password *</label>
              <input
                id="input-confirm-password"
                type={showNewPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setForgotStep('email')}
                className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <button
                type="submit"
                id="btn-confirm-reset-password"
                className="px-4 py-2 bg-[#4285F4] hover:bg-[#3367D6] text-white rounded-xl font-bold shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save New Password
              </button>
            </div>
          </form>
        )}

        {forgotStep === 'done' && (
          <div className="text-center space-y-4 py-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-black text-slate-900">Password Reset Complete</h4>
              <p className="text-xs text-slate-500">
                Your new password is saved and ready to use for signing in.
              </p>
            </div>
            <button
              type="button"
              id="btn-back-to-login"
              onClick={() => {
                setActiveTab(resetRole);
                setIsForgotOpen(false);
              }}
              className="w-full py-2.5 bg-[#4285F4] hover:bg-[#3367D6] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
            >
              Back to Sign In
            </button>
          </div>
        )}
      </Modal>

    </div>
  );
};

