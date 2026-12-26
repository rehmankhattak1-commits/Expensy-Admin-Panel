import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { ExpensyLogo } from '../common/ExpensyLogo';
import { Modal } from '../common/Modal';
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
  ChevronRight,
  TrendingUp,
  Tag,
  Users,
  Check,
  KeyRound
} from 'lucide-react';

const ADMIN_PASSWORD_STORAGE_KEY = 'expensy_admin_password';

export const LoginPage: React.FC = () => {
  const { login, merchants, updateMerchant, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<UserRole>('super_admin');
  
  // Super Admin Credentials
  const getStoredAdminPassword = () => {
    try {
      return localStorage.getItem(ADMIN_PASSWORD_STORAGE_KEY) || 'admin123';
    } catch {
      return 'admin123';
    }
  };
  const [adminEmail, setAdminEmail] = useState('admin@expensy.com');
  const [adminPassword, setAdminPassword] = useState(() => getStoredAdminPassword());

  // Merchant Credentials
  const [selectedMerchantId, setSelectedMerchantId] = useState(merchants[0]?.id || 'mer_1');
  const [merchantEmail, setMerchantEmail] = useState(merchants[0]?.email || 'robert@apexelectronics.com');
  const [merchantPassword, setMerchantPassword] = useState('merchant123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password Modal State
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const [forgotStep, setForgotStep] = useState<'email' | 'reset' | 'done'>('email');
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetRole, setResetRole] = useState<UserRole>('super_admin');
  const [resetMerchantId, setResetMerchantId] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleOpenForgotPassword = () => {
    setResetRole(activeTab);
    setResetIdentifier(activeTab === 'super_admin' ? adminEmail : merchantEmail);
    setResetMerchantId(null);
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
      if (cleaned !== 'admin@expensy.com' && cleaned !== adminEmail.trim().toLowerCase()) {
        addToast('error', 'No Super Admin account found with that email.');
        return;
      }
      setResetMerchantId(null);
    } else {
      const matched = merchants.find(
        m => m.email.toLowerCase() === cleaned || (m.username || '').toLowerCase() === cleaned
      );
      if (!matched) {
        addToast('error', 'No merchant account found with that email or username.');
        return;
      }
      setResetMerchantId(matched.id);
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

  const handleQuickAdminLogin = () => {
    login('super_admin', 'admin@expensy.com');
  };

  const handleQuickMerchantLogin = (mId: string, email: string) => {
    login('merchant', email, mId);
  };

  const selectedMerchant = merchants.find(m => m.id === selectedMerchantId) || merchants[0];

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
                <ExpensyLogo className="w-10 h-10 sm:w-11 sm:h-11 shadow-xl shadow-blue-500/20" />
                <div>
                  <span className="text-lg sm:text-xl font-black text-white tracking-tight block leading-none">Expensy</span>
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
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Account Sign In</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select your role to access your portal</p>
              </div>

              <div className="p-1 bg-slate-100 rounded-2xl grid grid-cols-2 sm:inline-flex items-center gap-1 border border-slate-200/80 w-full sm:w-auto shrink-0">
                <button
                  id="login-tab-superadmin"
                  type="button"
                  onClick={() => setActiveTab('super_admin')}
                  className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === 'super_admin'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'super_admin' ? 'text-[#4285F4]' : 'text-slate-400'}`} />
                  Super Admin
                </button>

                <button
                  id="login-tab-merchant"
                  type="button"
                  onClick={() => setActiveTab('merchant')}
                  className={`px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                    activeTab === 'merchant'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Store className={`w-3.5 h-3.5 shrink-0 ${activeTab === 'merchant' ? 'text-[#4285F4]' : 'text-slate-400'}`} />
                  Merchant
                </button>
              </div>
            </div>

            {/* Dynamic Guidance Banner */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.15 }}
                className="mt-5 p-3.5 sm:p-4 rounded-2xl bg-blue-50/75 border border-blue-100 flex items-start gap-3"
              >
                <div className="p-2.5 rounded-xl bg-[#4285F4] text-white shrink-0 shadow-xs">
                  {activeTab === 'super_admin' ? <Shield className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight">
                      {activeTab === 'super_admin' ? 'Super Admin Workspace' : 'Merchant Store Portal'}
                    </h4>
                    <span className="text-[10px] font-bold text-[#4285F4] bg-white px-2.5 py-0.5 rounded-full border border-blue-200 shadow-2xs whitespace-nowrap shrink-0">
                      {activeTab === 'super_admin' ? 'Root Access' : selectedMerchant?.subscriptionPlan || 'Merchant'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                    {activeTab === 'super_admin'
                      ? 'Full platform management, merchant setup & revenue analytics'
                      : `Log into ${selectedMerchant?.businessName || 'your store account'}`}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Interactive Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              
              {/* SUPER ADMIN FIELDS */}
              {activeTab === 'super_admin' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Admin Email Address
                    </label>
                    <input
                      id="input-admin-email"
                      type="email"
                      required
                      value={adminEmail}
                      onChange={e => setAdminEmail(e.target.value)}
                      placeholder="admin@expensy.com"
                      className="w-full px-3.5 py-3 sm:py-2.5 text-sm sm:text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4]/40 focus:border-[#4285F4] focus:outline-none bg-slate-50/70 font-medium text-slate-800 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-slate-400" /> Security Password
                    </label>
                    <div className="relative">
                      <input
                        id="input-admin-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={adminPassword}
                        onChange={e => setAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-3 sm:py-2.5 text-sm sm:text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4]/40 focus:border-[#4285F4] focus:outline-none bg-slate-50/70 font-medium text-slate-800 pr-10 transition-all"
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
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                    className="rounded text-[#4285F4] focus:ring-[#4285F4] w-3.5 h-3.5 cursor-pointer"
                  />
                  <span className="text-xs text-slate-600 font-medium">Keep me logged in</span>
                </label>

                <button
                  id="btn-forgot-password"
                  type="button"
                  onClick={handleOpenForgotPassword}
                  className="text-xs font-bold text-[#4285F4] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Primary CTA */}
              <button
                id="btn-login-submit"
                type="submit"
                className="w-full py-3.5 sm:py-3 bg-[#4285F4] hover:bg-[#3367D6] active:scale-[0.99] text-white text-sm sm:text-xs font-bold rounded-2xl transition-all shadow-md shadow-blue-500/25 flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <span>{activeTab === 'super_admin' ? 'Enter Super Admin Dashboard' : `Log In to ${selectedMerchant?.businessName || 'Portal'}`}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </form>
          </div>

          {/* Quick Demo Access Component */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
                <Sparkles className="w-3 h-3 text-amber-500" /> One-Click Quick Login
              </span>
              <span className="text-[10px] text-slate-400 font-medium whitespace-nowrap">Tap card to enter</span>
            </div>

            {activeTab === 'super_admin' ? (
              <button
                id="btn-quick-login-admin"
                type="button"
                onClick={handleQuickAdminLogin}
                className="w-full p-3.5 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 text-[#4285F4] rounded-2xl text-xs font-bold transition-all flex items-center justify-between gap-3 group cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#4285F4] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    AT
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-[#4285F4] transition-colors truncate">Alex Thorne</p>
                    <p className="text-[11px] text-slate-500 truncate">Super Admin (admin@expensy.com)</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#4285F4] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>
            ) : (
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
            )}
          </div>

          {/* Footer Info */}
          <div className="pt-3 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-400 border-t border-slate-100">
            <span className="truncate">© 2026 Expensy Digital Catalog</span>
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
            <div className="p-1 bg-slate-100 rounded-xl grid grid-cols-2 gap-1 border border-slate-200/80">
              <button
                type="button"
                id="forgot-role-admin"
                onClick={() => {
                  setResetRole('super_admin');
                  setResetIdentifier(adminEmail);
                }}
                className={`py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  resetRole === 'super_admin'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Super Admin
              </button>
              <button
                type="button"
                id="forgot-role-merchant"
                onClick={() => {
                  setResetRole('merchant');
                  setResetIdentifier(merchantEmail);
                }}
                className={`py-2 rounded-lg font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  resetRole === 'merchant'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                Merchant
              </button>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                {resetRole === 'super_admin' ? 'Admin Email Address' : 'Merchant Email or Username'}
              </label>
              <input
                id="input-forgot-identifier"
                type="text"
                required
                value={resetIdentifier}
                onChange={e => setResetIdentifier(e.target.value)}
                placeholder={resetRole === 'super_admin' ? 'admin@expensy.com' : 'merchant@store.com'}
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

