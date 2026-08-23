import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { ExpensyLogo } from '../common/ExpensyLogo';
import { 
  ShieldCheck, 
  Store, 
  Lock, 
  Mail, 
  ArrowRight, 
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
  Check
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, merchants, addToast } = useApp();

  const [activeTab, setActiveTab] = useState<UserRole>('super_admin');
  
  // Super Admin Credentials
  const [adminEmail, setAdminEmail] = useState('admin@expensy.com');
  const [adminPassword, setAdminPassword] = useState('admin123');

  // Merchant Credentials
  const [selectedMerchantId, setSelectedMerchantId] = useState(merchants[0]?.id || 'mer_1');
  const [merchantEmail, setMerchantEmail] = useState(merchants[0]?.email || 'robert@apexelectronics.com');
  const [merchantPassword, setMerchantPassword] = useState('merchant123');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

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
    <div className="min-h-screen w-full bg-slate-950 flex items-center justify-center p-3 sm:p-6 md:p-10 relative overflow-hidden select-none font-sans">
      
      {/* Background Ambient Decorative Lights */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#4285F4]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-72 h-72 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Main Container Container */}
      <div className="w-full max-w-5xl bg-slate-900/90 backdrop-blur-2xl rounded-3xl border border-slate-800 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* Left Panel: Platform Visual Showcase (Hidden on small mobile) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/80 p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 relative overflow-hidden">
          
          {/* Subtle Grid Overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-25 pointer-events-none" />

          {/* Top Branding */}
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <ExpensyLogo className="w-11 h-11 shadow-xl shadow-blue-500/20" />
              <div>
                <span className="text-xl font-black text-white tracking-tight block">Expensy</span>
                <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block">Enterprise Catalog Engine</span>
              </div>
            </div>

            <div className="pt-4">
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
          <div className="relative z-10 my-8 space-y-3.5">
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
          <div className="relative z-10 pt-4 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-medium text-slate-300">All Cloud Servers Operational</span>
            </div>
            <span className="font-mono text-[10px] text-slate-500">256-bit SSL</span>
          </div>

        </div>

        {/* Right Panel: Active Authentication Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
          
          <div>
            {/* Header Switcher Tabs */}
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Account Sign In</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select your role to access your portal</p>
              </div>

              <div className="p-1 bg-slate-100 rounded-2xl flex items-center gap-1 border border-slate-200/80">
                <button
                  id="login-tab-superadmin"
                  type="button"
                  onClick={() => setActiveTab('super_admin')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'super_admin'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <ShieldCheck className={`w-3.5 h-3.5 ${activeTab === 'super_admin' ? 'text-[#4285F4]' : 'text-slate-400'}`} />
                  Super Admin
                </button>

                <button
                  id="login-tab-merchant"
                  type="button"
                  onClick={() => setActiveTab('merchant')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    activeTab === 'merchant'
                      ? 'bg-white text-slate-900 shadow-sm border border-slate-200/80'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Store className={`w-3.5 h-3.5 ${activeTab === 'merchant' ? 'text-[#4285F4]' : 'text-slate-400'}`} />
                  Merchant Portal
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
                className="mt-6 p-3.5 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#4285F4] text-white shrink-0 shadow-xs">
                    {activeTab === 'super_admin' ? <Shield className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      {activeTab === 'super_admin' ? 'Super Admin Workspace' : 'Merchant Store Portal'}
                    </h4>
                    <p className="text-[11px] text-slate-600">
                      {activeTab === 'super_admin'
                        ? 'Full platform management, merchant setup & revenue analytics'
                        : `Log into ${selectedMerchant?.businessName || 'your store account'}`}
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-bold text-[#4285F4] bg-white px-2 py-1 rounded-lg border border-blue-200 shadow-2xs">
                  {activeTab === 'super_admin' ? 'Root Access' : selectedMerchant?.subscriptionPlan || 'Merchant'}
                </span>
              </motion.div>
            </AnimatePresence>

            {/* Interactive Form */}
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              
              {/* SUPER ADMIN FIELDS */}
              {activeTab === 'super_admin' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-400" /> Admin Email Address
                    </label>
                    <input
                      id="input-admin-email"
                      type="email"
                      required
                      value={adminEmail}
                      onChange={e => setAdminEmail(e.target.value)}
                      placeholder="admin@expensy.com"
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#4285F4] focus:outline-none bg-slate-50/50 font-medium text-slate-800 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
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
                  type="button"
                  onClick={() => addToast('info', 'Password reset instructions sent to registered administrator email.')}
                  className="text-xs font-bold text-[#4285F4] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Primary CTA */}
              <button
                id="btn-login-submit"
                type="submit"
                className="w-full py-3 bg-[#4285F4] hover:bg-[#3367D6] active:scale-[0.99] text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 mt-2"
              >
                <span>{activeTab === 'super_admin' ? 'Enter Super Admin Dashboard' : `Log In to ${selectedMerchant?.businessName || 'Portal'}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Demo Access Component */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" /> One-Click Quick Login
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Click any card to enter</span>
            </div>

            {activeTab === 'super_admin' ? (
              <button
                id="btn-quick-login-admin"
                type="button"
                onClick={handleQuickAdminLogin}
                className="w-full p-3 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200 text-[#4285F4] rounded-2xl text-xs font-bold transition-all flex items-center justify-between group"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#4285F4] text-white flex items-center justify-center font-bold text-xs">
                    AT
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-900 group-hover:text-[#4285F4] transition-colors">Alex Thorne</p>
                    <p className="text-[10px] text-slate-500">Super Admin (admin@expensy.com)</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#4285F4] group-hover:translate-x-0.5 transition-transform" />
              </button>
            ) : (
              <div className="grid grid-cols-1 gap-1.5">
                {merchants.slice(0, 3).map(m => (
                  <button
                    key={m.id}
                    id={`btn-quick-merchant-${m.id}`}
                    type="button"
                    onClick={() => handleQuickMerchantLogin(m.id, m.email)}
                    className="w-full p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-slate-700 rounded-2xl text-xs font-semibold transition-all flex items-center justify-between group text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img src={m.logo} alt={m.businessName} className="w-7 h-7 rounded-lg object-cover border border-slate-200 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-[#4285F4] transition-colors truncate">
                          {m.businessName}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">{m.ownerName} • {m.subscriptionPlan}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-[#4285F4] bg-white px-2 py-1 rounded-lg border border-slate-200 group-hover:bg-[#4285F4] group-hover:text-white transition-all shrink-0">
                      Log In →
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100">
            <span>© 2026 Expensy Digital Catalog</span>
            <span className="font-mono text-[10px]">Portal Security v2.4</span>
          </div>

        </div>

      </div>

    </div>
  );
};

